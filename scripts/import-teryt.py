#!/usr/bin/env python3
"""
TERYT Import Script for Strapi CRM (V5 - Integrated Download)
Robustly imports TERYT data with region filtering and live progress.
"""

import requests
import xml.etree.ElementTree as ET
import argparse
import sys
import os
from typing import Dict, List, Optional
import time
import json
import zipfile
import io

# Strapi API configuration
STRAPI_URL = os.environ.get("STRAPI_URL", "http://localhost:1337")
API_TOKEN = os.environ.get("STRAPI_TOKEN", "")

# GUS Download configuration
GUS_URL = "https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_indywidualni/pobieranie/pliki_pelne.aspx?contrast=default"

def get_headers():
    headers = {"Content-Type": "application/json"}
    if API_TOKEN:
        headers["Authorization"] = f"Bearer {API_TOKEN}"
    return headers

def print_progress(current, total, prefix='', suffix='', bar_length=50):
    percent = float(current) * 100 / total
    arrow = '-' * int(percent/100 * bar_length - 1) + '>'
    spaces = ' ' * (bar_length - len(arrow))
    sys.stdout.write(f'\r{prefix} [{arrow}{spaces}] {percent:3.1f}% ({current}/{total}) {suffix}')
    sys.stdout.flush()
    if current == total: sys.stdout.write('\n')

def download_from_gus(teryt_type: str) -> str:
    """Download ZIP from GUS using postback simulation and return XML content."""
    print(f"[*] Attempting to download {teryt_type.upper()} from GUS via postback...")
    
    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    })
    
    # 1. Get initial page for ViewState
    res = session.get(GUS_URL)
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(res.text, 'lxml') # Use lxml for better parsing
    
    vs_el = soup.find("input", {"id": "__VIEWSTATE"})
    vsg_el = soup.find("input", {"id": "__VIEWSTATEGENERATOR"})
    ev_el = soup.find("input", {"id": "__EVENTVALIDATION"})
    
    if not vs_el:
        # Fallback to direct search if soup fails
        import re
        vs_match = re.search(r'id="__VIEWSTATE" value="([^"]+)"', res.text)
        view_state = vs_match.group(1) if vs_match else None
        vsg_match = re.search(r'id="__VIEWSTATEGENERATOR" value="([^"]+)"', res.text)
        generator = vsg_match.group(1) if vsg_match else None
        ev_match = re.search(r'id="__EVENTVALIDATION" value="([^"]+)"', res.text)
        event_validation = ev_match.group(1) if ev_match else None
    else:
        view_state = vs_el.get("value")
        generator = vsg_el.get("value") if vsg_el else None
        event_validation = ev_el.get("value") if ev_el else None

    if not view_state:
        raise Exception("Could not find __VIEWSTATE on the page")

    # Map types to postback targets
    target_map = {
        "terc": "ctl00$body$BTERCUrzedowyPobierz",
        "simc": "ctl00$body$BSIMCUrzedowyPobierz",
        "ulic": "ctl00$body$BULICUrzedowyPobierz"
    }
    
    target = target_map.get(teryt_type.lower())
    if not target: raise ValueError(f"Unknown type: {teryt_type}")
    
    payload = {
        "__EVENTTARGET": target,
        "__EVENTARGUMENT": "",
        "__VIEWSTATE": view_state,
        "__VIEWSTATEGENERATOR": generator,
        "__EVENTVALIDATION": event_validation
    }
    
    res = session.post(GUS_URL, data=payload)
    if res.status_code != 200:
         raise Exception(f"GUS POST failed with status {res.status_code}")

    # Handle ZIP
    try:
        z = zipfile.ZipFile(io.BytesIO(res.content))
        xml_filename = [n for n in z.namelist() if n.lower().endswith('.xml')][0]
        with z.open(xml_filename) as f:
            return f.read().decode('utf-8-sig')
    except Exception as e:
        if b"<?xml" in res.content:
            return res.content.decode('utf-8-sig')
        raise Exception(f"GUS response handling failed: {e}")

def parse_xml(xml_data: str) -> List[Dict]:
    try:
        if xml_data.startswith('\ufeff'): xml_data = xml_data[1:]
        root = ET.fromstring(xml_data)
        rows = []
        for row in root.iter('row'):
            row_data = {child.tag: (child.text.strip() if child.text else "") for child in row}
            rows.append(row_data)
        return rows
    except Exception as e:
        print(f"[!] XML Parse Error: {e}")
        return []

def create_or_update(endpoint: str, data: Dict, identifier_field: str, secondary_filter: Dict = None) -> Optional[str]:
    params = {f"filters[{identifier_field}][$eq]": data[identifier_field]}
    if secondary_filter:
        for k, v in secondary_filter.items():
            if v: params[f"filters[{k}][documentId][$eq]"] = v
            
    try:
        response = requests.get(f"{STRAPI_URL}/api/{endpoint}", params=params, headers=get_headers())
        result = response.json()
        
        if result.get("data") and len(result["data"]) > 0:
            doc_id = result["data"][0].get("documentId") or str(result["data"][0].get("id"))
            requests.put(f"{STRAPI_URL}/api/{endpoint}/{doc_id}", json={"data": data}, headers=get_headers())
            return doc_id
        else:
            data["publishedAt"] = time.strftime("%Y-%m-%dT%H:%M:%S.000Z")
            resp = requests.post(f"{STRAPI_URL}/api/{endpoint}", json={"data": data}, headers=get_headers())
            if resp.status_code in [200, 201]:
                res_json = resp.json()
                return res_json.get("data", {}).get("documentId") or str(res_json.get("data", {}).get("id"))
    except: pass
    return None

def import_terc(xml_data: str, district_filter: str = None):
    rows = parse_xml(xml_data)
    print(f"[*] Found {len(rows)} records in TERC")
    
    # States
    states = {r.get("WOJ"): r.get("NAZWA") for r in rows if r.get("WOJ") and not r.get("POW")}
    state_doc_ids = {}
    for ident, name in states.items():
        if district_filter and district_filter[:2] != ident: continue
        doc_id = create_or_update("location-states", {"identifier": ident, "name": name}, "identifier")
        if doc_id: state_doc_ids[ident] = doc_id
            
    # Districts
    districts = {f'{r.get("WOJ")}{r.get("POW")}': {"woj": r.get("WOJ"), "pow": r.get("POW"), "name": r.get("NAZWA")} 
                 for r in rows if r.get("WOJ") and r.get("POW") and not r.get("GMI")}
    district_doc_ids = {}
    for code, info in districts.items():
        if district_filter and code != district_filter: continue
        state_id = state_doc_ids.get(info["woj"])
        doc_id = create_or_update("location-districts", {"identifier": info["pow"], "name": info["name"], "state": state_id}, "identifier", {"state": state_id})
        if doc_id: district_doc_ids[code] = doc_id

    # Boroughs
    filtered = [r for r in rows if r.get("WOJ") and r.get("POW") and r.get("GMI")]
    if district_filter: filtered = [r for r in filtered if f"{r.get('WOJ')}{r.get('POW')}" == district_filter]
    
    for i, row in enumerate(filtered):
        dist_id = district_doc_ids.get(f"{row.get('WOJ')}{row.get('POW')}")
        data = {"identifier": row.get("GMI"), "name": row.get("NAZWA"), "type": "gmina_miejska" if row.get("RODZ") in ["1", "4", "8"] else "gmina_wiejska", "district": dist_id}
        create_or_update("location-boroughs", data, "identifier", {"district": dist_id})
        if (i+1) % 10 == 0 or (i+1) == len(filtered):
            print_progress(i+1, len(filtered), prefix='Boroughs:', suffix=f'({row.get("NAZWA")})')
                
    return {"states": len(state_doc_ids), "districts": len(district_doc_ids), "boroughs": len(filtered)}

def import_simc(xml_data: str, district_filter: str = None, name_filter: List[str] = None):
    rows = parse_xml(xml_data)
    if district_filter:
        rows = [r for r in rows if f"{r.get('WOJ')}{r.get('POW')}" == district_filter]
    
    if name_filter:
        name_filter = [n.lower() for n in name_filter]
        rows = [r for r in rows if r.get("NAZWA", "").lower() in name_filter]
    
    total = len(rows)
    imported = 0
    for i, row in enumerate(rows):
        data = {"identifier": row.get("SYM"), "name": row.get("NAZWA"), "cityType": "miasto" if row.get("RM") in ["00", "96", "98"] else "wieś"}
        if create_or_update("location-cities", data, "identifier"): imported += 1
        if (i+1) % 50 == 0 or (i+1) == total: print_progress(i+1, total, prefix='Cities:  ', suffix=f'({row.get("NAZWA")})')
    return {"cities": imported}

def import_ulic(xml_data: str, district_filter: str = None, name_filter: List[str] = None):
    rows = parse_xml(xml_data)
    if district_filter: rows = [r for r in rows if f"{r.get('WOJ')}{r.get('POW')}" == district_filter]
        
    cities_resp = requests.get(f"{STRAPI_URL}/api/location-cities?pagination[pageSize]=2000", headers=get_headers())
    city_map = {c.get("identifier"): (c.get("documentId") or str(c.get("id"))) for c in cities_resp.json().get("data", [])}
    
    total = len(rows)
    imported = 0
    type_map = {"ul.": "ulica", "al.": "aleja", "pl.": "plac", "os.": "osiedle", "rondo": "rondo", "park": "park", "bulw.": "bulwar", "skwer": "skwer"}
    
    for i, row in enumerate(rows):
        name = f"{row.get('NAZWA_1')} {row.get('NAZWA_2')}" if row.get('NAZWA_2') else row.get('NAZWA_1')
        city_id = city_map.get(row.get("SYM"))
        data = {"identifier": row.get("SYM_UL"), "name": name, "streetType": type_map.get(row.get("CECHA"), "inne"), "city": city_id}
        if create_or_update("location-streets", data, "identifier", {"city": city_id}): imported += 1
        if (i+1) % 100 == 0 or (i+1) == total: print_progress(i+1, total, prefix='Streets: ', suffix=f'({name})')
    return {"streets": imported}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--type", required=True, choices=["terc", "simc", "ulic", "all"])
    parser.add_argument("--district", help="District code (e.g. 2609)")
    parser.add_argument("--file", help="Local XML file path")
    args = parser.parse_args()
    
    types = ["terc", "simc", "ulic"] if args.type == "all" else [args.type]
    
    for t in types:
        print(f"\n[*] Starting {t.upper()} import...")
        if args.file and len(types) == 1:
            with open(args.file, 'r', encoding='utf-8') as f: data = f.read()
        else:
            try: data = download_from_gus(t)
            except Exception as e:
                print(f"[!] Error: {e}")
                continue
            
        if t == "terc": import_terc(data, args.district)
        elif t == "simc": import_simc(data, args.district)
        elif t == "ulic": import_ulic(data, args.district)

if __name__ == "__main__":
    main()

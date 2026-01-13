#!/usr/bin/env python3
import requests
import os
import re
import sys

BASE_URL = "https://eteryt.stat.gov.pl/eTeryt/rejestr_teryt/udostepnianie_danych/baza_teryt/uzytkownicy_indywidualni/pobieranie/pliki_pelne.aspx?contrast=default"

TARGETS = {
    "terc": "ctl00$body$BTERCUrzedowyPobierz",
    "simc": "ctl00$body$BSIMCUrzedowyPobierz",
    "ulic": "ctl00$body$BULICUrzedowyPobierz"
}

def download_gus_file(data_type, output_dir="/tmp"):
    target = TARGETS.get(data_type.lower())
    if not target:
        print(f"Unknown type: {data_type}")
        return False

    session = requests.Session()
    session.headers.update({
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    })

    print(f"[*] Initializing session for {data_type}...")
    try:
        response = session.get(BASE_URL, timeout=30)
        html = response.text
    except Exception as e:
        print(f"[!] Initialization failed: {e}")
        return False

    # Extract hidden fields using regex
    form_data = {}
    hidden_fields = re.findall(r'type="hidden" name="(.*?)" id=".*?" value="(.*?)"', html)
    # Some fields might not have IDs matching names
    hidden_fields_v2 = re.findall(r'input type="hidden" name="(.*?)" value="(.*?)"', html)
    
    all_hiddens = hidden_fields + hidden_fields_v2
    for name, value in all_hiddens:
        form_data[name] = value

    # Also capture ViewState and others explicitly if regex missed them
    for field in ['__VIEWSTATE', '__VIEWSTATEGENERATOR', '__EVENTVALIDATION']:
        if field not in form_data:
            match = re.search(r'id="{field}" value="(.*?)"'.format(field=field), html)
            if match:
                form_data[field] = match.group(1)

    form_data['__EVENTTARGET'] = target
    form_data['__EVENTARGUMENT'] = ''

    print(f"[*] Sending postback for {data_type}...")
    try:
        dl_response = session.post(BASE_URL, data=form_data, stream=True, timeout=120)
        
        if dl_response.status_code == 200:
            content_disposition = dl_response.headers.get('Content-Disposition')
            filename = f"{data_type.upper()}.zip"
            if content_disposition and 'filename=' in content_disposition:
                filename = re.search(r'filename=(?:"(.*?)"|([^;]+))', content_disposition)
                if filename:
                    filename = filename.group(1) or filename.group(2)
            
            output_path = os.path.join(output_dir, filename)
            print(f"[*] Downloading to {output_path}...")
            
            with open(output_path, 'wb') as f:
                for chunk in dl_response.iter_content(chunk_size=8192):
                    f.write(chunk)
            
            print(f"[+] Download complete: {output_path}")
            return output_path
        else:
            print(f"[!] Download failed with status {dl_response.status_code}")
            return None
    except Exception as e:
        print(f"[!] Postback failed: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 download-gus.py [terc|simc|ulic]")
        sys.exit(1)
    
    download_gus_file(sys.argv[1])

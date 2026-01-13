# Problem z host-table-entry Content Type
## Host Table Entry Schema Fix

**Data:** 2025-01-23  
**Status:** ⚠️ WYMAGA NAPRAWY

---

## Problem

Strapi nie może wystartować z powodu błędu w schema `host-table-entry`:

```
Error: Error on attribute mikrotikDevice in model
host-table-entry(api::host-table-entry.host-table-entry): inversedBy
attribute hostTableEntries not found target
api::mikrotik-device.mikrotik-device
```

---

## Przyczyna

Schema zawiera relacje `mikrotikDevice` i `dasanDevice` z `inversedBy`, ale target schemas nie mają odpowiednich atrybutów.

---

## Rozwiązanie

### Opcja 1: Usunąć relacje (ZASTOSOWANE)

Usunięto relacje `mikrotikDevice` i `dasanDevice` z schema. Używamy tylko:
- `sourceDeviceId` - ID urządzenia
- `sourceDeviceType` - typ urządzenia (mikrotik/dasan)

**Plik:** `src/api/host-table-entry/content-types/host-table-entry/schema.json`

### Opcja 2: Dodać inversedBy do target schemas

Dodać do `mikrotik-device/schema.json`:
```json
"hostTableEntries": {
  "type": "relation",
  "relation": "oneToMany",
  "target": "api::host-table-entry.host-table-entry",
  "mappedBy": "mikrotikDevice"
}
```

I podobnie do `dasan-device/schema.json`.

---

## Status na VM

- ✅ Schema naprawione lokalnie
- ✅ Schema zsynchronizowane z VM
- ⚠️ **Problem:** Strapi nadal widzi starą wersję schema (cache w bazie danych)

---

## Rozwiązanie dla VM

### Krok 1: Usuń content type z bazy danych

```bash
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "cd ~/strapi-crm && \
   sqlite3 data.db \"DELETE FROM strapi_core_store_settings WHERE key LIKE '%host-table-entry%';\" && \
   sqlite3 data.db \"DROP TABLE IF EXISTS host_table_entries;\""
```

### Krok 2: Wyczyść wszystkie cache

```bash
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "cd ~/strapi-crm && \
   rm -rf .cache .tmp dist .strapi node_modules/.cache"
```

### Krok 3: Zsynchronizuj poprawione schema

```bash
cd strapi-crm-cp
sshpass -p '1234qwer' rsync -avz \
  src/api/host-table-entry/content-types/host-table-entry/schema.json \
  sarnask8@10.0.222.219:~/strapi-crm/src/api/host-table-entry/content-types/host-table-entry/schema.json
```

### Krok 4: Restart Strapi

```bash
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "cd ~/strapi-crm && \
   pkill -9 -f 'strapi' || true && \
   sleep 3 && \
   source ~/.nvm/nvm.sh && \
   nvm use 20 && \
   nohup npm run develop > /tmp/strapi-crm.log 2>&1 &"
```

---

## Alternatywne Rozwiązanie

Jeśli problem nadal występuje, można:

1. **Tymczasowo wyłączyć host-table-entry:**
   - Przemianować folder: `mv host-table-entry host-table-entry.disabled`
   - Pozostałe API (remote-ping, arp-monitor, dhcp-monitor) będą działać

2. **Utworzyć content type przez Admin Panel:**
   - Zaloguj się do Strapi Admin
   - Utwórz content type ręcznie bez problematycznych relacji
   - Dodaj relacje później przez Admin Panel

---

## Aktualny Schema (naprawiony)

```json
{
  "attributes": {
    "sourceDeviceId": { "type": "integer", "required": true },
    "sourceDeviceType": { "type": "enumeration", "enum": ["mikrotik", "dasan"] },
    "sourceTableType": { "type": "enumeration", "enum": ["bridge-hosts", "dhcp-leases", "arp", "dasan-hosts"] },
    "macAddress": { "type": "string" },
    "ipAddress": { "type": "string" },
    "hostname": { "type": "string" },
    "interface": { "type": "string" },
    "status": { "type": "string" },
    "lastSeen": { "type": "datetime" },
    "collectedAt": { "type": "datetime", "required": true },
    "rawData": { "type": "json" },
    "device": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "api::device.device"
    }
  }
}
```

**Uwaga:** Usunięto relacje `mikrotikDevice` i `dasanDevice`. Używamy `sourceDeviceId` + `sourceDeviceType` do identyfikacji.

---

**Status:** ⚠️ WYMAGA MANUALNEGO USUNIĘCIA Z BAZY DANYCH NA VM






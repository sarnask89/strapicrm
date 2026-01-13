# DHCP Lease Binding - Implementation Summary

## Problem Analysis

Po głębokiej analizie kodu na VM i dokumentacji Strapi, zidentyfikowano następujące problemy:

### 1. Content-Type Not Registered ❌
- `/api/mikrotik-devices` zwraca **404** - content-type nie jest zarejestrowany w bazie danych
- Bez zarejestrowanego content-type, custom routes nie działają
- Inne content-types (`devices`, `remote-commands`) działają poprawnie (zwracają 200)

### 2. Routes Configuration Issues ⚠️
- Routes były dodane do `custom-mikrotik-device.js` ale:
  - Początkowo miały `policies: []` zamiast `policies: ['policies.is-authenticated']`
  - Nie używały prefiksu `01-` dla wcześniejszego ładowania
- Route zwraca **405 Method Not Allowed** - oznacza że route istnieje ale metoda HTTP nie jest dozwolona

### 3. Routes Loading Order 📋
- Zgodnie z dokumentacją Strapi, routes są ładowane alfabetycznie
- Prefiks `01-` zapewnia wcześniejsze ładowanie custom routes
- Zmieniono `custom-mikrotik-device.js` → `01-custom-mikrotik-device.js`

## Implemented Solution

### Files Created/Modified

1. **Service**: `src/services/MIKROTIK/dhcp-lease-binding-service.js`
   - Główna usługa do synchronizacji DHCP leases
   - Generuje unikalne ID w formacie `SNMS-XXXXXXXX-ID`
   - Aktualizuje komentarze w MikroTik i rekordy w bazie

2. **Controller**: `src/api/mikrotik-device/controllers/mikrotik-device.js`
   - Dodano metody:
     - `syncDHCPBindings` - synchronizacja
     - `previewDHCPBindings` - podgląd (dry run)
     - `getDHCPBindingStatus` - status powiązania
     - `removeDHCPBinding` - usunięcie powiązania
     - `syncAllDHCPBindings` - synchronizacja wszystkich urządzeń

3. **Routes**: `src/api/mikrotik-device/routes/01-custom-mikrotik-device.js`
   - Dodano 5 nowych routes z poprawnymi policies
   - Użyto prefiksu `01-` dla wcześniejszego ładowania

4. **Schema**: `src/api/device/content-types/device/schema.json`
   - Dodano pole `dhcpLeaseId` do przechowywania identyfikatora

5. **Scripts**:
   - `scripts/sync-dhcp-leases.js` - wersja z API Strapi
   - `scripts/sync-dhcp-leases-direct.js` - wersja bezpośrednia z SQLite

## Current Status

### ✅ Completed
- [x] Service implementation
- [x] Controller methods
- [x] Routes configuration (z poprawkami)
- [x] Schema updates
- [x] CLI scripts

### ❌ Pending
- [ ] **Content-type registration** - `mikrotik-device` musi być zarejestrowany w bazie
- [ ] **Permissions configuration** - routes wymagają uprawnień w admin panelu
- [ ] **Testing** - po rejestracji content-type

## Next Steps

### 1. Register Content-Type (REQUIRED)

**Option A: Through Admin Panel (Recommended)**
1. Zaloguj się do Strapi admin panel: `http://10.0.222.219:1337/admin`
2. Przejdź do **Content-Type Builder**
3. Sprawdź czy `mikrotik-device` jest widoczny
4. Jeśli nie, zaimportuj przez **Import** w Settings → Transfer Tokens

**Option B: Through Import Script**
```bash
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20 && \
   strapi import -f strapi-export/"
```

### 2. Configure Permissions

Po rejestracji content-type:
1. Przejdź do **Settings → Users & Permissions Plugin → Roles**
2. Dla odpowiedniej roli (np. Authenticated), włącz:
   - `mikrotik-device` → `find`, `findOne`
   - Custom routes będą dostępne po autentykacji

### 3. Test Endpoints

Po rejestracji i konfiguracji uprawnień:

```bash
# Test basic content-type
curl http://localhost:1337/api/mikrotik-devices

# Test custom route (wymaga autentykacji)
curl -X POST http://localhost:1337/api/mikrotik-devices/1/preview-dhcp-bindings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

## Alternative: Use Direct Script

Jeśli API routes nie działają, można użyć bezpośredniego skryptu:

```bash
# Dry run
node scripts/sync-dhcp-leases-direct.js \
  --host 192.168.88.1 \
  --user admin \
  --password secret \
  --dry-run \
  --verbose

# Real sync
node scripts/sync-dhcp-leases-direct.js \
  --host 192.168.88.1 \
  --user admin \
  --password secret
```

Ten skrypt działa bezpośrednio z bazą SQLite i nie wymaga zarejestrowanego content-type.

## Files Structure

```
strapi-crm-cp/
├── src/
│   ├── services/
│   │   └── MIKROTIK/
│   │       └── dhcp-lease-binding-service.js ✅
│   └── api/
│       ├── mikrotik-device/
│       │   ├── controllers/
│       │   │   └── mikrotik-device.js ✅ (updated)
│       │   └── routes/
│       │       └── 01-custom-mikrotik-device.js ✅ (updated)
│       └── device/
│           └── content-types/
│               └── device/
│                   └── schema.json ✅ (updated)
└── scripts/
    ├── sync-dhcp-leases.js ✅
    └── sync-dhcp-leases-direct.js ✅
```

## Key Findings from Research

1. **Strapi 5 Routes Loading**: Routes są ładowane alfabetycznie - prefiks `01-` zapewnia wcześniejsze ładowanie
2. **Content-Type Registration**: Schema files (`schema.json`) to tylko definicje - content-type musi być zarejestrowany w bazie
3. **Policies**: Wszystkie routes są domyślnie zabezpieczone - wymagają `policies.is-authenticated` lub konfiguracji uprawnień
4. **Custom Routes**: Działają tylko jeśli bazowy content-type jest zarejestrowany

## References

- [Strapi Routes Documentation](https://docs.strapi.io/cms/backend-customization/routes)
- [Strapi Content-Type Builder](https://docs.strapi.io/cms/features/content-type-builder)
- VM Sources: `/vm-sources-backup/` (skopiowane z VM)






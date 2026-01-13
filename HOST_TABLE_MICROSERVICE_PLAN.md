# Mikrousługa do Gromadzenia Tabel Hostów
## Host Table Collection Microservice

**Cel:** Stworzenie mikrousługi, która gromadzi tabele hostów z urządzeń MikroTik i DASAN

---

## 1. Analiza Wymagań

### Źródła danych:
- **MikroTik**: 
  - Tabela bridge hosts (`/interface/bridge/host/print`)
  - Tabela DHCP leases (`/ip/dhcp-server/lease/print`)
  - Tabela ARP (`/ip/arp/print`)
  
- **DASAN**:
  - Tabele hostów (do określenia - SSH/SNMP/Telnet)

### Funkcjonalności:
1. **Gromadzenie danych**:
   - Pobieranie tabel hostów z urządzeń
   - Okresowe odświeżanie danych
   - Wsparcie dla wielu urządzeń jednocześnie

2. **Przechowywanie danych**:
   - Tabela w bazie danych dla zgromadzonych hostów
   - Cache z timestampami
   - Historia zmian

3. **API**:
   - Endpoint do ręcznego uruchomienia zbierania
   - Endpoint do pobierania danych
   - Endpoint do pobierania danych dla konkretnego urządzenia
   - Endpoint do pobierania danych dla konkretnego klienta

---

## 2. Struktura Backend

### Nowy Content Type: `host-table-entry`
```json
{
  "deviceId": "relation to device/mikrotik-device/dasan-device",
  "deviceType": "enum: mikrotik, dasan",
  "macAddress": "string",
  "ipAddress": "string",
  "hostname": "string",
  "interface": "string",
  "status": "string",
  "lastSeen": "datetime",
  "collectedAt": "datetime",
  "rawData": "json"
}
```

### Nowy Service: `host-table-service`
- `collectFromMikrotik(deviceId)` - zbiera dane z MikroTik
- `collectFromDasan(deviceId)` - zbiera dane z DASAN
- `collectAll()` - zbiera z wszystkich urządzeń
- `getHostsForCustomer(customerId)` - pobiera hosty dla klienta
- `getHostsForDevice(deviceId)` - pobiera hosty dla urządzenia

### Nowy Controller: `host-table-controller`
- `collect` - POST - uruchamia zbieranie
- `getAll` - GET - pobiera wszystkie hosty
- `getByDevice` - GET - pobiera hosty dla urządzenia
- `getByCustomer` - GET - pobiera hosty dla klienta

---

## 3. Implementacja

### Krok 1: Stworzenie Content Type
- Schema dla `host-table-entry`
- Relacje z device, mikrotik-device, dasan-device

### Krok 2: Stworzenie Service
- Integracja z istniejącymi serwisami MikroTik
- Stworzenie serwisu dla DASAN (jeśli nie istnieje)
- Logika gromadzenia i zapisywania danych

### Krok 3: Stworzenie Controller i Routes
- Endpointy API
- Obsługa błędów
- Walidacja

### Krok 4: Integracja z istniejącym systemem
- Użycie w endpointach klienta
- Użycie w endpointach urządzeń

---

## 4. Techniczne Szczegóły

### MikroTik:
- Użycie istniejącego `mikrotik-services.js`
- Funkcje: `listBridgeHosts`, `listDHCPLeases`, `listARP`

### DASAN:
- Do zaimplementowania
- Protokół: SSH (zgodnie z DASAN_SERVER_ACCESS.md)
- Komendy: do określenia (prawdopodobnie CLI)

### Baza danych:
- Tabela `host_table_entries`
- Indeksy na: deviceId, macAddress, ipAddress, customerId
- Częste czyszczenie starych wpisów

---

**Status:** DO IMPLEMENTACJI






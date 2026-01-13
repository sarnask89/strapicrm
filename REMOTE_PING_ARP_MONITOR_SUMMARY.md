# Podsumowanie: Narzędzia Ping/ARP Ping, Monitoring ARP i DHCP
## Remote Ping Tools, ARP Monitor & DHCP Monitor

**Data:** 2025-01-23  
**Status:** ✅ ZAIMPLEMENTOWANE

---

## 1. Narzędzia do Zdalnego Wywoływania Ping/ARP Ping

### API: `remote-ping`

#### Endpointy:

1. **POST `/api/remote-ping/ping`**
   - Wykonaj ping z urządzenia MikroTik
   - Body:
     ```json
     {
       "deviceId": 1,
       "deviceType": "mikrotik",
       "target": "8.8.8.8",
       "count": 4,
       "size": 64,
       "interval": 1
     }
     ```

2. **POST `/api/remote-ping/arp-ping`**
   - Wykonaj ARP ping z urządzenia MikroTik
   - Body:
     ```json
     {
       "deviceId": 1,
       "deviceType": "mikrotik",
       "target": "192.168.1.100",
       "count": 4,
       "interface": "ether1"
     }
     ```

3. **POST `/api/remote-ping/ping-multiple`**
   - Wykonaj ping z wielu urządzeń równolegle
   - Body:
     ```json
     {
       "deviceIds": [1, 2, 3],
       "deviceType": "mikrotik",
       "target": "8.8.8.8",
       "count": 4,
       "size": 64,
       "interval": 1
     }
     ```

4. **POST `/api/remote-ping/arp-ping-multiple`**
   - Wykonaj ARP ping z wielu urządzeń równolegle
   - Body:
     ```json
     {
       "deviceIds": [1, 2, 3],
       "deviceType": "mikrotik",
       "target": "192.168.1.100",
       "count": 4,
       "interface": "ether1"
     }
     ```

#### Service: `remote-ping-service.js`

Funkcje:
- `pingFromMikrotik(deviceId, target, options)` - ping z pojedynczego urządzenia
- `arpPingFromMikrotik(deviceId, target, options)` - ARP ping z pojedynczego urządzenia
- `pingFromMultipleDevices(deviceIds, target, options)` - ping z wielu urządzeń
- `arpPingFromMultipleDevices(deviceIds, target, options)` - ARP ping z wielu urządzeń

---

## 2. Monitoring ARP

### API: `arp-monitor`

#### Endpointy:

1. **GET `/api/arp-monitor/arp-table?deviceId=1&deviceType=mikrotik`**
   - Pobierz tabelę ARP z urządzenia

2. **POST `/api/arp-monitor/arp-tables-multiple`**
   - Pobierz tabele ARP z wielu urządzeń
   - Body:
     ```json
     {
       "deviceIds": [1, 2, 3]
     }
     ```

3. **POST `/api/arp-monitor/monitor-ip`**
   - Monitoruj konkretny adres IP w tabelach ARP
   - Body:
     ```json
     {
       "deviceIds": [1, 2, 3],
       "ipAddress": "192.168.1.100"
     }
     ```

4. **POST `/api/arp-monitor/monitor-mac`**
   - Monitoruj konkretny adres MAC w tabelach ARP
   - Body:
     ```json
     {
       "deviceIds": [1, 2, 3],
       "macAddress": "AA:BB:CC:DD:EE:FF"
     }
     ```

5. **GET `/api/arp-monitor/access-node/:nodeId`**
   - Pobierz tabele ARP z urządzeń powiązanych z węzłem dostępowym

#### Service: `arp-monitor-service.js`

Funkcje:
- `getARPTable(deviceId)` - pobierz tabelę ARP z urządzenia
- `getARPTablesFromMultiple(deviceIds)` - pobierz tabele ARP z wielu urządzeń
- `monitorIPAddress(deviceIds, ipAddress)` - monitoruj IP w tabelach ARP
- `monitorMACAddress(deviceIds, macAddress)` - monitoruj MAC w tabelach ARP
- `getARPFromAccessNode(nodeId)` - pobierz ARP z węzła dostępowego

---

## 3. Integracja z Istniejącym Systemem

### Użycie istniejących serwisów:
- `mikrotik-services.js` - `ping()`, `arpPing()`, `listARP()`
- Wszystkie funkcje używają istniejących serwisów MikroTik

### Bezpieczeństwo:
- Wszystkie endpointy wymagają autoryzacji (`policies.is-authenticated`)
- Walidacja danych wejściowych
- Error handling z logowaniem

---

## 4. Przykłady Użycia

### Ping z urządzenia:
```bash
curl -X POST http://localhost:1337/api/remote-ping/ping \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": 1,
    "deviceType": "mikrotik",
    "target": "8.8.8.8",
    "count": 4
  }'
```

### ARP Ping z wielu urządzeń:
```bash
curl -X POST http://localhost:1337/api/remote-ping/arp-ping-multiple \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceIds": [1, 2, 3],
    "deviceType": "mikrotik",
    "target": "192.168.1.100",
    "interface": "ether1"
  }'
```

### Monitorowanie IP w ARP:
```bash
curl -X POST http://localhost:1337/api/arp-monitor/monitor-ip \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceIds": [1, 2, 3],
    "ipAddress": "192.168.1.100"
  }'
```

### Pobranie ARP z węzła:
```bash
curl -X GET http://localhost:1337/api/arp-monitor/access-node/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 5. Research RouterOS v7

Utworzono kompleksową dokumentację w `MIKROTIK_ROUTEROS_V7_RESEARCH.md`:

### Kluczowe informacje:
- Zmiany w API v7
- Best practices (connection pooling, query optimization)
- Kompatybilność bibliotek Node.js
- REST API vs Binary API
- Limity i ograniczenia
- Troubleshooting
- Rekomendacje dla naszego systemu

### Najważniejsze rekomendacje:
1. Używać filtrów w queries (np. `?address=192.168.1.1`)
2. Connection pooling dla wielu requestów
3. Timeout: 8-10 sekund (15-20 dla dużych queries)
4. Limit: 10-20 requests/second per device
5. Retry logic z exponential backoff

---

## 6. Następne Kroki (Opcjonalne)

### Możliwe rozszerzenia:
1. **Connection Pooling**: Zaimplementować pooling dla lepszej wydajności
2. **Caching**: Cache ARP tables (5-30 sekund)
3. **WebSocket**: Real-time updates dla ARP monitoring
4. **REST API**: Rozważyć REST API dla niektórych funkcji
5. **DASAN Support**: Dodać wsparcie dla DASAN devices
6. **Frontend Integration**: Stworzyć UI dla ping/ARP monitoring

---

## 7. Host Table Entry - Historia Hostów

### Endpoint: `GET /api/host-table-entries/host-history`

Pobiera historię wpisów dla danego hosta (MAC address lub IP address).

**Query Parameters:**
- `macAddress` (string, wymagany jeśli nie podano ipAddress) - Adres MAC hosta
- `ipAddress` (string, wymagany jeśli nie podano macAddress) - Adres IP hosta
- `startDate` (string, opcjonalny) - Data początkowa (ISO format)
- `endDate` (string, opcjonalny) - Data końcowa (ISO format)
- `limit` (number, opcjonalny, default: 100) - Limit wyników

**Response:**
```json
{
  "data": {
    "macAddress": "AA:BB:CC:DD:EE:FF",
    "ipAddress": "192.168.1.100",
    "count": 15,
    "history": [
      {
        "id": 123,
        "macAddress": "AA:BB:CC:DD:EE:FF",
        "ipAddress": "192.168.1.100",
        "hostname": "hostname.example.com",
        "interface": "ether1",
        "status": "active",
        "lastSeen": "2025-01-23T12:00:00.000Z",
        "collectedAt": "2025-01-23T12:00:00.000Z",
        "sourceDeviceId": 5,
        "sourceDeviceType": "mikrotik",
        "sourceTableType": "bridge-hosts",
        "device": { ... }
      }
    ]
  }
}
```

**Uwagi:**
- Wyniki są sortowane po `lastSeen` (najnowsze pierwsze)
- Można filtrować po dacie używając `startDate` i `endDate`
- Domyślnie zwraca maksymalnie 100 wyników
- Zwraca wszystkie zmiany statusu, IP, interfejsu w czasie

**Przykład użycia:**
```bash
curl -X GET "http://localhost:1337/api/host-table-entries/host-history?macAddress=AA:BB:CC:DD:EE:FF&startDate=2025-01-20T00:00:00Z&limit=50" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 8. Host Table Entry - System Alertów

### Service: `host-alert-service.js`

Service do wykrywania alertów związanych z nagłymi zmianami liczby hostów.

**Funkcje:**
- `compareHostCounts(currentCounts, previousCounts, options)` - Porównuje liczby hostów i generuje alerty
- `getPreviousHostCounts(lookbackMinutes)` - Pobiera poprzednie liczby hostów z określonego okresu
- `detectHostDrop(options)` - Wykrywa nagłe spadki dla wszystkich węzłów
- `checkNodeAlerts(nodeId, options)` - Sprawdza alerty dla konkretnego węzła

**Opcje wykrywania:**
- `dropThresholdPercent` (default: 30) - Procent spadku aby wygenerować alert
- `dropThresholdAbsolute` (default: 10) - Bezwzględna liczba spadku
- `lookbackMinutes` (default: 30) - Minuty wstecz dla porównania

**Poziomy ważności alertów:**
- `critical` - Spadek ≥50%
- `warning` - Spadek ≥30%
- `info` - Spadek <30% ale ≥threshold

### Endpoint: `GET /api/host-table-entries/check-alerts`

Sprawdza alerty związane z nagłymi zmianami liczby hostów.

**Query Parameters:**
- `dropThresholdPercent` (number, opcjonalny, default: 30) - Procent spadku
- `dropThresholdAbsolute` (number, opcjonalny, default: 10) - Bezwzględna liczba spadku
- `lookbackMinutes` (number, opcjonalny, default: 30) - Minuty wstecz
- `nodeId` (number, opcjonalny) - ID węzła (jeśli podane, sprawdza tylko ten węzeł)

**Response (wszystkie węzły):**
```json
{
  "data": {
    "success": true,
    "timestamp": "2025-01-23T12:00:00.000Z",
    "nodesChecked": 5,
    "alertsCount": 2,
    "criticalCount": 1,
    "warningCount": 1,
    "alerts": [
      {
        "nodeId": 1,
        "nodeName": "Node Warszawa",
        "deviceId": 5,
        "previousCount": 100,
        "currentCount": 45,
        "drop": 55,
        "dropPercent": 55.0,
        "severity": "critical",
        "timestamp": "2025-01-23T12:00:00.000Z",
        "message": "Nagły spadek liczby hostów: 100 → 45 (spadek o 55, 55%)"
      }
    ],
    "currentCounts": [...],
    "previousCounts": [...]
  }
}
```

**Response (konkretny węzeł):**
```json
{
  "data": {
    "success": true,
    "nodeId": 1,
    "timestamp": "2025-01-23T12:00:00.000Z",
    "alertsCount": 1,
    "alerts": [...],
    "currentCount": 45,
    "previousCount": 100
  }
}
```

**Przykład użycia:**
```bash
# Sprawdź wszystkie węzły
curl -X GET "http://localhost:1337/api/host-table-entries/check-alerts?dropThresholdPercent=30&lookbackMinutes=30" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Sprawdź konkretny węzeł
curl -X GET "http://localhost:1337/api/host-table-entries/check-alerts?nodeId=1&dropThresholdPercent=25" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Automatyczne sprawdzanie (Cron):**
- Harmonogram: `'*/20 * * * *'` (co 20 minut)
- Wykonuje `detectHostDrop()` dla wszystkich węzłów
- Loguje alerty (critical jako warn, warnings jako info)

---

**Status:** ✅ GOTOWE DO UŻYCIA

**Pliki:**
- `src/api/remote-ping/` - API dla ping/ARP ping
- `src/api/arp-monitor/` - API dla ARP monitoring
- `src/api/host-table-entry/` - API dla host table entries (w tym historia i alerty)
- `src/api/host-table-entry/services/host-alert-service.js` - Service dla alertów
- `MIKROTIK_ROUTEROS_V7_RESEARCH.md` - Dokumentacja researchu
- `REMOTE_PING_ARP_MONITOR_SUMMARY.md` - Ten dokument


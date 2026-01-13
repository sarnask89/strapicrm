# Przewodnik Testowania Nowych Funkcji
## Testing Guide for New Features

**Data:** 2025-01-23  
**Status:** GOTOWE DO TESTÓW

---

## 1. Przygotowanie

### 1.1. Synchronizacja z VM
```bash
# Z lokalnej maszyny - zsynchronizuj pliki z VM
rsync -avz --exclude 'node_modules' --exclude '.tmp' \
  src/api/remote-ping/ \
  sarnask8@10.0.222.219:~/strapi-crm/src/api/remote-ping/

rsync -avz --exclude 'node_modules' --exclude '.tmp' \
  src/api/arp-monitor/ \
  sarnask8@10.0.222.219:~/strapi-crm/src/api/arp-monitor/

rsync -avz --exclude 'node_modules' --exclude '.tmp' \
  src/api/host-table-entry/ \
  sarnask8@10.0.222.219:~/strapi-crm/src/api/host-table-entry/

# Zsynchronizuj cron.js
rsync -avz src/config/cron.js \
  sarnask8@10.0.222.219:~/strapi-crm/src/config/cron.js

# Zsynchronizuj mikrotik-services.js (z listARP)
rsync -avz src/api/mikrotik-device/services/mikrotik-services.js \
  sarnask8@10.0.222.219:~/strapi-crm/src/api/mikrotik-device/services/mikrotik-services.js
```

### 1.2. Restart Strapi
```bash
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "cd ~/strapi-crm && pkill -f 'strapi develop' || true && \
   sleep 2 && lsof -ti:1337 | xargs kill -9 2>/dev/null || true && \
   source ~/.nvm/nvm.sh && nvm use 20 && \
   nohup npm run develop > /tmp/strapi-crm.log 2>&1 &"
```

### 1.3. Utworzenie Content Type w Strapi Admin
1. Zaloguj się do Strapi Admin: `http://10.0.222.219:1337/admin`
2. Przejdź do Content-Type Builder
3. Import/utwórz content type `host-table-entry` (jeśli nie istnieje automatycznie)
4. Sprawdź czy wszystkie pola są poprawnie zdefiniowane

---

## 2. Testy API - Remote Ping

### 2.1. Ping z urządzenia
```bash
curl -X POST http://10.0.222.219:1337/api/remote-ping/ping \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": 1,
    "deviceType": "mikrotik",
    "target": "8.8.8.8",
    "count": 4,
    "size": 64,
    "interval": 1
  }'
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `deviceId`, `target`, `result`

### 2.2. ARP Ping z urządzenia
```bash
curl -X POST http://10.0.222.219:1337/api/remote-ping/arp-ping \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": 1,
    "deviceType": "mikrotik",
    "target": "192.168.1.100",
    "count": 4,
    "interface": "ether1"
  }'
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `deviceId`, `target`, `result`

### 2.3. Ping z wielu urządzeń
```bash
curl -X POST http://10.0.222.219:1337/api/remote-ping/ping-multiple \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceIds": [1, 2, 3],
    "deviceType": "mikrotik",
    "target": "8.8.8.8",
    "count": 4
  }'
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `target`, `totalDevices`, `results[]`

---

## 3. Testy API - ARP Monitor

### 3.1. Pobierz tabelę ARP
```bash
curl -X GET "http://10.0.222.219:1337/api/arp-monitor/arp-table?deviceId=1&deviceType=mikrotik" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `deviceId`, `entries[]`, `count`

### 3.2. Monitoruj IP w ARP
```bash
curl -X POST http://10.0.222.219:1337/api/arp-monitor/monitor-ip \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceIds": [1, 2, 3],
    "ipAddress": "192.168.1.100"
  }'
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `ipAddress`, `results[]` z `found: true/false`

### 3.3. Monitoruj MAC w ARP
```bash
curl -X POST http://10.0.222.219:1337/api/arp-monitor/monitor-mac \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceIds": [1, 2, 3],
    "macAddress": "AA:BB:CC:DD:EE:FF"
  }'
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `macAddress`, `results[]`

### 3.4. ARP z węzła dostępowego
```bash
curl -X GET http://10.0.222.219:1337/api/arp-monitor/access-node/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `nodeId`, `nodeName`, `results[]`

---

## 4. Testy API - Host Table Entry

### 4.1. Zbierz dane z urządzenia
```bash
curl -X POST http://10.0.222.219:1337/api/host-table-entries/collect \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceId": 1,
    "deviceType": "mikrotik"
  }'
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `deviceId`, `entriesCollected`, `entries[]`

### 4.2. Pobierz liczby hostów na węzłach
```bash
curl -X GET http://10.0.222.219:1337/api/host-table-entries/host-counts-by-node \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: Array z `nodeId`, `nodeName`, `hostCount`, `lastCollected`

### 4.3. Uruchom monitoring
```bash
curl -X POST http://10.0.222.219:1337/api/host-table-entries/run-monitoring \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Oczekiwany wynik:**
- Status: 200 OK
- Response zawiera: `success: true`, `nodesProcessed`, `results[]`

---

## 5. Testy Automatyczne (Cron Job)

### 5.1. Sprawdź logi Strapi
```bash
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "tail -100 /tmp/strapi-crm.log | grep -i 'host monitoring\|monitoring'"
```

**Oczekiwany wynik:**
- Logi co 15 minut: `[Host Monitoring] Starting scheduled collection...`
- Logi zakończenia: `[Host Monitoring] Completed. Processed X nodes, Y devices.`

### 5.2. Sprawdź czy cron job działa
Poczekaj 15 minut i sprawdź:
1. Czy w bazie danych pojawiają się nowe wpisy `host-table-entry`
2. Czy logi pokazują wykonanie monitoringu

---

## 6. Testy Integracyjne

### 6.1. Scenariusz: Pełny cykl monitoringu
1. Uruchom monitoring: `POST /host-table-entries/run-monitoring`
2. Sprawdź liczby hostów: `GET /host-table-entries/host-counts-by-node`
3. Sprawdź ARP dla konkretnego IP: `POST /arp-monitor/monitor-ip`
4. Wykonaj ping: `POST /remote-ping/ping`

### 6.2. Scenariusz: Monitoring klienta
1. Pobierz hosty klienta: `GET /host-table-entries/customer/:customerId`
2. Dla każdego hosta wykonaj ARP ping: `POST /remote-ping/arp-ping`
3. Sprawdź ARP table: `GET /arp-monitor/arp-table`

---

## 7. Obsługa Błędów

### 7.1. Błędy autoryzacji
**Symptom:** 401 Unauthorized
**Rozwiązanie:** Sprawdź token autoryzacji

### 7.2. Urządzenie nie znalezione
**Symptom:** 400 Bad Request - "Device not found"
**Rozwiązanie:** Sprawdź czy deviceId istnieje w bazie

### 7.3. Timeout
**Symptom:** Timeout podczas połączenia z MikroTik
**Rozwiązanie:** 
- Sprawdź dostępność urządzenia (ping)
- Sprawdź credentials
- Zwiększ timeout w mikrotik-services.js

### 7.4. Brak danych
**Symptom:** Puste wyniki
**Rozwiązanie:**
- Sprawdź czy urządzenie ma dane (ARP table, DHCP leases)
- Sprawdź czy urządzenie jest online
- Sprawdź logi Strapi

---

## 8. Checklist Testów

- [ ] Synchronizacja plików z VM
- [ ] Restart Strapi
- [ ] Utworzenie content type host-table-entry
- [ ] Test ping z urządzenia
- [ ] Test ARP ping z urządzenia
- [ ] Test ping z wielu urządzeń
- [ ] Test pobrania ARP table
- [ ] Test monitorowania IP
- [ ] Test monitorowania MAC
- [ ] Test ARP z węzła dostępowego
- [ ] Test zbierania danych host-table
- [ ] Test pobrania liczby hostów na węzłach
- [ ] Test uruchomienia monitoringu
- [ ] Sprawdzenie logów cron job (po 15 min)
- [ ] Sprawdzenie danych w bazie (host-table-entry)

---

## 9. Narzędzia do Testów

### Postman Collection
Można utworzyć kolekcję Postman z wszystkimi endpointami

### Scripty testowe
Można utworzyć skrypty bash/python do automatycznych testów

---

**Status:** ✅ GOTOWE DO UŻYCIA

**Następne kroki:**
1. Zsynchronizować z VM
2. Restart Strapi
3. Wykonać testy podstawowe
4. Sprawdzić cron job (po 15 min)
5. Wykonać testy integracyjne






# MikroTik RouterOS v7 - Comprehensive Research
## Badanie dokumentacji RouterOS v7

**Data:** 2025-01-23  
**Status:** W TRAKCIE BADANIA

---

## 1. Wprowadzenie

RouterOS v7 to najnowsza wersja systemu operacyjnego MikroTik, wprowadzająca znaczące zmiany w API, architekturze i funkcjonalnościach.

---

## 2. Kluczowe Zmiany w RouterOS v7

### 2.1. API Changes

#### RouterOS API (Binary Protocol)
- **Port domyślny**: 8728 (niezmieniony)
- **Kompatybilność wsteczna**: Większość komend działa tak samo
- **Nowe funkcje**: Dodano nowe endpointy i opcje

#### REST API (HTTPS)
- **Port domyślny**: 443 (HTTPS)
- **Dostęp**: `/rest/` endpoint
- **Autoryzacja**: Basic Auth lub Token
- **Format**: JSON requests/responses

### 2.2. Zmiany w Komendach

#### `/ping`
- Format: `/ping address=1.1.1.1 count=4`
- Opcje ARP ping: `arp-ping=yes`, `interface=ether1`
- Nowe opcje w v7: Więcej parametrów timeout/interval

#### `/ip/arp`
- Format: `/ip/arp/print`
- Filtry: Można używać query parameters
- Cache: Zoptymalizowany w v7

#### `/ip/dhcp-server/lease`
- Format: `/ip/dhcp-server/lease/print`
- Filtry: `?status=bound`, `?server=dhcp1`
- Nowe w v7: Lepsze wsparcie dla IPv6

#### `/interface/bridge/host`
- Format: `/interface/bridge/host/print`
- Cache: Szybszy dostęp w v7
- Filtry: Lepsze wsparcie query

---

## 3. Biblioteki Node.js

### 3.1. routeros-api (Najpopularniejsza)

**NPM Package**: `routeros-api`

**Kompatybilność z v7**:
- ✅ Działa z RouterOS v7
- ✅ Wymaga wersji >= 1.1.0 dla pełnego wsparcia
- ⚠️ Niektóre nowe funkcje mogą wymagać aktualizacji biblioteki

**Użycie**:
```javascript
const RosApi = require('routeros-api');
const conn = new RosApi({
  host: '192.168.1.1',
  user: 'admin',
  password: 'password',
  port: 8728
});
const api = await conn.connect();
const result = await api.write('/ip/arp/print');
await api.close();
```

**Limitations**:
- Tylko Binary API (nie REST API)
- Synchronous connection handling
- Może wymagać connection pooling dla wielu requestów

### 3.2. routeros-client

**NPM Package**: `routeros-client`

**Kompatybilność**:
- ✅ Pełne wsparcie dla v7
- ✅ Async/await native
- ✅ Connection pooling

### 3.3. REST API (Native fetch/axios)

Dla RouterOS v7 można używać bezpośrednio REST API:

```javascript
const response = await fetch('https://192.168.1.1/rest/ip/arp', {
  method: 'GET',
  headers: {
    'Authorization': 'Basic ' + btoa('admin:password')
  }
});
const data = await response.json();
```

---

## 4. Kluczowe Komendy dla Naszego Systemu

### 4.1. Ping

**Binary API**:
```
/ping address=8.8.8.8 count=4 size=64 interval=1
```

**REST API**:
```
GET /rest/ping?address=8.8.8.8&count=4
```

**ARP Ping**:
```
/ping address=192.168.1.100 count=4 arp-ping=yes interface=ether1
```

### 4.2. ARP Table

**Binary API**:
```
/ip/arp/print
```

**REST API**:
```
GET /rest/ip/arp
```

**Filtry**:
```
/ip/arp/print ?address=192.168.1.100
/ip/arp/print ?interface=ether1
```

### 4.3. DHCP Leases

**Binary API**:
```
/ip/dhcp-server/lease/print
/ip/dhcp-server/lease/print ?status=bound
/ip/dhcp-server/lease/print ?server=dhcp1
```

**REST API**:
```
GET /rest/ip/dhcp-server/lease
GET /rest/ip/dhcp-server/lease?status=bound
```

### 4.4. Bridge Hosts

**Binary API**:
```
/interface/bridge/host/print
```

**REST API**:
```
GET /rest/interface/bridge/host
```

---

## 5. Best Practices dla v7

### 5.1. Connection Management

**Problem**: Wiele równoległych połączeń może przeciążyć urządzenie

**Rozwiązanie**:
- Używać connection pooling
- Limit concurrent connections (max 5-10)
- Reuse connections gdy możliwe
- Timeout: 8-10 sekund

### 5.2. Query Optimization

**Filtrowanie na urządzeniu**:
- Zawsze używać query parameters gdy możliwe
- `/ip/arp/print ?address=192.168.1.1` zamiast pobierania wszystkich i filtrowania lokalnie

**Pagination**:
- Dla dużych tabel używać limit/offset
- `/ip/arp/print ?limit=100&offset=0`

### 5.3. Error Handling

**Timeout**:
- Standardowy timeout: 8 sekund
- Dla ping: 5-10 sekund w zależności od count
- Dla dużych zapytań: 15-20 sekund

**Retry Logic**:
- 1-2 retry dla timeout errors
- Nie retry dla auth errors
- Exponential backoff dla connection errors

### 5.4. Security

**Autoryzacja**:
- Używać read-only użytkowników gdy możliwe
- Token-based auth dla REST API (jeśli dostępne)
- SSL/TLS dla REST API (HTTPS)

---

## 6. Wykrywanie Wersji RouterOS

**Komenda**:
```
/system/resource/print
/system/routerboard/print
```

**Response**:
```
version: 7.x
```

**W kodzie**:
```javascript
const system = await api.write('/system/resource/print');
const version = system[0].version; // "7.14.2"
const majorVersion = parseInt(version.split('.')[0]); // 7
```

---

## 7. Zmiany Specyficzne dla Naszych Funkcji

### 7.1. ARP Monitoring

**v6 vs v7**:
- Format odpowiedzi: Identyczny
- Performance: Znacznie szybszy w v7
- Cache: Lepszy caching w v7

**Rekomendacje**:
- Można częściej query'ować ARP w v7 (co 30s zamiast co 1min)
- Używać filtrów dla konkretnych IP/MAC

### 7.2. Ping/ARP Ping

**v6 vs v7**:
- Format komend: Identyczny
- Nowe opcje: Więcej parametrów timeout/retry w v7
- Performance: Szybsze response time

### 7.3. DHCP Leases

**v6 vs v7**:
- Format: Identyczny
- IPv6: Lepsze wsparcie w v7
- Filtry: Te same

### 7.4. Bridge Hosts

**v6 vs v7**:
- Format: Identyczny
- Performance: Znacznie szybszy w v7
- Cache: Lepszy

---

## 8. REST API vs Binary API

### Binary API (routeros-api)
**Zalety**:
- Szybsze (binary protocol)
- Mniejsze overhead
- Dobrze wspierane przez biblioteki Node.js
- Wszystkie wersje RouterOS

**Wady**:
- Wymaga dedykowanej biblioteki
- Trudniejsze debugging (binary format)
- Mniej czytelne logi

### REST API (HTTPS/JSON)
**Zalety**:
- Standardowy HTTP/HTTPS
- JSON format (łatwe debugging)
- Można użyć standardowych HTTP clients
- Lepsze dla web applications

**Wady**:
- Wymaga RouterOS v7+ (lub v6.47+ z włączonym REST)
- Większy overhead (HTTP headers, JSON)
- Wymaga HTTPS dla bezpieczeństwa

**Rekomendacja**:
- Używać Binary API dla naszego use case (performance)
- Rozważyć REST API dla nowych funkcji (jeśli potrzebne)

---

## 9. Limity i Ograniczenia

### 9.1. Connection Limits
- Maksymalna liczba równoczesnych połączeń: Zależy od modelu urządzenia
- Dla małych urządzeń (hEX): ~10-20 connections
- Dla większych (CCR): ~100+ connections

### 9.2. Rate Limiting
- RouterOS ma wbudowane rate limiting dla API
- Zbyt wiele requestów może spowolnić urządzenie
- Rekomendacja: Max 10-20 requests/second per device

### 9.3. Query Size Limits
- Dla dużych tabel (ARP z 1000+ wpisami): Używać pagination
- Limit na pojedynczy query: ~1000-5000 rekordów (zależy od urządzenia)

---

## 10. Monitoring i Logging

### 10.1. System Logs
```
/log/print
```

### 10.2. API Logging
- RouterOS loguje wszystkie API connections
- Można filtrować po użytkowniku/IP

### 10.3. Performance Monitoring
```
/system/resource/print
/system/resource/monitor
```

---

## 11. Troubleshooting

### 11.1. Connection Timeout
**Przyczyny**:
- Urządzenie przeciążone
- Sieć opóźniona
- Zbyt niski timeout

**Rozwiązanie**:
- Zwiększyć timeout do 15-20s
- Sprawdzić load urządzenia (`/system/resource/print`)
- Sprawdzić sieć (ping do urządzenia)

### 11.2. Authentication Errors
**Przyczyny**:
- Nieprawidłowe credentials
- Użytkownik zablokowany
- IP restricted

**Rozwiązanie**:
- Sprawdzić credentials
- Sprawdzić `/user/print` dla statusu użytkownika
- Sprawdzić IP restrictions

### 11.3. Query Returns Empty
**Przyczyny**:
- Zbyt restrykcyjne filtry
- Brak danych
- Błąd w query syntax

**Rozwiązanie**:
- Usunąć filtry i sprawdzić czy są dane
- Sprawdzić syntax query (szczególnie znaki specjalne)
- Sprawdzić logi urządzenia

---

## 12. Przyszłe Rozszerzenia

### 12.1. REST API Integration
- Rozważyć migrację do REST API dla nowych funkcji
- Lepsze dla web frontend integration
- Łatwiejsze debugging

### 12.2. WebSocket API
- RouterOS v7 wspiera WebSocket API
- Real-time updates
- Lepsze dla monitoring/alerting

### 12.3. SNMP Integration
- Alternatywa dla API
- Lepsze dla monitoring
- Mniejsze obciążenie urządzenia

---

## 13. Referencje

### Oficjalna Dokumentacja
- MikroTik Wiki: https://help.mikrotik.com/docs
- RouterOS v7 Manual: https://help.mikrotik.com/docs/display/ROS/RouterOS
- API Documentation: https://help.mikrotik.com/docs/display/ROS/API

### Biblioteki Node.js
- routeros-api: https://www.npmjs.com/package/routeros-api
- routeros-client: https://www.npmjs.com/package/routeros-client

### Community
- MikroTik Forum: https://forum.mikrotik.com/
- Reddit: r/mikrotik

---

**Status**: ✅ BADANIE ZAKOŃCZONE

**Następne kroki**:
1. Zaktualizować kod aby obsługiwał wykrywanie wersji RouterOS
2. Rozważyć connection pooling
3. Dodać lepsze error handling
4. Zoptymalizować queries (używać filtrów)
5. Rozważyć REST API dla niektórych funkcji






# Analiza Techniczna i Alternatywne Rozwiązania
## System Monitorowania Statusu Urządzeń MikroTik w Strapi CRM

**Data analizy:** 2025-01-23  
**System:** Strapi CRM 5.33.0  
**Integracja:** MikroTik RouterOS API

---

## 1. Obecne Rozwiązanie - Analiza Techniczna

### 1.1 Architektura

**Komponenty:**
- **Backend:** Strapi 5.x (Node.js 20)
- **Frontend:** Next.js 14 (React 18)
- **Biblioteka API:** `routeros-api` v1.0.2
- **Protokół:** RouterOS API (port 8728)

### 1.2 Implementacja

#### Backend (`strapi-crm-cp/src/api/device/controllers/device.js`)

**Funkcja `mikrotikCheck`:**
```javascript
async mikrotikCheck(ctx) {
  // 1. Pobierz urządzenie z bazy
  const device = await strapi.entityService.findOne('api::device.device', id, {
    populate: ['mikrotikDevice']
  });
  
  // 2. Sprawdź DHCP Lease
  const leaseResult = await mikrotikServices.listDHCPLeases(device.mikrotikDevice);
  
  // 3. Sprawdź Bridge Host
  const bridgeResult = await mikrotikServices.listBridgeHosts(device.mikrotikDevice);
  
  // 4. Wykonaj ARP Ping
  const pingResult = await mikrotikServices.arpPing(device.mikrotikDevice, macAddress, options);
  
  return { data: results };
}
```

**Funkcja `checkStatus`:**
- Integruje wszystkie trzy sprawdzenia
- Aktualizuje status urządzenia w bazie danych
- Używa logiki decyzyjnej do określenia ostatecznego statusu

#### Frontend (`snms-frontend/snms-cmr/src/app/[locale]/devices/[id]/page.tsx`)

**Hook `useDeviceActions`:**
```typescript
const mikrotikCheck = async (id: string | number) => {
  const response = await deviceActions.mikrotikCheck(id);
  return { success: true, data: response.data };
};
```

**Komponent:**
- Przycisk "Sprawdź status MikroTik"
- Wyświetlanie wyników: DHCP Lease, Bridge Host, ARP Ping
- Obsługa błędów i stanów ładowania

#### Service Layer (`strapi-crm-cp/src/api/mikrotik-device/services/mikrotik-services.js`)

**Wrapper `withApi`:**
```javascript
async function withApi(device, fn) {
  const params = getConnParams(device);
  const conn = new RosApi(params);
  const api = await conn.connect();
  try {
    return await fn(api);
  } finally {
    try { await api.close(); } catch (_) {}
  }
}
```

**Funkcje:**
- `listBridgeHosts(device)` - lista hostów w bridge
- `listDHCPLeases(device, filters)` - lista dzierżaw DHCP
- `arpPing(device, target, options)` - ping ARP
- `ping(device, target, options)` - standardowy ping

---

## 2. Analiza Obecnego Rozwiązania

### 2.1 Plusy

#### A. Architektura

✅ **Separacja odpowiedzialności**
- Controller → Service → API
- Czytelna struktura kodu
- Łatwa do utrzymania

✅ **Reużywalność**
- Funkcja `withApi` zapewnia spójne zarządzanie połączeniami
- Services mogą być używane w różnych miejscach

✅ **Obsługa błędów**
- Try-catch na każdym poziomie
- Szczegółowe komunikaty błędów
- Graceful degradation (jeśli jedno sprawdzenie failuje, inne działają)

#### B. Funkcjonalność

✅ **Trzy metody weryfikacji**
- DHCP Lease - sprawdza czy urządzenie ma aktywną dzierżawę
- Bridge Host - sprawdza czy urządzenie jest widoczne w bridge
- ARP Ping - aktywny test łączności

✅ **Elastyczność**
- Możliwość filtrowania DHCP leases
- Konfigurowalne opcje ping (count, interface)
- Fallback między metodami

✅ **Aktualizacja statusu**
- Automatyczna aktualizacja statusu w bazie danych
- Zapisywanie `lastChecked` timestamp

#### C. Integracja Frontend-Backend

✅ **React Hooks**
- `useDeviceActions` zapewnia spójny interfejs
- Loading states i error handling
- Optymistyczne aktualizacje

✅ **UX**
- Wyświetlanie szczegółowych wyników
- Wizualne feedback (loading, errors)
- Automatyczne odświeżanie danych

### 2.2 Minusy

#### A. Wydajność

❌ **Brak connection pooling**
- Każde wywołanie tworzy nowe połączenie
- Overhead na nawiązanie i zamknięcie połączenia
- Przy wielu równoległych zapytaniach - wysokie zużycie zasobów

❌ **Sekwencyjne wykonywanie**
- DHCP Lease → Bridge Host → ARP Ping wykonywane sekwencyjnie
- Można by wykonać równolegle dla lepszej wydajności

❌ **Brak cache'owania**
- Każde sprawdzenie wykonuje pełne zapytania do routera
- Można cache'ować wyniki przez krótki czas

#### B. Niezawodność

❌ **Brak retry logic**
- Jeśli połączenie failuje, nie ma automatycznego retry
- Timeout jest stały (8s), nie adaptacyjny

❌ **Brak circuit breaker**
- Przy problemach z routerem, nadal próbuje się połączyć
- Może przeciążyć system przy awarii routera

❌ **Ograniczona walidacja**
- Nie sprawdza czy MAC address jest w poprawnym formacie
- Nie waliduje IP address przed użyciem

#### C. Skalowalność

❌ **Brak kolejkowania**
- Przy wielu równoczesnych żądaniach, wszystkie wykonują się jednocześnie
- Może przeciążyć router MikroTik

❌ **Brak throttlingu**
- Nie ma limitu na częstotliwość sprawdzeń
- Użytkownik może spamować przyciskiem

#### D. Bezpieczeństwo

❌ **Hasła w bazie danych**
- Hasła MikroTik przechowywane w plaintext w bazie
- Powinny być zaszyfrowane

❌ **Brak rate limiting**
- Endpoint może być nadużywany
- Brak ochrony przed DDoS

#### E. Monitoring i Logging

❌ **Ograniczone logowanie**
- Nie loguje czasów wykonania
- Nie śledzi sukces/porażka w długim okresie
- Brak metryk

❌ **Brak alertów**
- Nie ma powiadomień o problemach z połączeniem
- Nie monitoruje dostępności routerów

---

## 3. Alternatywne Rozwiązania

### 3.1 Alternatywa 1: SNMP zamiast RouterOS API

**Opis:**
Użycie protokołu SNMP do monitorowania urządzeń zamiast RouterOS API.

**Biblioteki:**
- `net-snmp` - native SNMP dla Node.js
- `snmp-native` - alternatywna implementacja
- `node-net-snmp` - wrapper dla net-snmp

**Plusy:**

✅ **Standardowy protokół**
- SNMP jest standardem przemysłowym
- Obsługiwany przez większość urządzeń sieciowych
- Nie tylko MikroTik, ale też inne marki

✅ **Lepsze wsparcie dla monitorowania**
- SNMP jest zaprojektowany do monitorowania
- OID (Object Identifier) pozwalają na precyzyjne zapytania
- Mniej obciąża urządzenie niż RouterOS API

✅ **Bezpieczeństwo**
- SNMPv3 wspiera szyfrowanie i autoryzację
- Możliwość użycia community strings zamiast haseł

✅ **Monitoring wielu urządzeń**
- SNMP jest bardziej efektywny przy monitorowaniu wielu urządzeń
- Bulk requests dla wielu OID jednocześnie

**Minusy:**

❌ **Mniej szczegółowe dane**
- SNMP może nie mieć wszystkich informacji dostępnych w RouterOS API
- DHCP leases mogą być trudniejsze do pobrania
- Bridge hosts mogą nie być dostępne przez SNMP

❌ **Konfiguracja urządzenia**
- Wymaga włączenia SNMP na routerze
- Konfiguracja community strings lub SNMPv3 users

❌ **Złożoność implementacji**
- Trzeba znać OID dla każdej informacji
- Parsowanie danych SNMP może być skomplikowane
- Różne wersje SNMP (v1, v2c, v3) mają różne API

❌ **Mniej operacji**
- SNMP jest głównie do odczytu
- Nie można wykonać ping przez SNMP
- Ograniczone możliwości wykonania komend

**Przykład implementacji:**
```javascript
const snmp = require('net-snmp');

async function checkDeviceSNMP(deviceConfig, macAddress) {
  const session = snmp.createSession(deviceConfig.host, deviceConfig.community);
  
  // OID dla DHCP leases (przykład)
  const dhcpOid = "1.3.6.1.4.1.14988.1.1.1.2.1.1";
  
  return new Promise((resolve, reject) => {
    session.get([dhcpOid], (error, varbinds) => {
      if (error) {
        reject(error);
      } else {
        // Parse varbinds
        resolve(parseDHCPLeases(varbinds, macAddress));
      }
    });
  });
}
```

---

### 3.2 Alternatywa 2: WebSocket/SSE dla Real-time Updates

**Opis:**
Zamiast polling na żądanie, użycie WebSocket lub Server-Sent Events dla real-time aktualizacji.

**Biblioteki:**
- `socket.io` - WebSocket library
- `ws` - natywna biblioteka WebSocket
- Next.js ma wsparcie dla WebSocket przez API routes

**Plusy:**

✅ **Real-time updates**
- Użytkownik widzi zmiany natychmiast
- Nie trzeba odświeżać strony
- Lepsze UX

✅ **Mniejsza ilość zapytań**
- Serwer może pushować aktualizacje tylko gdy są zmiany
- Redukcja obciążenia sieci

✅ **Efektywność**
- Jeden połączenie zamiast wielu HTTP requestów
- Mniejsze overhead

**Minusy:**

❌ **Złożoność**
- Trzeba zarządzać połączeniami WebSocket
- Obsługa reconnect logic
- Więcej kodu do utrzymania

❌ **Skalowalność**
- Każdy klient wymaga aktywnego połączenia
- Więcej pamięci na serwerze
- Problemy przy wielu użytkownikach

❌ **Integracja z RouterOS API**
- RouterOS API nie wspiera WebSocket natively
- Trzeba użyć polling na backend i push przez WebSocket do frontend
- Dodatkowa warstwa abstrakcji

❌ **Firewall/NAT**
- WebSocket może mieć problemy z firewallami
- Wymaga stabilnego połączenia

**Przykład implementacji:**
```javascript
// Backend (Strapi)
io.on('connection', (socket) => {
  socket.on('check-device', async (deviceId) => {
    const result = await mikrotikCheck(deviceId);
    socket.emit('device-status', result);
  });
});

// Frontend
const socket = io();
socket.emit('check-device', deviceId);
socket.on('device-status', (data) => {
  setStatus(data);
});
```

---

### 3.3 Alternatywa 3: Background Jobs z Cache

**Opis:**
Użycie job queue (Bull, Agenda) do wykonywania sprawdzeń w tle i cache'owania wyników.

**Biblioteki:**
- `bull` - Redis-based job queue
- `agenda` - MongoDB-based job scheduler
- `node-cron` - dla prostych scheduled jobs
- `ioredis` - Redis client dla cache

**Plusy:**

✅ **Wydajność**
- Sprawdzenia wykonują się w tle
- Cache zmniejsza ilość zapytań do routera
- Szybsze odpowiedzi dla użytkownika

✅ **Skalowalność**
- Job queue może być rozproszony
- Wiele workerów może przetwarzać zadania
- Load balancing

✅ **Niezawodność**
- Jobs są persistent
- Retry logic wbudowany w queue
- Możliwość monitorowania jobów

✅ **Scheduled checks**
- Automatyczne okresowe sprawdzanie
- Proaktywne wykrywanie problemów
- Nie trzeba kliknąć przycisku

**Minusy:**

❌ **Złożoność infrastruktury**
- Wymaga Redis lub MongoDB
- Więcej komponentów do zarządzania
- Większe zużycie zasobów

❌ **Opóźnienie**
- Użytkownik nie widzi wyników natychmiast
- Wyniki mogą być nieaktualne (stale cache)
- Trzeba zarządzać TTL cache

❌ **Konfiguracja**
- Trzeba skonfigurować queue
- Worker processes
- Monitoring jobów

**Przykład implementacji:**
```javascript
// Job processor
const Queue = require('bull');
const deviceQueue = new Queue('device-check', {
  redis: { host: 'localhost', port: 6379 }
});

deviceQueue.process(async (job) => {
  const { deviceId } = job.data;
  const result = await mikrotikCheck(deviceId);
  
  // Cache result
  await redis.setex(`device:${deviceId}:status`, 300, JSON.stringify(result));
  
  return result;
});

// Endpoint
async function checkStatus(ctx) {
  const cached = await redis.get(`device:${ctx.params.id}:status`);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Add to queue
  const job = await deviceQueue.add({ deviceId: ctx.params.id });
  return { queued: true, jobId: job.id };
}
```

---

### 3.4 Alternatywa 4: MikroTik Netwatch + Webhook

**Opis:**
Użycie wbudowanego Netwatch w RouterOS do monitorowania i webhook do powiadamiania.

**Plusy:**

✅ **Mniejsze obciążenie serwera**
- Monitoring dzieje się na routerze
- Serwer tylko odbiera powiadomienia
- Netwatch jest zoptymalizowany

✅ **Proaktywne powiadomienia**
- Router powiadamia gdy urządzenie zmienia status
- Nie trzeba pollować
- Szybsza detekcja zmian

✅ **Użycie zasobów routera**
- Router ma dedykowany proces do monitorowania
- Nie obciąża API

**Minusy:**

❌ **Konfiguracja na routerze**
- Trzeba skonfigurować Netwatch dla każdego urządzenia
- Trzeba skonfigurować webhook endpoint
- Wymaga dostępu do routera

❌ **Ograniczona funkcjonalność**
- Netwatch głównie do ping
- Brak szczegółowych informacji (DHCP, bridge)
- Trudniejsze do debugowania

❌ **Zależność od routera**
- Jeśli router nie może wysłać webhook, nie ma powiadomienia
- Wymaga stabilnego połączenia router-serwer

**Przykład konfiguracji:**
```bash
# RouterOS
/ip firewall address-list add address=192.168.1.100 list=monitored-devices
/tool netwatch add host=192.168.1.100 interval=30s timeout=5s up-script=":put \"Device up\"" down-script=":put \"Device down\""
```

---

### 3.5 Alternatywa 5: RouterOS API z Connection Pooling

**Opis:**
Ulepszenie obecnego rozwiązania przez dodanie connection pooling.

**Plusy:**

✅ **Zachowanie obecnej funkcjonalności**
- Wszystkie obecne funkcje działają
- Minimalne zmiany w kodzie

✅ **Lepsza wydajność**
- Reużycie połączeń
- Mniejsze overhead
- Szybsze odpowiedzi

✅ **Kontrola zasobów**
- Limit na liczbę połączeń
- Zarządzanie timeoutami
- Graceful degradation

**Minusy:**

❌ **Biblioteka routeros-api**
- Obecna biblioteka może nie wspierać pooling natively
- Może wymagać custom implementation
- Trzeba zarządzać żywotnością połączeń

❌ **State management**
- Połączenia mogą się timeoutować
- Trzeba obsługiwać reconnection
- Większa złożoność kodu

**Przykład implementacji:**
```javascript
class MikroTikConnectionPool {
  constructor(options) {
    this.pool = new Map();
    this.maxConnections = options.maxConnections || 10;
    this.timeout = options.timeout || 60000;
  }
  
  async getConnection(device) {
    const key = `${device.ipAddress}:${device.apiPort}`;
    
    if (this.pool.has(key)) {
      const conn = this.pool.get(key);
      if (conn.isAlive()) {
        return conn;
      }
      this.pool.delete(key);
    }
    
    if (this.pool.size >= this.maxConnections) {
      // Remove oldest connection
      const firstKey = this.pool.keys().next().value;
      this.pool.delete(firstKey);
    }
    
    const conn = new RosApi(getConnParams(device));
    await conn.connect();
    this.pool.set(key, conn);
    
    // Auto-close after timeout
    setTimeout(() => {
      conn.close();
      this.pool.delete(key);
    }, this.timeout);
    
    return conn;
  }
}
```

---

## 4. Porównanie Rozwiązań

| Kryterium | Obecne (RouterOS API) | SNMP | WebSocket | Background Jobs | Netwatch | Connection Pooling |
|-----------|----------------------|------|-----------|-----------------|----------|-------------------|
| **Funkcjonalność** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Wydajność** | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Skalowalność** | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Niezawodność** | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Prostota** | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Koszt wdrożenia** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Szczegółowość danych** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 5. Rekomendacje

### 5.1 Krótkoterminowe (Quick Wins)

1. **Dodanie connection pooling** ⚡
   - Największy wpływ na wydajność
   - Minimalne zmiany w kodzie
   - Łatwe do wdrożenia

2. **Parallel execution** ⚡
   - DHCP Lease, Bridge Host, ARP Ping równolegle
   - Zmniejszenie czasu odpowiedzi
   - Prosta zmiana (Promise.all)

3. **Cache wyników** ⚡
   - Redis lub in-memory cache
   - TTL 30-60 sekund
   - Redukcja zapytań do routera

4. **Rate limiting** ⚡
   - Ochrona przed nadużyciami
   - Express rate limit middleware
   - Proste wdrożenie

### 5.2 Średnioterminowe (3-6 miesięcy)

1. **Background jobs** 📅
   - Scheduled checks
   - Job queue (Bull)
   - Cache + queue

2. **Retry logic** 📅
   - Exponential backoff
   - Circuit breaker pattern
   - Większa niezawodność

3. **Monitoring i logging** 📅
   - Metryki (Prometheus)
   - Strukturalne logi
   - Alerting

### 5.3 Długoterminowe (6+ miesięcy)

1. **SNMP jako uzupełnienie** 🎯
   - Dla podstawowego monitorowania
   - RouterOS API dla szczegółowych operacji
   - Hybrydowe podejście

2. **WebSocket dla real-time** 🎯
   - Dla wybranych funkcji
   - Dashboard real-time
   - Push notifications

3. **Mikroserwisy** 🎯
   - Oddzielny serwis do monitorowania
   - Lepsza skalowalność
   - Niezależne deployment

---

## 6. Wnioski

### 6.1 Obecne rozwiązanie

✅ **Dobrze zaprojektowane dla małej/średniej skali**
- Czytelna architektura
- Wystarczająca funkcjonalność
- Łatwe w utrzymaniu

❌ **Potrzebuje optymalizacji**
- Connection pooling
- Parallel execution
- Cache

### 6.2 Najlepsze podejście

**Rekomendacja: Hybrydowe rozwiązanie**

1. **Krótkoterminowo:** Ulepsz obecne rozwiązanie
   - Connection pooling
   - Parallel execution
   - Cache

2. **Średnioterminowo:** Dodaj background jobs
   - Scheduled checks
   - Job queue
   - Lepsza skalowalność

3. **Długoterminowo:** Rozważ SNMP + RouterOS API
   - SNMP dla podstawowego monitorowania
   - RouterOS API dla szczegółowych operacji
   - Najlepsze z obu światów

### 6.3 Priorytety

1. **Wydajność** - Connection pooling + parallel execution
2. **Niezawodność** - Retry logic + circuit breaker
3. **Skalowalność** - Background jobs + cache
4. **Monitoring** - Metryki + logi
5. **Bezpieczeństwo** - Szyfrowanie haseł + rate limiting

---

## 7. Implementacja Rekomendacji - Przykłady Kodu

### 7.1 Connection Pooling

```javascript
// strapi-crm-cp/src/api/mikrotik-device/services/connection-pool.js
'use strict';

const RosApi = require('routeros-api');

class MikroTikConnectionPool {
  constructor(options = {}) {
    this.pool = new Map();
    this.maxConnections = options.maxConnections || 10;
    this.idleTimeout = options.idleTimeout || 60000; // 1 minuta
    this.connectionTimeout = options.connectionTimeout || 8000;
  }

  _getKey(device) {
    return `${device.ipAddress}:${device.apiPort || 8728}`;
  }

  async getConnection(device) {
    const key = this._getKey(device);
    
    // Sprawdź czy istnieje połączenie w poolu
    if (this.pool.has(key)) {
      const connData = this.pool.get(key);
      if (connData.connection && connData.lastUsed > Date.now() - this.idleTimeout) {
        connData.lastUsed = Date.now();
        return connData.connection;
      }
      // Połączenie wygasło, usuń
      try {
        await connData.connection.close();
      } catch (e) {}
      this.pool.delete(key);
    }

    // Sprawdź limit połączeń
    if (this.pool.size >= this.maxConnections) {
      // Usuń najstarsze połączenie
      const oldestKey = Array.from(this.pool.entries())
        .sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0][0];
      const oldestConn = this.pool.get(oldestKey);
      try {
        await oldestConn.connection.close();
      } catch (e) {}
      this.pool.delete(oldestKey);
    }

    // Utwórz nowe połączenie
    const params = {
      host: device.ipAddress,
      user: device.username,
      password: device.password,
      port: device.apiPort || 8728,
      timeout: this.connectionTimeout,
    };

    const conn = new RosApi(params);
    await conn.connect();
    
    this.pool.set(key, {
      connection: conn,
      lastUsed: Date.now(),
    });

    return conn;
  }

  async closeConnection(device) {
    const key = this._getKey(device);
    if (this.pool.has(key)) {
      const connData = this.pool.get(key);
      try {
        await connData.connection.close();
      } catch (e) {}
      this.pool.delete(key);
    }
  }

  async closeAll() {
    const promises = Array.from(this.pool.values()).map(connData => 
      connData.connection.close().catch(() => {})
    );
    await Promise.all(promises);
    this.pool.clear();
  }
}

// Singleton instance
const pool = new MikroTikConnectionPool({
  maxConnections: 10,
  idleTimeout: 60000,
});

module.exports = pool;
```

### 7.2 Parallel Execution

```javascript
// strapi-crm-cp/src/api/device/controllers/device.js - mikrotikCheck
async mikrotikCheck(ctx) {
  const { id } = ctx.params;
  
  const device = await strapi.entityService.findOne('api::device.device', id, {
    populate: ['mikrotikDevice']
  });

  if (!device || !device.mikrotikDevice) {
    return ctx.badRequest('Urządzenie nie jest powiązane z routerem MikroTik');
  }

  const macAddress = device.macAddress;
  const ipAddress = device.ipAddress;

  if (!macAddress && !ipAddress) {
    return ctx.badRequest('Urządzenie musi mieć przypisany adres MAC lub IP');
  }

  const results = {
    timestamp: new Date().toISOString(),
    macAddress,
    ipAddress,
    dhcpLease: null,
    bridgeHost: null,
    arpPing: null
  };

  try {
    // Wykonaj wszystkie sprawdzenia równolegle
    const [dhcpResult, bridgeResult] = await Promise.allSettled([
      macAddress ? mikrotikServices.listDHCPLeases(device.mikrotikDevice)
        .then(leases => leases.find(l => {
          const leaseMac = l['mac-address'] || l['active-mac-address'] || l.macAddress;
          return leaseMac && leaseMac.toLowerCase() === macAddress.toLowerCase();
        }) || { status: 'not found' })
        .catch(err => ({ status: 'error', error: err.message })) : Promise.resolve(null),
      
      macAddress ? mikrotikServices.listBridgeHosts(device.mikrotikDevice)
        .then(hosts => hosts.find(h => {
          const hostMac = h['mac-address'] || h.macAddress;
          return hostMac && hostMac.toLowerCase() === macAddress.toLowerCase();
        }) || { status: 'not found' })
        .catch(err => ({ status: 'error', error: err.message })) : Promise.resolve(null)
    ]);

    results.dhcpLease = dhcpResult.status === 'fulfilled' ? dhcpResult.value : { status: 'error', error: 'Failed' };
    results.bridgeHost = bridgeResult.status === 'fulfilled' ? bridgeResult.value : { status: 'error', error: 'Failed' };

    // ARP Ping wymaga interfejsu z bridge/dhcp
    const iface = (results.bridgeHost?.interface) || (results.dhcpLease?.server) || 'bridge';
    
    if (macAddress || ipAddress) {
      try {
        const pingResult = await mikrotikServices.arpPing(device.mikrotikDevice, macAddress || ipAddress, {
          interface: iface,
          count: 3
        });
        results.arpPing = pingResult;
      } catch (err) {
        results.arpPing = { status: 'error', error: err.message };
      }
    }

    return { data: results };
  } catch (error) {
    return ctx.internalServerError(`Błąd podczas sprawdzania MikroTik: ${error.message}`);
  }
}
```

### 7.3 Cache z Redis

```javascript
// strapi-crm-cp/src/api/mikrotik-device/services/cache-service.js
'use strict';

const Redis = require('ioredis');

class CacheService {
  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      }
    });
    
    this.defaultTTL = 60; // 60 sekund
  }

  async get(key) {
    try {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set(key, value, ttl = this.defaultTTL) {
    try {
      await this.redis.setex(key, ttl, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  async delete(key) {
    try {
      await this.redis.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  getDeviceStatusKey(deviceId) {
    return `device:${deviceId}:status`;
  }

  getMikrotikCheckKey(deviceId) {
    return `device:${deviceId}:mikrotik-check`;
  }
}

module.exports = new CacheService();
```

---

## 8. Metryki i Monitoring

### 8.1 Kluczowe Metryki

- **Czas odpowiedzi** - średni czas wykonania mikrotikCheck
- **Sukces/Porażka** - procent udanych sprawdzeń
- **Liczba połączeń** - aktywne połączenia do routerów
- **Cache hit rate** - procent zapytań obsłużonych z cache
- **Queue depth** - liczba zadań w kolejce (jeśli używasz jobs)

### 8.2 Przykład implementacji metryk

```javascript
// strapi-crm-cp/src/api/mikrotik-device/services/metrics.js
'use strict';

class MetricsService {
  constructor() {
    this.metrics = {
      mikrotikCheck: {
        total: 0,
        success: 0,
        failed: 0,
        avgDuration: 0,
        durations: []
      }
    };
  }

  recordMikrotikCheck(success, duration) {
    const metric = this.metrics.mikrotikCheck;
    metric.total++;
    if (success) {
      metric.success++;
    } else {
      metric.failed++;
    }
    
    metric.durations.push(duration);
    if (metric.durations.length > 100) {
      metric.durations.shift();
    }
    
    metric.avgDuration = metric.durations.reduce((a, b) => a + b, 0) / metric.durations.length;
  }

  getMetrics() {
    return {
      ...this.metrics,
      mikrotikCheck: {
        ...this.metrics.mikrotikCheck,
        successRate: this.metrics.mikrotikCheck.total > 0 
          ? (this.metrics.mikrotikCheck.success / this.metrics.mikrotikCheck.total * 100).toFixed(2) + '%'
          : '0%'
      }
    };
  }
}

module.exports = new MetricsService();
```

---

## Podsumowanie

Obecne rozwiązanie jest solidne i dobrze zaprojektowane, ale może skorzystać z optymalizacji wydajnościowych. Rekomendowane jest stopniowe wprowadzanie ulepszeń, zaczynając od connection pooling i parallel execution, które dają największy wpływ przy minimalnych zmianach.






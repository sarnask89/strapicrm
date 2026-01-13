# Funkcjonalności Monitoringu Hostów
## Host Monitoring Features

**Data:** 2025-01-23  
**Status:** ✅ ZAIMPLEMENTOWANE

---

## 1. Monitoring w Stałym Interwale

### Automatyczne zbieranie danych:
- **Interwał**: 15 minut
- **Uruchamianie**: Automatyczne przy starcie Strapi (po 30 sekundach)
- **Zakres**: Wszystkie węzły dostępowe (network nodes) z przypisanymi urządzeniami

### Implementacja:
- Dodano cron job do `src/config/cron.js`
- Harmonogram: `'*/15 * * * *'` (co 15 minut)
- Loguje informacje o statusie monitoringu

---

## 2. Funkcje Service

### `host-table-service.js`:

#### `collectFromAccessNodes()`
- Zbiera dane ze wszystkich węzłów dostępowych
- Automatycznie wykrywa powiązane urządzenia (MikroTik/DASAN)
- Zwraca wyniki dla każdego węzła

#### `getHostCountsByNode()`
- Liczy unikalne hosty na każdym węźle
- Używa danych z ostatnich 24 godzin
- Grupuje po MAC address lub IP address
- Zwraca:
  - ID węzła
  - Nazwa węzła
  - Liczba hostów
  - Data ostatniego zbierania

### `host-monitoring-service.js`:

#### `runMonitoring()`
- Główna funkcja do uruchomienia cyklu monitoringu
- Używa `collectFromAccessNodes()`
- Loguje wyniki

#### `getCurrentHostCounts()`
- Pobiera aktualne liczby hostów
- Używa `getHostCountsByNode()`

---

## 3. Endpointy API

### `GET /api/host-table-entries/host-counts-by-node`
- Pobiera aktualne liczby hostów na węzłach
- **Response**: Array z obiektami:
  ```json
  {
    "nodeId": 1,
    "nodeName": "Node Warszawa",
    "deviceId": 5,
    "deviceType": "mikrotik",
    "hostCount": 42,
    "lastCollected": "2025-01-23T12:00:00.000Z"
  }
  ```

### `POST /api/host-table-entries/run-monitoring`
- Ręczne uruchomienie monitoringu
- **Response**: Wyniki zbierania dla wszystkich węzłów

---

## 4. Konfiguracja

### Interwał monitoringu:
Cron expression w `src/config/cron.js`:
- Domyślnie: `'*/15 * * * *'` (co 15 minut)
- Można zmienić na dowolny format cron

### Uruchomienie:
- Automatyczne uruchomienie przez Strapi cron system
- Pierwsze uruchomienie: w ciągu 15 minut od startu Strapi

---

## 5. Logi

Monitoring loguje:
- Start cyklu monitoringu
- Liczbę przetworzonych węzłów i urządzeń
- Błędy (jeśli występują)

Przykładowe logi:
```
[Host Monitoring] Starting scheduled collection from access nodes...
[Host Monitoring] Completed. Processed 5 nodes, 12 devices.
```

---

## 6. Następne Kroki (Opcjonalne)

### Możliwe rozszerzenia:
1. **Historia zmian**: Zapis metryk w czasie (trendy)
2. **Alerty**: Powiadomienia gdy liczba hostów znacznie się zmienia
3. **Dashboard**: Wizualizacja liczby hostów na węzłach
4. **Filtrowanie**: Możliwość filtrowania po typie węzła/urządzenia
5. **Konfiguracja interwału**: Możliwość zmiany interwału przez API

---

**Status:** ✅ GOTOWE DO UŻYCIA


# Test funkcji /ip/dhcp-server/lease/print dla urządzeń x86

## Opis funkcjonalności

Funkcja `/ip/dhcp-server/lease/print` pozwala na pobranie listy dzierżaw DHCP z urządzenia MikroTik RouterOS. Funkcja została zoptymalizowana do pracy z urządzeniami x86 i używa serwisu `dhcp-leases-service` dla lepszego przetwarzania danych.

## Endpoint API

```
GET /api/mikrotik-devices/:id/dhcp-lease-print
```

### Parametry URL

- `id` (wymagane) - ID urządzenia MikroTik w Strapi

### Parametry zapytania (query)

- `status` (opcjonalne) - Filtr statusu dzierżawy: `bound`, `expired`, `disabled`
- `server` (opcjonalne) - Nazwa serwera DHCP do filtrowania

### Przykłady użycia

```bash
# Pobierz wszystkie dzierżawy DHCP
GET /api/mikrotik-devices/1/dhcp-lease-print

# Pobierz tylko aktywne dzierżawy (bound)
GET /api/mikrotik-devices/1/dhcp-lease-print?status=bound

# Pobierz dzierżawy z konkretnego serwera DHCP
GET /api/mikrotik-devices/1/dhcp-lease-print?server=dhcp1

# Kombinacja filtrów
GET /api/mikrotik-devices/1/dhcp-lease-print?status=bound&server=dhcp1
```

## Odpowiedź API

### Sukces (200 OK)

```json
{
  "data": {
    "success": true,
    "device": {
      "id": 1,
      "deviceName": "Router Main",
      "ipAddress": "192.168.1.1",
      "platform": "x86"
    },
    "command": "/ip/dhcp-server/lease/print",
    "filters": {
      "status": "all",
      "server": "all"
    },
    "statistics": {
      "total": 50,
      "bound": 35,
      "expired": 10,
      "disabled": 5,
      "blocked": 0,
      "active": 35
    },
    "leases": [
      {
        "address": "192.168.1.100",
        "macAddress": "00:11:22:33:44:55",
        "clientId": "1:00:11:22:33:44:55",
        "hostName": "client-pc",
        "server": "dhcp1",
        "status": "bound",
        "expiresAfter": "1d2h30m",
        "lastSeen": "5m",
        "activeAddress": "192.168.1.100",
        "activeMacAddress": "00:11:22:33:44:55",
        "activeClientId": "1:00:11:22:33:44:55",
        "activeServer": "dhcp1",
        "activeHostName": "client-pc",
        "blocked": false,
        "disabled": false,
        "comment": "Client PC",
        "isExpired": false,
        "timeUntilExpiration": 95400
      }
    ],
    "timestamp": "2024-12-20T10:30:00.000Z"
  }
}
```

### Błąd (400 Bad Request)

```json
{
  "success": false,
  "error": "Funkcja dostępna tylko dla urządzeń x86. Urządzenie ma platformę: arm",
  "device": {
    "id": 1,
    "deviceName": "Router ARM",
    "ipAddress": "192.168.1.1",
    "platform": "arm"
  },
  "command": "/ip/dhcp-server/lease/print",
  "timestamp": "2024-12-20T10:30:00.000Z"
}
```

## Testowanie

### Przygotowanie

1. Upewnij się, że Strapi jest uruchomiony:
   ```bash
   cd strapi-isp-cms
   npm run develop
   ```

2. Sprawdź, czy masz urządzenie MikroTik x86 w bazie danych Strapi

3. (Opcjonalnie) Ustaw token API:
   ```bash
   export STRAPI_API_TOKEN="your-api-token"
   ```

### Uruchomienie testu

```bash
cd strapi-isp-cms/scripts
node test-dhcp-lease-print.js <device_id>
```

### Przykłady testów

```bash
# Test podstawowy - wszystkie dzierżawy
node test-dhcp-lease-print.js 1

# Test z filtrem statusu
node test-dhcp-lease-print.js 1 bound

# Test z filtrem serwera
node test-dhcp-lease-print.js 1 bound dhcp1

# Test z niestandardowym URL
STRAPI_URL=http://192.168.1.100:1337 node test-dhcp-lease-print.js 1
```

## Funkcje

### Przetwarzanie danych

Funkcja używa serwisu `dhcp-leases-service`, który:

- ✅ Automatycznie parsuje dane z RouterOS API
- ✅ Konwertuje nazwy pól z formatu RouterOS (z myślnikami) na format camelCase
- ✅ Oblicza statystyki dzierżaw
- ✅ Określa, czy dzierżawa jest wygasła
- ✅ Parsuje czas wygaśnięcia na sekundy

### Filtrowanie

- **Status**: Filtruje dzierżawy według statusu (bound, expired, disabled)
- **Server**: Filtruje dzierżawy według nazwy serwera DHCP

### Walidacja platformy

Funkcja sprawdza, czy urządzenie ma platformę x86. Jeśli urządzenie ma zdefiniowane pole `platform` i nie jest to `x86`, zwraca błąd.

## Integracja z serwisem

Funkcja używa serwisu `mikrotik-services`, który opakowuje bezpośrednie wywołania do serwisu `dhcp-leases-service`. To zapewnia:

- ✅ Spójność z innymi funkcjami MikroTik
- ✅ Lepsze przetwarzanie błędów
- ✅ Jednolity format odpowiedzi

## Uwagi

1. **Platforma x86**: Funkcja jest zoptymalizowana dla urządzeń x86, ale działa również z innymi platformami (jeśli pole `platform` nie jest zdefiniowane)

2. **Timeout**: Domyślny timeout połączenia to 30 sekund

3. **Autoryzacja**: Endpoint wymaga autoryzacji (token API lub sesja użytkownika)

4. **Wydajność**: Dla urządzeń z dużą liczbą dzierżaw (>1000), rozważ użycie filtrów

## Rozwiązywanie problemów

### Błąd: "Urządzenie nie znalezione"
- Sprawdź, czy urządzenie o podanym ID istnieje w Strapi
- Sprawdź, czy używasz poprawnego ID

### Błąd: "Funkcja dostępna tylko dla urządzeń x86"
- Sprawdź pole `platform` urządzenia w Strapi
- Jeśli urządzenie nie jest x86, ale powinno działać, usuń lub zmień pole `platform`

### Błąd: "Connection timeout"
- Sprawdź, czy urządzenie MikroTik jest dostępne w sieci
- Sprawdź, czy port API (domyślnie 8728) jest otwarty
- Sprawdź, czy dane logowania są poprawne

### Błąd: "Authentication failed"
- Sprawdź, czy token API jest poprawny
- Sprawdź, czy użytkownik ma uprawnienia do odczytu urządzeń MikroTik


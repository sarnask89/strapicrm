# Instrukcje Importu Eksportu Strapi ISP CMS

## Przegląd

Ten katalog zawiera kompletny eksport Strapi 5.33.0 z wszystkimi typami treści dla systemu zarządzania ISP.

## Zawartość Eksportu

### Typy Treści Zawarte:

1. **Customer** (Klient) - `api::customer.customer`
2. **Subscription** (Subskrypcja) - `api::subscription.subscription`
3. **Device** (Urządzenie) - `api::device.device`
4. **DASAN Device** (Urządzenie DASAN) - `api::dasan-device.dasan-device`
5. **Remote Command** (Polecenie Zdalne) - `api::remote-command.remote-command`
6. **Invoice** (Faktura) - `api::invoice.invoice`
7. **Support Ticket** (Zgłoszenie Wsparcia) - `api::support-ticket.support-ticket`

### Struktura Plików:

```
strapi-export/
├── metadata.json                    # Metadane eksportu
├── configuration/
│   └── configuration_00001.jsonl    # Konfiguracja typów treści
├── schemas/
│   └── schemas_00001.jsonl          # Definicje schematów
├── entities/
│   └── entities_00001.jsonl         # Puste (brak przykładowych danych)
└── links/
    └── links_00001.jsonl            # Puste (brak relacji)
```

## Instrukcje Importu

### Metoda 1: Import przez Panel Administracyjny (Zalecane)

1. **Uruchom Strapi**:
   ```bash
   cd strapi-isp-cms
   npm run develop
   ```

2. **Otwórz Panel Administracyjny**:
   - Przejdź do http://localhost:1337/admin
   - Zaloguj się jako administrator

3. **Import Eksportu**:
   - Przejdź do **Settings → Import & Export → Import Data**
   - Kliknij **"Import"** lub **"Select a file"**
   - Wybierz katalog `strapi-export` (lub skompresuj go do .tar/.zip)
   - Kliknij **"Import"**

4. **Weryfikacja**:
   - Przejdź do **Content-Type Builder**
   - Sprawdź, czy wszystkie 7 typów treści są widoczne
   - Sprawdź, czy wszystkie pola i relacje są poprawnie skonfigurowane

### Metoda 2: Import przez CLI

```bash
# W katalogu projektu Strapi
npx strapi import -f strapi-export
```

### Metoda 3: Ręczne Skopiowanie (Zaawansowane)

Jeśli import nie działa, możesz ręcznie skopiować schematy:

1. Przejdź do **Content-Type Builder**
2. Utwórz każdy typ treści zgodnie z `CONTENT_TYPES_SETUP.md`
3. Skonfiguruj relacje ręcznie

## Weryfikacja Po Imporcie

### 1. Sprawdź Typy Treści

Przejdź do **Content-Type Builder** i zweryfikuj:

- ✅ Customer
- ✅ Subscription
- ✅ Device
- ✅ DASAN Device
- ✅ Remote Command
- ✅ Invoice
- ✅ Support Ticket

### 2. Sprawdź Relacje

Dla każdego typu treści sprawdź relacje:

**Customer**:
- ✅ subscriptions (One-to-Many)
- ✅ devices (One-to-Many)
- ✅ invoices (One-to-Many)
- ✅ supportTickets (One-to-Many)

**Subscription**:
- ✅ customer (Many-to-One)
- ✅ devices (One-to-Many)
- ✅ invoices (One-to-Many)

**Device**:
- ✅ subscription (Many-to-One)
- ✅ customer (Many-to-One)
- ✅ dasanDevice (Many-to-One)

**DASAN Device**:
- ✅ commands (One-to-Many)
- ✅ devices (One-to-Many)

**Remote Command**:
- ✅ device (Many-to-One)

**Invoice**:
- ✅ customer (Many-to-One)
- ✅ subscription (Many-to-One)

**Support Ticket**:
- ✅ customer (Many-to-One)
- ✅ assignedTo (Many-to-One → Admin User)

### 3. Sprawdź Pola

Dla każdego typu treści sprawdź, czy wszystkie pola są obecne i poprawnie skonfigurowane.

### 4. Test API

Przetestuj endpointy API:

```bash
# Lista typów treści
curl http://localhost:1337/api/customers
curl http://localhost:1337/api/subscriptions
curl http://localhost:1337/api/devices
curl http://localhost:1337/api/dasan-devices
curl http://localhost:1337/api/remote-commands
curl http://localhost:1337/api/invoices
curl http://localhost:1337/api/support-tickets
```

## Rozwiązywanie Problemów

### Problem: Import nie działa

**Rozwiązanie**:
1. Sprawdź wersję Strapi (musi być 5.33.0)
2. Sprawdź, czy wszystkie pliki są obecne
3. Spróbuj importować przez CLI
4. Sprawdź logi w konsoli

### Problem: Brakujące typy treści

**Rozwiązanie**:
1. Sprawdź plik `configuration/configuration_00001.jsonl`
2. Sprawdź, czy wszystkie schematy są w `schemas/schemas_00001.jsonl`
3. Spróbuj ręcznie utworzyć typy treści zgodnie z `CONTENT_TYPES_SETUP.md`

### Problem: Brakujące relacje

**Rozwiązanie**:
1. Sprawdź konfigurację w `configuration/configuration_00001.jsonl`
2. Ręcznie skonfiguruj relacje w Content-Type Builder

### Problem: Błędy walidacji

**Rozwiązanie**:
1. Sprawdź, czy wszystkie wymagane pola są obecne
2. Sprawdź formaty danych (enum, date, itp.)
3. Sprawdź logi w konsoli Strapi

## Następne Kroki Po Imporcie

1. **Konfiguracja Uprawnień**:
   - Przejdź do **Settings → Users & Permissions Plugin → Roles**
   - Skonfiguruj uprawnienia dla ról Public i Authenticated

2. **Integracja Mikroserwisów**:
   - Zobacz `STRAPI_MICROSERVICES_INTEGRATION.md`
   - Dodaj kontrolery i trasy

3. **Testowanie**:
   - Utwórz testowe dane
   - Przetestuj wszystkie endpointy API
   - Przetestuj relacje

4. **Produkcja**:
   - Zobacz `VM_DEPLOYMENT.md` dla wdrożenia produkcyjnego

## Uwagi

- Eksport zawiera tylko **schematy typów treści**, nie zawiera przykładowych danych
- Po imporcie musisz ręcznie utworzyć dane testowe
- Wszystkie relacje są zdefiniowane w konfiguracji
- Wersja Strapi musi być dokładnie **5.33.0**

## Wsparcie

W przypadku problemów:
1. Sprawdź dokumentację Strapi: https://docs.strapi.io
2. Zobacz `CONTENT_TYPES_SETUP.md` dla ręcznej konfiguracji
3. Sprawdź logi w konsoli Strapi

---

**Wersja Eksportu**: 1.0.0
**Wersja Strapi**: 5.33.0
**Data Utworzenia**: Grudzień 2024


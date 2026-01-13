# Dokumentacja Systemu Strapi CRM - Integracja TERYT i Zarządzanie Klientami

Niniejsza dokumentacja opisuje strukturę, powiązania i funkcjonalności systemu CRM, ze szczególnym uwzględnieniem integracji z rejestrem TERYT (Krajowy Rejestr Urzędowy Podziału Terytorialnego Kraju).

## 1. Architektura Systemu

System składa się z trzech głównych komponentów:
1.  **Backend (Strapi v5)**: Zarządza danymi, API i logiką biznesową.
2.  **Frontend (Next.js)**: Interfejs użytkownika do zarządzania klientami, urządzeniami i importem danych.
3.  **Skrypty Python**: Narzędzia do automatyzacji importu danych TERYT bezpośrednio z GUS.

### Powiązania technologiczne:
- **Baza danych**: SQLite (development/production).
- **API**: REST API (Strapi) oraz dedykowany endpoint dla skryptów Python.
- **Komunikacja**: Axios (frontend), Requests (Python).

---

## 2. Integracja TERYT

Integracja TERYT pozwala na standaryzację adresów w systemie poprzez wykorzystanie oficjalnych danych GUS.

### 2.1. Kolekcje TERYT (Strapi)
Dane są przechowywane w następujących typach zawartości:
- `location-state` (Województwa)
- `location-district` (Powiaty)
- `location-borough` (Gminy)
- `location-city` (Miejscowości - SIMC)
- `location-street` (Ulice - ULIC)

### 2.2. Skrypty Importu
- **`scripts/import-teryt.py`**: Główny skrypt CLI do importu danych.
    - **Funkcje**: Pobieranie plików ZIP z GUS, rozpakowywanie, parsowanie XML, wysyłanie danych do Strapi API.
    - **Argumenty**: `--type` (terc/simc/ulic), `--district` (filtrowanie po kodzie powiatu, np. 2609), `--names` (filtrowanie po nazwach miejscowości).
    - **Optymalizacja**: Skrypt posiada wbudowany pasek postępu i inteligentne mapowanie relacji (np. przypisywanie ulic do konkretnych miast).
- **`scripts/download-gus.py`**: Specjalistyczny skrypt do symulacji sesji przeglądarki i obsługi postbacków ASP.NET na stronie GUS, co umożliwia automatyczne pobieranie najnowszych baz danych.

### 2.3. Plugin TERYT Import (`teryt-import`)
Dedykowany plugin w panelu administracyjnym Strapi oraz strona we froncie (`/pl/teryt-import`).
- **Przycisk "Pobierz z GUS"**: Inicjuje pobieranie i import danych bezpośrednio z serwerów GUS.
- **Przycisk "Wgraj plik XML"**: Pozwala na ręczny import z plików dostarczonych przez użytkownika.
- **Przycisk "Uruchom skrypt Python"**: Wywołuje skrypt na serwerze VM z odpowiednimi parametrami.

---

## 3. Zarządzanie Klientami (Klienci)

Kolekcja `customer` została przebudowana, aby wspierać pełną integrację z TERYT.

### 3.1. Pola w tabeli `customers`:
- `documentId`: Unikalny identyfikator dokumentu Strapi 5.
- `customerId`: Publiczny ID klienta (np. CUST-001).
- `firstName` (Imię): Pole wymagane.
- `lastName` (Nazwisko): Pole wymagane.
- `status`: Enumeracja `["wlaczony", "wylaczony"]`, domyślnie `wlaczony`.
- `email`: Pole wymagane.
- `phone`: Numer telefonu.
- `registrationDate`: Data rejestracji.
- `building`: Numer budynku.
- `apartment`: Numer lokalu.
- `postalCode`: Kod pocztowy (opcjonalny).
- **Relacje TERYT**:
    - `location_state`: Powiązanie z województwem.
    - `location_district`: Powiązanie z powiatem.
    - `location_borough`: Powiązanie z gminą.
    - `location_city`: Powiązanie z miejscowością.
    - `location_street`: Powiązanie z ulicą.
- **Dane Historyczne**:
    - `importedAddress`: Stary adres przed migracją.
    - `importedCity`: Stare miasto przed migracją.

### 3.2. Formularz Klienta (`CustomerForm.tsx`)
Zamiast tradycyjnych pól tekstowych, formularz wykorzystuje komponenty `Autocomplete`:
1.  **Wybór Województwa**: Pobiera dane z `location-states`.
2.  **Wybór Powiatu**: Filtrowany przez wybrane województwo.
3.  **Wybór Gminy**: Filtrowany przez wybrany powiat.
4.  **Wybór Miejscowości**: Filtrowany przez wybraną gminę.
5.  **Wybór Ulicy**: Filtrowany przez wybraną miejscowość.

**Dodatkowe funkcje**:
- Przełącznik "Pokaż szczegóły TERYT": Wyświetla identyfikatory (documentId) powiązanych rekordów TERYT w trybie tylko do odczytu.

---

## 4. Urządzenia (Devices)

### 4.1. Pola w tabeli `devices`:
- `hostname`: Nazwa urządzenia.
- `macAddress`: Adres fizyczny.
- `ipAddress`: Adres IP.
- `status`: Enumeracja (online, offline, active, inactive, maintenance).
- `vendor`: Producent.
- `model`: Model urządzenia.
- `info`: Dodatkowe notatki.
- **Lokalizacja TERYT**: Takie same relacje jak w przypadku klientów.
- `importedLocation`: Historyczna lokalizacja.

### 4.2. Akcje Specjalne:
- **MikroTik Check**: Przycisk wyzwalający sprawdzenie statusu urządzenia na routerze MikroTik (dzierżawy DHCP, tablica bridge, ARP ping).

---

## 5. Węzły Sieciowe (Network Nodes)

Struktura analogiczna do urządzeń, z relacjami do TERYT dla precyzyjnego określenia lokalizacji infrastruktury w terenie.

---

## 6. Przewodnik po Przycisku i Akcjach (Frontend)

| Przyciski / Element | Akcja (Frontend) | Logika (Backend) | Pliki / Tabele |
| :--- | :--- | :--- | :--- |
| **+ Nowy klient** | Otwiera `/customers/new` | Inicjalizacja pustego obiektu | `CustomerForm.tsx`, `customers` |
| **Zapisz (Formularz)** | POST/PUT do Strapi API | Walidacja, zapis relacji TERYT | `api-client.ts`, `customers` |
| **Pobierz z GUS (TERYT)**| Wywołuje `importTerc/Simc/Ulic` | Pobieranie ZIP, parsowanie XML | `teryt-service.js`, `location-*` |
| **Uruchom skrypt Python**| POST `/teryt-import/run-python` | `child_process.exec(python ...)` | `import-teryt.py`, `teryt-controller.js` |
| **Edytuj (Lista)** | Otwiera `/edit` | Pobiera dane po `documentId` | `CustomerForm.tsx`, `devices` |
| **Filtrowanie Autocomplete**| Fetch przy zmianie inputu | Query z filtrem `$containsi` i nadrzędnym ID | `Autocomplete.tsx`, `location-*` |

---

## 7. Skrypty Konserwacyjne

- **`scripts/remove-clients-without-devices.py`**: Czyści bazę danych z rekordów klientów, którzy nie mają przypisanych żadnych aktywnych urządzeń.
- **Migracja SQL**:
    ```sql
    -- Przeniesienie starych adresów
    UPDATE customers SET imported_address = address, imported_city = city;
    -- Aktualizacja statusu
    UPDATE customers SET status = 'wlaczony' WHERE status IS NULL;
    ```

## 8. Rozwiązywanie Problemów

1.  **Błąd 400 (ValidationError)**: Sprawdź czy typ ulicy (np. "rondo") istnieje w schemacie `location-street`.
2.  **Strapi nie wstaje**: Sprawdź czy relacje w `schema.json` nie mają zapętlonych `inversedBy`.
3.  **Skrypt Python nie pobiera danych**: Upewnij się, że serwer GUS jest dostępny i skrypt `download-gus.py` poprawnie parsuje `__VIEWSTATE`.

---
*Dokumentacja przygotowana dla: Strapi CRM v5*










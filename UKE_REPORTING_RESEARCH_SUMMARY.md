# Podsumowanie Badań - Wymagane Dane do Sprawozdań UKE

## Data badania: 2025-01-XX

## 1. PUE (Platforma Usług Elektronicznych)

### Obowiązek prawny
- **Art. 20** ustawy z dnia 12 lipca 2024 r. - Prawo komunikacji elektronicznej (PKE)
- **Termin**: Do 31 marca za poprzedni rok kalendarzowy
- **Status API**: W trakcie wdrożenia (obecnie tylko formularze online przez https://pue.uke.gov.pl)

### Formularze wymagane

#### Formularze F00-F08 (standardowe)
Zgodnie z badaniami, formularze obejmują:

- **F00**: Informacje ogólne o przedsiębiorcy
- **F01**: Dane dotyczące infrastruktury telekomunikacyjnej
- **F02**: Informacje o świadczonych usługach telekomunikacyjnych
- **F03**: Dane finansowe związane z działalnością telekomunikacyjną
  - Przychody z działalności telekomunikacyjnej
  - Koszty działalności
  - Inwestycje
- **F04**: Informacje o ruchu telekomunikacyjnym
  - Statystyki ruchu
  - Wolumeny danych
- **F05**: Dane dotyczące abonentów i użytkowników usług
  - Liczba abonentów
  - Typy usług
  - Segmentacja (mieszkaniowi vs biznesowi)
- **F06**: Informacje o jakości świadczonych usług
  - Metryki jakości
  - SLA
- **F07**: Dane dotyczące inwestycji w infrastrukturę telekomunikacyjną
  - Wartość inwestycji
  - Zakres inwestycji
- **F08**: Inne informacje wymagane przez UKE

#### Formularz D01 (dla telefonii ruchomej)
- **d.01.1**: Wysokość pozostałych na koncie środków z doładowań, do których w poprzednim roku kalendarzowym wygasło uprawnienie konsumenta
- **Uwaga**: Dotyczy tylko przedsiębiorców świadczących usługi telefonii ruchomej

### Dane wymagane (szczegółowe - do uzupełnienia)
**Status**: Wymaga dalszych badań - szczegółowe pola nie są publicznie dostępne, wymagany dostęp do platformy PUE

**Źródła do zbadania**:
- Instrukcje w zakładce "POMOC" na platformie PUE
- Formularze dostępne po zalogowaniu na PUE (wymagany Profil Zaufany)

---

## 2. PIT (Punkt Informacyjny ds. Telekomunikacji)

### Obowiązek prawny
- **Art. 29 ust. 2a oraz 29c** ustawy o wspieraniu rozwoju usług i sieci telekomunikacyjnych (Megaustawa)
- **Terminy**:
  - Do 15 września - stan na dzień 30 czerwca
  - Do 31 marca - stan na dzień 31 grudnia poprzedniego roku
  - Do 28 lutego - informacje o infrastrukturze technicznej i kanałach technologicznych (stan na 31 grudnia)
- **Status API**: Dostępne (OpenAPI) - wymagana rejestracja

### Dane wymagane

#### Inwentaryzacja infrastruktury
Zgodnie z dokumentacją i kolekcją `szkielet`:

**Lokalizacja**:
- ✅ TERC (kod gminy) - **wymagany**
- ✅ SIMC (kod miejscowości)
- ✅ ULIC (kod ulicy, jeśli dotyczy)
- ✅ PRG (numer porządkowy z Państwowego Rejestru Granic)
- ✅ Współrzędne geograficzne (WGS-84) - latitude, longitude
- ✅ Adres tekstowy
- ✅ Numer budynku, numer lokalu

**Urządzenie**:
- ✅ Nazwa urządzenia
- ✅ Identyfikator urządzenia (unikalny)
- ✅ Typ urządzenia (OLT, Router, Switch, Punkt Dostępowy, itp.)
- ✅ Producent, model
- ✅ Numer seryjny
- ✅ Adres IP (IPv4, IPv6)
- ✅ Technologia (GPON, FTTH, FTTB, Ethernet, Wireless, DSL, HFC, Mieszana)
- ✅ Status operacyjny (czynne, nieczynne, w_budowie, w_modernizacji, planowane, zdemontowane)

**Parametry techniczne**:
- ✅ Liczba portów (całkowita, wolne, zajęte)
- ✅ Pasmo maksymalne (Mbps)
- ✅ Pasmo obecnie wykorzystywane (Mbps)
- ✅ Typ budynku (budynek_mieszkalny, budynek_uslugowy, słup_telekomunikacyjny, maszt, szafa_telekomunikacyjna, itp.)
- ✅ Wysokość n.p.m. (w metrach)

**Własność**:
- ✅ Własność obiektu (wlasnosc_wlasna, dzierzawa, umowa_wspolpracy, inne)
- ✅ Właściciel obiektu

**Daty**:
- ✅ Data instalacji
- ✅ Data ostatniej aktualizacji
- ✅ Data ostatniego sprawdzenia

#### Kanały technologiczne
**Status**: Wymaga dalszych badań - szczegółowa struktura danych dla kanałów technologicznych

**Źródła**:
- Instrukcja wprowadzania danych PIT: https://pit.uke.gov.pl/media/1405/instrukcja-wprowadzania-danych-v-1-6.pdf
- Rozporządzenie MC 19.12.2022: https://pit.uke.gov.pl/media/1389/rozporz%C4%85dzenie_mc_19_12_2022.pdf
- Dokumentacja API PIT (dla zarejestrowanych podmiotów)

### Mapowanie na istniejące dane
✅ **Dostępne w kolekcji `szkielet`**:
- Wszystkie wymagane pola dla inwentaryzacji infrastruktury są już dostępne
- Integracja ze słownikami UKE (TERC, SIMC, ULIC) już zaimplementowana
- Endpointy eksportu UKE już istnieją (`/api/szkielets/:id/export-uke`)

---

## 3. SIDUSIS (System Informacyjny o Dostępie do Usług Stacjonarnego Internetu Szerokopasmowego)

### Obowiązek prawny
- Odrębny system (nie zwalnia z obowiązków PIT/PUE)
- **Terminy aktualizacji**:
  - Co tydzień - dla podmiotów obsługujących >50 000 punktów adresowych
  - Co miesiąc - dla pozostałych podmiotów
- **Status API**: Planowane (obecnie CSV/formularze online)

### Dane wymagane

**Zasięg usług**:
- Lokalizacje punktów adresowych, w których świadczone są usługi
- Technologia dostępowa
- Maksymalna oferowana przepustowość
- Kody TERC (województwo, powiat, gmina)

**Format danych**:
- Import plików CSV
- Formularze online w systemie

**Źródła**:
- Przewodnik SIDUSIS 2023: https://kike.pl/wp-content/uploads/2023/02/Przewodnik_obowiazki_sprawozdawcze_ISP_2023_v2.0.pdf
- Instrukcja: https://internet.gov.pl/media/public/docs/instrukcja.pdf
- Dokumentacja API (gdy dostępna): https://internet.gov.pl/media/public/docs/api.pdf

### Mapowanie na istniejące dane
**Dostępne**:
- ✅ Kolekcja `customer` - klienci z adresami
- ✅ Kolekcja `subscription` - usługi z parametrami przepustowości
- ✅ Kolekcja `device` - urządzenia klienckie
- ✅ Lokalizacje (location_state, location_district, location_borough, location_city, location_street)
- ⚠️ **Brakuje**: Mapowanie na kody TERC dla klientów (można dodać do kolekcji `customer`)

---

## 4. SIIS (System Informacyjny o Infrastrukturze Szerokopasmowej)

### Obowiązek prawny
- **Art. 29** Megaustawy
- **Terminy**:
  - Do 15 września - stan na 30 czerwca
  - Do 31 marca - stan na 31 grudnia poprzedniego roku
- **Status API**: Dostępne (REST API, Swagger)
- **Uwaga**: System działał do końca 2024 r., następnie został zastąpiony przez PIT

### Dane wymagane
**Status**: Wymaga weryfikacji - system został zastąpiony przez PIT

**Źródła**:
- API SIIS: https://siis-api.itl.waw.pl/doc/
- Instrukcja API: https://uke.gov.pl/download/gfx/uke/pl/defaultaktualnosci/36/250/1/popc_uke_warsztat_uwarunkowania_obszarow_iv_konkursu_popc_15_10_2019.pdf

---

## 5. Analiza Istniejących Danych w Systemie

### 5.1 Kolekcje dostępne w Strapi

#### ✅ Infrastruktura (`szkielet`)
**Status**: Pełna gotowość do sprawozdań PIT
- Wszystkie wymagane pola dla inwentaryzacji UKE
- Integracja ze słownikami TERC, SIMC, ULIC
- Endpointy eksportu UKE
- Walidacja adresów

#### ✅ Klienci (`customer`)
**Dostępne dane**:
- Dane osobowe (imię, nazwisko, email, telefon)
- Typ klienta (osoba fizyczna/firma)
- Identyfikatory (NIP, PESEL, REGON, KRS)
- Adresy (address, city, postalCode, building, apartment)
- Lokalizacje (location_state, location_district, location_borough, location_city, location_street)
- Status konta
- Saldo konta
- Data rejestracji
- Metody płatności

**Brakuje dla UKE**:
- ⚠️ Kody TERC, SIMC, ULIC (można dodać)
- ⚠️ Współrzędne geograficzne (lat, lon są dostępne, ale mogą wymagać weryfikacji)

#### ✅ Subskrypcje (`subscription`)
**Dostępne dane**:
- Nazwa planu
- Przepustowość (bandwidthDown, bandwidthUp)
- Cena
- Waluta
- Cykl rozliczeniowy (monthly, quarterly, yearly)
- Daty (startDate, endDate, renewalDate)
- Relacje: customer, devices, invoices

**Dostępne dla UKE**:
- ✅ Parametry usług (przepustowość)
- ✅ Typy planów

#### ✅ Faktury (`invoice`)
**Dostępne dane**:
- Numer faktury
- Typ (invoice, proforma, correction, debit_note)
- Kwoty (amount, taxAmount, totalAmount)
- Waluta
- Daty (issueDate, dueDate, paymentDate)
- Status (draft, issued, sent, paid, partial, overdue, cancelled)
- Metoda płatności
- Zniżki
- Saldo
- Pozycje faktury (items - JSON)
- Relacje: customer, subscription, payments

**Dostępne dla UKE**:
- ✅ Przychody z działalności telekomunikacyjnej (można agregować)
- ✅ Dane finansowe (F03)

#### ✅ Urządzenia klienckie (`device`)
**Dostępne dane**:
- Nazwa, hostname
- Typ urządzenia (PC, Router, Dekoder, GPON, ONU, Switch, AP)
- Adresy (macAddress, ipAddress, ipAddressPublic, ipv6Address)
- Lokalizacja
- Status (active, inactive, maintenance, online, offline)
- Daty (installationDate, lastSeen)
- Informacje o producencie (vendor, model, serialNumber, firmwareVersion)
- Relacje: customer, subscription, network, netDevice

**Dostępne dla UKE**:
- ✅ Informacje o urządzeniach końcowych
- ⚠️ Może wymagać agregacji dla sprawozdań

#### ⚠️ Ruch telekomunikacyjny
**Dostępne**:
- ✅ Kolekcja `traffic-stat` - statystyki ruchu
- ✅ Serwis `traffic` - analiza ruchu
- ✅ Serwis `bandwidth` - monitorowanie przepustowości
- ✅ Monitoring urządzeń (SNMP)

**Status**: Wymaga weryfikacji - jakie dokładnie dane są zbierane i jak często

#### ⚠️ Dane o jakości usług
**Dostępne**:
- ✅ Monitoring urządzeń
- ✅ Statusy urządzeń
- ⚠️ **Brakuje**: Szczegółowe metryki jakości (SLA, uptime, itp.)

### 5.2 Brakujące dane wymagane do sprawozdań

#### PUE (F00-F08)
- ⚠️ Szczegółowe pola formularzy (wymagany dostęp do PUE)
- ⚠️ Agregacje danych finansowych (można zaimplementować)
- ⚠️ Statystyki ruchu (częściowo dostępne)
- ⚠️ Metryki jakości usług (częściowo dostępne)
- ⚠️ Dane o inwestycjach (może wymagać nowej kolekcji)

#### PIT
- ✅ Wszystkie wymagane dane dostępne w kolekcji `szkielet`
- ⚠️ Kanały technologiczne - wymaga dalszych badań struktury

#### SIDUSIS
- ⚠️ Mapowanie adresów klientów na kody TERC
- ⚠️ Agregacja danych o zasięgu usług
- ⚠️ Format CSV zgodny z wymaganiami SIDUSIS

#### SIIS
- ⚠️ Wymaga weryfikacji (system zastąpiony przez PIT)

---

## 6. Mapowanie Danych: System → UKE

### 6.1 PUE - Formularze F00-F08

#### F00 - Informacje ogólne
**Źródła danych**:
- Dane przedsiębiorcy (do uzupełnienia z konfiguracji systemu)
- Rejestr PT (może wymagać ręcznego wprowadzenia)

#### F01 - Infrastruktura
**Źródła**: `szkielet`
- Agregacja urządzeń według typu
- Agregacja według technologii
- Agregacja według lokalizacji (TERC)

#### F02 - Usługi
**Źródła**: `subscription`
- Liczba aktywnych subskrypcji
- Typy planów
- Agregacja według typu klienta (mieszkaniowi vs biznesowi)

#### F03 - Dane finansowe
**Źródła**: `invoice`
- Agregacja przychodów (suma faktur za okres)
- Agregacja według typu usługi
- Agregacja według typu klienta

#### F04 - Ruch telekomunikacyjny
**Źródła**: `traffic-stat`, `bandwidth`, monitoring
- Statystyki ruchu (wymaga agregacji)
- Wolumeny danych

#### F05 - Abonenci
**Źródła**: `customer`, `subscription`
- Liczba aktywnych klientów
- Liczba subskrypcji
- Segmentacja (mieszkaniowi vs biznesowi)

#### F06 - Jakość usług
**Źródła**: monitoring, `device`
- Metryki jakości (wymaga implementacji)
- Uptime
- SLA

#### F07 - Inwestycje
**Źródła**: (może wymagać nowej kolekcji)
- Wartość inwestycji
- Zakres inwestycji

#### F08 - Inne
**Źródła**: (do określenia)

### 6.2 PIT - Inwentaryzacja

**Źródła**: `szkielet`
- ✅ Bezpośrednie mapowanie - wszystkie wymagane pola dostępne
- ✅ Eksport już zaimplementowany (`/api/szkielets/:id/export-uke`)

**Transformacje wymagane**:
- Formatowanie danych zgodnie z API PIT
- Walidacja przed eksportem
- Geokodowanie (jeśli brakuje współrzędnych)

### 6.3 SIDUSIS - Zasięg usług

**Źródła**: `customer`, `subscription`, `device`
- Agregacja punktów adresowych z aktywnymi usługami
- Mapowanie adresów na kody TERC
- Agregacja parametrów technicznych (przepustowość)

**Transformacje wymagane**:
- Mapowanie adresów tekstowych na TERC, SIMC, ULIC
- Formatowanie CSV zgodnie z wymaganiami SIDUSIS
- Agregacja danych o zasięgu

### 6.4 SIIS

**Status**: Wymaga weryfikacji (system zastąpiony przez PIT)

---

## 7. Następne Kroki

### Priorytet 1: PIT
- ✅ Infrastruktura gotowa
- ⚠️ Wymaga: Implementacja integracji z API PIT (gdy dostępne)
- ⚠️ Wymaga: Badanie struktury kanałów technologicznych

### Priorytet 2: PUE
- ⚠️ Wymaga: Dostęp do platformy PUE i szczegółowych formularzy
- ⚠️ Wymaga: Implementacja agregacji danych finansowych
- ⚠️ Wymaga: Implementacja agregacji statystyk ruchu
- ⚠️ Wymaga: Implementacja metryk jakości usług

### Priorytet 3: SIDUSIS
- ⚠️ Wymaga: Dodanie kodów TERC, SIMC, ULIC do kolekcji `customer`
- ⚠️ Wymaga: Implementacja generowania plików CSV
- ⚠️ Wymaga: Badanie formatu CSV SIDUSIS

### Priorytet 4: SIIS
- ⚠️ Wymaga: Weryfikacja czy system nadal obowiązuje (zastąpiony przez PIT?)

---

## 8. Rekomendacje

1. **Rozpocząć od PIT** - infrastruktura gotowa, API dostępne
2. **Uzupełnić dane klientów** - dodać kody TERC, SIMC, ULIC do kolekcji `customer`
3. **Zaimplementować agregacje** - dane finansowe, statystyki ruchu dla PUE
4. **Uzyskać dostęp do PUE** - szczegółowe formularze wymagają dostępu do platformy
5. **Stworzyć moduł sprawozdawczy** - centralny moduł zarządzający wszystkimi sprawozdaniami

---

**Data utworzenia**: 2025-01-XX  
**Ostatnia aktualizacja**: 2025-01-XX  
**Status**: Badanie w toku - wymaga dalszych badań szczegółowych formularzy PUE








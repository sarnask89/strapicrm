# 📋 Instrukcje - Request Utworzenia Content Type

## Format Requestu

Aby utworzyć nowy Content Type, podaj następujące informacje:

### 1. Nazwa Content Type
- Użyj liczby pojedynczej (np. "Product", nie "Products")
- Format: camelCase lub kebab-case

### 2. Opis (opcjonalnie)
- Krótki opis przeznaczenia Content Type

### 3. Lista Pól (Attributes)

Dla każdego pola podaj:
- **Nazwa pola**: camelCase
- **Typ pola**: string, text, email, integer, decimal, date, datetime, boolean, enumeration, json, media, relation
- **Opcje** (opcjonalnie):
  - `required` - pole wymagane
  - `unique` - pole unikalne
  - `default` - wartość domyślna
  - `min` / `max` - dla liczb
  - `enum` - lista wartości dla enumeration
  - `description` - opis pola
  - `private` - dla pól wrażliwych (np. hasła)

### 4. Relacje (jeśli potrzebne)

Dla każdej relacji podaj:
- **Nazwa pola**: camelCase
- **Typ relacji**: oneToMany, manyToOne, manyToMany, oneToOne
- **Target**: `api::[nazwa-content-type].[nazwa-content-type]`

## Format Tekstowy

```
Utwórz nowy Content Type o nazwie "[NAZWA]" z następującymi polami:

- [nazwaPola]: [typ] ([opcje])
- [nazwaPola]: [typ] ([opcje])

Relacje:
- [nazwaPola]: relation [typ] z api::[target].[target]
```

## Dostępne Typy Pól

- `string` - Krótki tekst (max 255 znaków)
- `text` - Długi tekst (bez limitu)
- `email` - Adres email
- `password` - Hasło (private)
- `integer` - Liczba całkowita
- `biginteger` - Duża liczba całkowita
- `float` - Liczba zmiennoprzecinkowa
- `decimal` - Liczba dziesiętna (precyzyjna)
- `date` - Data
- `time` - Czas
- `datetime` - Data i czas
- `timestamp` - Znacznik czasu
- `boolean` - Prawda/Fałsz
- `enumeration` - Lista wartości (wymaga `enum`)
- `json` - Dane JSON
- `media` - Plik/Obraz
- `uid` - Unikalny identyfikator
- `relation` - Relacja z innym Content Type

## Typy Relacji

- `oneToMany` - Jeden do Wiele (wymaga `mappedBy`)
- `manyToOne` - Wiele do Jeden (wymaga `inversedBy`)
- `manyToMany` - Wiele do Wiele (wymaga `inversedBy`)
- `oneToOne` - Jeden do Jeden (wymaga `inversedBy`)

## Dostępne Content Types do Relacji

Pełna lista znajduje się w: `RELACJE_CONTENT_TYPES_PROJEKTU.md`

Główne Content Types:
- `api::customer.customer`
- `api::device.device`
- `api::subscription.subscription`
- `api::tariff.tariff`
- `api::invoice.invoice`
- `api::payment.payment`
- `api::mikrotik-device.mikrotik-device`
- `api::dasan-device.dasan-device`
- `api::network.network`
- `api::net-device.net-device`
- `api::support-ticket.support-ticket`

## Checklist

Przed wysłaniem requestu sprawdź:
- [ ] Nazwa w liczbie pojedynczej
- [ ] Wszystkie pola mają określone typy
- [ ] Pola wymagane oznaczone jako `required`
- [ ] Pola unikalne oznaczone jako `unique`
- [ ] Enumeration ma listę wartości w `enum`
- [ ] Relacje mają określony typ
- [ ] Target w relacjach używa formatu: `api::[name].[name]`

## Co AI Wykona Automatycznie

Po otrzymaniu requestu AI:
1. Utworzy strukturę katalogów: `src/api/[name]/content-types/[name]/`
2. Utworzy `schema.json` z poprawną konfiguracją
3. Utworzy podstawowe pliki: `controller`, `routes`, `service`
4. Skonfiguruje relacje z obu stron (jeśli target istnieje)
5. Ustawi odpowiednie opcje (draftAndPublish, itp.)

## Ważne Uwagi

- **Nazewnictwo**: Używaj konsekwentnego nazewnictwa (camelCase dla pól)
- **Relacje**: Zawsze definiuj relacje z obu stron - AI automatycznie zaktualizuje target Content Type
- **Enumeration**: Zawsze podaj listę wartości w formacie: `enumeration ["value1", "value2", "value3"]`
- **Target w relacjach**: Używaj dokładnej nazwy z listy dostępnych Content Types


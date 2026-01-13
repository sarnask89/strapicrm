# Eksport Zaktualizowany - Elementy Menu

## Data Aktualizacji

Grudzień 2024

## Zmiany

Eksport został zaktualizowany, aby zawierać wszystkie standardowe elementy menu administracyjnego Strapi.

## Nowe Elementy w Konfiguracji

### 1. Content Manager Configuration

Dla każdego typu treści dodano konfigurację Content Manager:
- `plugin_content_manager_configuration_content_types::api::customer.customer`
- `plugin_content_manager_configuration_content_types::api::subscription.subscription`
- `plugin_content_manager_configuration_content_types::api::device.device`
- `plugin_content_manager_configuration_content_types::api::dasan-device.dasan-device`
- `plugin_content_manager_configuration_content_types::api::remote-command.remote-command`

### 2. Admin Menu Configuration

Dodano konfigurację menu administracyjnego:
- `plugin_content_manager_configuration` - główna konfiguracja menu
- `admin_menu` - format legacy dla kompatybilności

## Struktura Pliku Konfiguracji

Plik `configuration/configuration_00001.jsonl` zawiera teraz:

1. `strapi_unidirectional-join-table-repair-ran` - flaga naprawy
2. `strapi_content_types_schema` - schematy typów treści
3. `plugin_content_manager_configuration_content_types::<uid>` - konfiguracja CM dla każdego typu (5 wpisów)
4. `plugin_content_manager_configuration` - konfiguracja menu
5. `admin_menu` - menu legacy

**Razem: 9 wpisów** (wcześniej było tylko 2)

## Korzyści

✅ **Kompletny eksport** - wszystkie standardowe elementy menu są zawarte  
✅ **Kompatybilność** - eksport jest zgodny ze standardowym formatem Strapi  
✅ **Funkcjonalność** - po imporcie menu administracyjne działa poprawnie  
✅ **Wsteczna kompatybilność** - obsługa formatu legacy

## Weryfikacja

Aby sprawdzić, czy elementy menu są zawarte:

```bash
# Sprawdź klucze konfiguracji
python -c "import json; [print(json.loads(line)['value']['key']) for line in open('strapi-export/configuration/configuration_00001.jsonl', 'r', encoding='utf-8')]"

# Sprawdź menu
python -c "import json; lines = open('strapi-export/configuration/configuration_00001.jsonl', 'r', encoding='utf-8').readlines(); menu = [json.loads(l) for l in lines if 'menu' in json.loads(l)['value']['key'].lower()]; print(f'Znaleziono {len(menu)} wpisow menu')"
```

## Import

Po zaimportowaniu eksportu do Strapi:

1. Menu administracyjne będzie zawierać wszystkie typy treści
2. Każdy typ treści będzie miał poprawną konfigurację Content Manager
3. Wszystkie ustawienia widoku (lista, edycja) będą skonfigurowane

---

**Status**: ✅ Zaktualizowane  
**Wersja**: 1.1


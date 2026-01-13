# Plan Testowania Przycisków
## Systematyczne testowanie wszystkich przycisków i funkcji

**Data rozpoczęcia:** 2025-01-23  
**Status:** W TRAKCIE

---

## 1. Strona Klientów (/pl/customers)

### Do przetestowania:
- [ ] Przycisk "Nowy klient" (dodawanie nowego klienta)
- [ ] Linki "View" przy każdym kliencie
- [ ] Linki "Edit" przy każdym kliencie
- [ ] Paginacja (Previous/Next)
- [ ] Wyszukiwanie/filtrowanie (jeśli istnieje)

### Problemy znalezione:
- ❌ **MikroTik check na stronie klienta** - brak funkcji sprawdzania statusu urządzeń klienta przez MikroTik

---

## 2. Strona Szczegółów Klienta (/pl/customers/[id])

### Do przetestowania:
- [ ] Przycisk "Edytuj"
- [ ] Przycisk "Powrót"
- [ ] Wyświetlanie danych klienta
- [ ] Lista urządzeń klienta (jeśli istnieje)
- [ ] **Przycisk "Sprawdź status MikroTik" dla urządzeń klienta** (BRAKUJE!)

### Problemy znalezione:
- ❌ **Brak funkcji MikroTik check** - strona klienta nie pokazuje urządzeń ani nie ma możliwości sprawdzenia statusu

---

## 3. Strona Urządzeń (/pl/devices)

### Do przetestowania:
- [ ] Przycisk "Nowe urządzenie"
- [ ] Przycisk "Sprawdź" przy każdym urządzeniu
- [ ] Linki "View"
- [ ] Linki "Edit"
- [ ] Paginacja

### Problemy znalezione:
- [ ] Do sprawdzenia

---

## 4. Strona Szczegółów Urządzenia (/pl/devices/[id])

### Do przetestowania:
- [ ] Przycisk "Sprawdź status MikroTik"
- [ ] Przycisk "Edytuj"
- [ ] Przycisk "Powrót"
- [ ] Wyświetlanie wyników sprawdzania MikroTik

### Problemy znalezione:
- [ ] Do sprawdzenia

---

## 5. Inne strony

### Subskrypcje, Faktury, Zgłoszenia, itd.
- [ ] Do przetestowania

---

## Priorytety naprawy:

1. **WYSOKI PRIORYTET:**
   - Dodanie funkcji sprawdzania statusu urządzeń klienta przez MikroTik na stronie szczegółów klienta
   - Wyświetlanie listy urządzeń klienta na stronie szczegółów klienta

2. **ŚREDNI PRIORYTET:**
   - Naprawa wszystkich znalezionych błędów w przyciskach
   - Testowanie pozostałych stron

3. **NISKI PRIORYTET:**
   - Optymalizacja i ulepszenia

---

**Status:** W TRAKCIE TESTOWANIA






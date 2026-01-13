# Debug: Kolumna "Klient" nie jest widoczna

## Problem
Kolumna "Klient" istnieje w kodzie (linia 179 w nagłówku, linie 228-239 w renderowaniu), ale nie jest renderowana w DOM.

## Analiza z przeglądarki
- **Nagłówki**: 5 (Nazwa, Adres IP, MAC, Status, Akcje)
- **Komórki w wierszu**: 5
- **Oczekiwane**: 6 nagłówków i 6 komórek (z kolumną "Klient")

## Możliwe przyczyny
1. Plik na VM nie został zaktualizowany
2. Next.js nie załadował nowej wersji (cache)
3. Problem z kompilacją
4. Kolumna jest renderowana, ale ukryta przez CSS

## Wykonane działania
1. ✅ Poprawiono `colSpan={6}` na `colSpan={7}` w kodzie
2. ✅ Wdrożono poprawiony plik na VM
3. ✅ Zrestartowano Next.js
4. ⏳ Sprawdzanie w przeglądarce

## Następne kroki
1. Sprawdzić, czy plik na VM ma kolumnę "Klient"
2. Sprawdzić, czy Next.js został poprawnie zrestartowany
3. Sprawdzić HTML w przeglądarce (DevTools)
4. Sprawdzić, czy kolumna jest renderowana, ale ukryta przez CSS










# Naprawa Admin Panel - Wykonane kroki

## Problem
- Błędy 401 (Unauthorized) w logach
- Admin panel nie działał poprawnie
- Błąd: `ENOENT: no such file or directory, open '.strapi/client/index.html'`

## Przyczyna
Usunięcie folderu `.strapi` podczas czyszczenia cache spowodowało usunięcie skompilowanego admin panelu.

## Rozwiązanie

### Krok 1: Wyłączenie Elasticsearch ✅
- Zmieniono `enabled: false` w `config/plugins.ts`
- Zsynchronizowano z VM

### Krok 2: Czyszczenie cache ✅
- Usunięto `.cache`, `dist`, `.strapi`
- **UWAGA**: To spowodowało usunięcie admin panelu

### Krok 3: Przebudowa Strapi ✅
```bash
npm run build
```
- Kompilacja TypeScript: ✅
- Budowanie build context: ✅
- Budowanie admin panel: ✅ (130 sekund)

### Krok 4: Uruchomienie Strapi ✅
```bash
npm run develop
```
- Strapi uruchomiony
- Health check: OK
- Admin init: OK

## Status końcowy

✅ **Strapi działa poprawnie**
- Health: `http://10.0.222.219:1337/_health`
- Admin: `http://10.0.222.219:1337/admin`
- Admin init: Zwraca poprawny JSON

## Testy

1. **Otwórz w przeglądarce:**
   - `http://10.0.222.219:1337/admin`
   - Zaloguj się jako admin

2. **Sprawdź Content Manager:**
   - Powinien być dostępny po zalogowaniu

3. **Sprawdź Plugins:**
   - Powinny być widoczne w menu

## Uwagi

- **Nie usuwać `.strapi` folderu** - zawiera skompilowany admin panel
- Jeśli trzeba wyczyścić cache, użyć tylko:
  ```bash
  rm -rf .cache dist
  # NIE usuwać .strapi!
  ```

## Następne kroki (jeśli nadal są problemy)

1. Sprawdzić uprawnienia użytkownika w bazie danych
2. Sprawdzić konfigurację policies
3. Sprawdzić relacje inversedBy (30 wystąpień do zweryfikowania)
4. Sprawdzić routing API (niektóre endpointy zwracają 404)






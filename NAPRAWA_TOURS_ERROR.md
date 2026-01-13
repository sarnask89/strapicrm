# Naprawa błędu "Cannot read properties of undefined (reading 'tours')"

## Problem
Błąd JavaScript w admin panelu Strapi:
```
Cannot read properties of undefined (reading 'tours')
```

## Analiza
Błąd dotyczy Guided Tour w Strapi admin panelu. Problem może wynikać z:
1. Brakującej konfiguracji Guided Tour
2. Problemu z inicjalizacją kontekstu Guided Tour
3. Niezgodności wersji Strapi

## Rozwiązanie

### Opcja 1: Wyłączenie Guided Tour (jeśli nie jest potrzebne)
Dodaj do `config/admin.ts`:
```typescript
guidedTour: {
  enabled: false,
},
```

**UWAGA**: Ta opcja może nie działać w Strapi 5.x, ponieważ `guidedTour` może nie być obsługiwane w konfiguracji admin.

### Opcja 2: Naprawa przez przebudowę (ZALECANE)
1. Wyczyść cache:
```bash
rm -rf .cache dist .strapi
```

2. Przebuduj Strapi:
```bash
npm run build
```

3. Uruchom ponownie:
```bash
npm run develop
```

### Opcja 3: Sprawdzenie wersji Strapi
Upewnij się, że używasz najnowszej wersji Strapi 5.x:
```bash
npm list @strapi/strapi
```

## Status
- ✅ Konfiguracja admin.ts zsynchronizowana
- ✅ Strapi przebudowany
- ⚠️ Jeśli błąd nadal występuje, może być to problem z wersją Strapi lub pluginem

## Następne kroki
1. Sprawdź logi: `tail -f /tmp/strapi-crm.log`
2. Sprawdź konsolę przeglądarki (F12) dla dokładnego błędu
3. Jeśli problem nadal występuje, rozważ aktualizację Strapi






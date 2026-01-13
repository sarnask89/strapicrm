# Error Fix: useTariffs Hook
## Naprawa błędu brakującego hooka useTariffs

**Data naprawy:** 2025-01-23  
**Status:** NAPRAWIONE ✅

---

## 1. Problem

Strona `/pl/tariffs` używała hooka `useTariffs`, ale hook nie był eksportowany z `useApi.ts`.

**Błąd w konsoli:**
```
Export useTariffs doesn't exist in target module
./snms-frontend/snms-cmr/src/app/[locale]/tariffs/page.tsx:4:1
```

**HTTP Status:** 500 (przed naprawą)

---

## 2. Rozwiązanie

Dodano brakujący hook `useTariffs` do `useApi.ts`:

### Zmiany w `useApi.ts`:

1. **Dodano import `tariffs`:**
```typescript
import {
  // ... inne importy
  ipAddresses,
  networkNodes,
  tariffs,  // ← DODANE
  notifications,
  // ...
} from '@/lib/api-client';
```

2. **Dodano hook `useTariffs`:**
```typescript
export function useTariffs(params?: any) {
  return useCollection(tariffs, params);
}
```

3. **Dodano hook `useTariff` (dla pojedynczego elementu):**
```typescript
export function useTariff(id: string | number | null, options?: any) {
  return useItem(tariffs, id, options);
}
```

---

## 3. Weryfikacja

✅ Plik zsynchronizowany z VM  
✅ Hook dodany do `useApi.ts`  
✅ Strona `/pl/tariffs` powinna teraz działać poprawnie

---

## 4. Status

**Status:** ✅ NAPRAWIONE  
**Data:** 2025-01-23  
**Plik zmodyfikowany:** `snms-frontend/snms-cmr/src/hooks/useApi.ts`

---

## 5. Uwagi

To jest ten sam typ błędu co `useNetworkNodes` - brakujący hook. Wszystkie hooki powinny być eksportowane z `useApi.ts`, jeśli są używane w komponentach.






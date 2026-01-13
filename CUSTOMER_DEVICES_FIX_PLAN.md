# Plan Naprawy: Wyświetlanie Urządzeń Klienta i MikroTik Check
## Dodanie funkcji sprawdzania statusu urządzeń klienta przez MikroTik

**Problem:** Strona szczegółów klienta nie wyświetla urządzeń klienta ani nie ma możliwości sprawdzania ich statusu przez MikroTik.

---

## Analiza

### Relacje:
- Customer ma relację `devices` (oneToMany) z Device
- Device ma relację `mikrotikDevice` z MikroTikDevice
- Device ma endpoint `/devices/:id/mikrotik-check` dla sprawdzania statusu

### Obecny stan:
- Strona szczegółów klienta (`/pl/customers/[id]`) NIE wyświetla urządzeń
- Brak funkcji sprawdzania statusu urządzeń przez MikroTik

---

## Plan implementacji:

### 1. Zaktualizować `useCustomer` hook
- Dodać opcję populate dla devices
- Umożliwić pobieranie urządzeń wraz z klientem

### 2. Zaktualizować stronę szczegółów klienta
- Wyświetlić listę urządzeń klienta
- Dla każdego urządzenia dodać przycisk "Sprawdź status MikroTik"
- Wyświetlić wyniki sprawdzania statusu

### 3. Użyć istniejącego `useDeviceActions().mikrotikCheck`
- Ta funkcja już istnieje i działa dla strony urządzeń
- Można użyć tego samego podejścia

---

## Implementacja:

### Krok 1: Zaktualizować hook useCustomer
```typescript
// W useApi.ts - dodać opcję populate
export function useCustomer(id: string | number | null, options?: any) {
  return useItem(customers, id, options);
}

// Użycie:
const { data: customer } = useCustomer(id, { 
  populate: ['devices', 'devices.mikrotikDevice'] 
});
```

### Krok 2: Zaktualizować stronę klienta
- Dodać sekcję "Urządzenia klienta"
- Wyświetlić listę urządzeń
- Dla każdego urządzenia dodać przycisk "Sprawdź status"
- Wyświetlić wyniki sprawdzania

---

**Status:** DO IMPLEMENTACJI






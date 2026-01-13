# Routing Issues Analysis

## Problem: Next.js App Router Priority

W Next.js 13+ App Router, statyczne route powinny mieć priorytet nad dynamicznymi, ale może być problem z cache lub strukturą folderów.

### Struktura folderów

```
src/app/[locale]/devices/
├── [id]/
│   └── page.tsx  (dynamic route)
└── new/
    └── page.tsx  (static route - powinien mieć priorytet)
```

### Problem z `/devices/new`

Next.js traktuje `/devices/new` jako `/devices/[id]` gdzie id="new", mimo że istnieje sprawdzenie w `[id]/page.tsx`.

**Rozwiązanie**: 
- Sprawdzić, czy plik `new/page.tsx` istnieje
- Jeśli nie istnieje, utworzyć go
- Jeśli istnieje, sprawdzić eksport default

### Problem z `/invoices/new`

Next.js zwraca 404 mimo że plik istnieje.

**Rozwiązanie**: 
- Sprawdzić eksport default w pliku
- Wyczyścić Next.js cache
- Rebuild aplikacji

## Następne kroki

1. Sprawdzić strukturę folderów na VM
2. Sprawdzić, czy pliki `new/page.tsx` istnieją
3. Jeśli nie istnieją, utworzyć je
4. Jeśli istnieją, sprawdzić eksport default
5. Wyczyścić Next.js cache i zrestartować










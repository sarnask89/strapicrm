# Naprawa: Wyłączenie Elasticsearch

## Problem
Elasticsearch plugin próbował połączyć się z `localhost:9200`, ale serwer nie był dostępny, co powodowało błędy:
- `ConnectionError: connect ECONNREFUSED 127.0.0.1:9200`
- Problemy z Content Manager i niektórymi endpointami API

## Rozwiązanie
Wyłączono Elasticsearch plugin w `config/plugins.ts`:
```typescript
'elasticsearch': {
  enabled: false, // Disabled - no Elasticsearch server available
  ...
}
```

## Status
✅ **NAPRAWIONE** - Strapi uruchamia się bez błędów Elasticsearch

## Testy
- ✅ Health check: `http://10.0.222.219:1337/_health`
- ✅ Admin init: `http://10.0.222.219:1337/admin/init`
- ✅ Strapi started successfully

## Następne kroki
1. Sprawdzić Content Manager w przeglądarce: `http://10.0.222.219:1337/admin`
2. Jeśli nadal są problemy, sprawdzić:
   - Uprawnienia użytkownika
   - Konfigurację policies
   - Logi: `tail -f /tmp/strapi-crm.log`

## Opcjonalnie: Włączyć Elasticsearch w przyszłości
Jeśli chcesz używać Elasticsearch:
1. Zainstalować Elasticsearch server
2. Ustawić zmienne środowiskowe:
   - `ELASTIC_HOST=http://localhost:9200`
   - `ELASTIC_USERNAME=...` (opcjonalne)
   - `ELASTIC_PASSWORD=...` (opcjonalne)
3. Włączyć plugin: `enabled: true`






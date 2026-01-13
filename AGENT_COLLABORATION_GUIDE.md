# Agent Collaboration Guide

## System Monitorowania dla Współpracy Agentów

System automatycznie monitoruje status usług Strapi (backend i frontend) co 20 sekund i generuje raporty dostępne dla drugiego agenta.

## Pliki Monitoringu

### 1. `monitor-services-node.js`
- Główny monitor sprawdzający status usług
- Sprawdza HTTP endpoints i procesy
- Zapisuje raporty JSON co 20 sekund
- **Lokalizacja raportu**: `/tmp/agent-monitor-report.json`

### 2. `agent-collaboration-monitor.js`
- Główny skrypt współpracy agentów
- Zapewnia że monitor działa
- Czyta raporty i generuje status dla drugiego agenta
- Wykrywa zmiany i loguje je
- **Lokalizacja statusu**: `/tmp/agent-status.txt`
- **Lokalizacja logu**: `/tmp/agent-collaboration.log`

### 3. `agent-status-report.sh`
- Skrypt pomocniczy do wyświetlania statusu
- Czyta JSON i generuje czytelny raport

## Uruchomienie

### Na VM:
```bash
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20

# Uruchom główny monitor współpracy (automatycznie uruchomi monitor-services)
nohup node scripts/agent-collaboration-monitor.js > /tmp/agent-collaboration.log 2>&1 &
```

### Sprawdzenie statusu:
```bash
# Wyświetl aktualny status
cat /tmp/agent-status.txt

# Wyświetl pełny raport JSON
cat /tmp/agent-monitor-report.json | jq '.'

# Sprawdź logi
tail -f /tmp/agent-collaboration.log
```

## Format Raportów

### JSON Report (`/tmp/agent-monitor-report.json`)
```json
{
  "timestamp": "2026-01-06T19:45:00Z",
  "monitor": {
    "agent": "Auto (Cursor AI)",
    "interval_seconds": 20,
    "report_file": "/tmp/agent-monitor-report.json"
  },
  "services": {
    "backend": {
      "http": {
        "status": "UP",
        "http_code": 204,
        "url": "http://localhost:1337/_health"
      },
      "process": {
        "status": "RUNNING",
        "pid": 12345,
        "cpu": "2.5",
        "mem": "15.3"
      }
    },
    "frontend": {
      "http": {
        "status": "UP",
        "http_code": 200,
        "url": "http://localhost:5173/"
      },
      "process": {
        "status": "RUNNING",
        "pid": 12346
      }
    }
  },
  "api": {
    "mikrotik-devices_endpoint": {
      "url": "http://localhost:1337/api/mikrotik-devices",
      "http_code": 404,
      "working": true
    }
  },
  "summary": {
    "backend_up": true,
    "frontend_up": true,
    "all_services_up": true,
    "api_working": true
  }
}
```

### Status Report (`/tmp/agent-status.txt`)
Czytelny raport tekstowy dla drugiego agenta z aktualnym statusem wszystkich usług.

## Dla Drugiego Agenta

### Sprawdzenie Statusu:
```bash
# Szybki status
cat /tmp/agent-status.txt

# Pełny raport JSON
cat /tmp/agent-monitor-report.json

# Ostatnie zmiany
tail -20 /tmp/agent-collaboration.log
```

### Sprawdzenie czy Monitor Działa:
```bash
# Sprawdź procesy
pgrep -f 'agent-collaboration-monitor'
pgrep -f 'monitor-services-node'

# Sprawdź logi
tail -f /tmp/agent-collaboration.log
```

### Restart Monitora (jeśli potrzebny):
```bash
# Zatrzymaj stare procesy
pkill -f 'agent-collaboration-monitor'
pkill -f 'monitor-services-node'

# Uruchom ponownie
cd ~/strapi-crm
source ~/.nvm/nvm.sh
nvm use 20
nohup node scripts/agent-collaboration-monitor.js > /tmp/agent-collaboration.log 2>&1 &
```

## Co Jest Monitorowane

1. **Strapi Backend**:
   - HTTP endpoint: `http://localhost:1337/_health`
   - Proces: `strapi develop`
   - Status: UP/DOWN
   - HTTP code: 204/200 = UP

2. **Strapi Frontend**:
   - HTTP endpoint: `http://localhost:5173/`
   - Proces: `vite`
   - Status: UP/DOWN
   - HTTP code: 200 = UP

3. **API Endpoint**:
   - Endpoint: `http://localhost:1337/api/mikrotik-devices`
   - HTTP code: 200/404 = working (404 oznacza że endpoint istnieje)

## Wykrywanie Zmian

Monitor automatycznie wykrywa zmiany w statusie usług i loguje je do `/tmp/agent-collaboration.log`:
- Zmiana statusu backend (UP → DOWN lub odwrotnie)
- Zmiana statusu frontend (UP → DOWN lub odwrotnie)
- Zmiana statusu API endpoint

## Integracja z Drugim Agentem

Drugi agent może:
1. Czytać `/tmp/agent-status.txt` dla szybkiego statusu
2. Czytać `/tmp/agent-monitor-report.json` dla szczegółowych danych
3. Monitorować `/tmp/agent-collaboration.log` dla zmian
4. Używać tych danych do podejmowania decyzji o działaniach

## Troubleshooting

### Monitor nie działa:
```bash
# Sprawdź czy procesy działają
pgrep -f 'monitor'

# Sprawdź logi błędów
cat /tmp/agent-monitor.log
cat /tmp/agent-collaboration.log

# Restart
pkill -f 'monitor'
cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20
nohup node scripts/agent-collaboration-monitor.js > /tmp/agent-collaboration.log 2>&1 &
```

### Brak raportów:
- Sprawdź czy pliki istnieją: `ls -la /tmp/agent-*`
- Sprawdź uprawnienia: `ls -la /tmp/agent-*`
- Sprawdź czy Strapi działa: `curl http://localhost:1337/_health`

## Status Plików

- ✅ `/tmp/agent-monitor-report.json` - pełny raport JSON (aktualizowany co 20s)
- ✅ `/tmp/agent-status.txt` - czytelny raport tekstowy (aktualizowany co 20s)
- ✅ `/tmp/agent-collaboration.log` - log zmian i działań
- ✅ `/tmp/agent-monitor.log` - log monitora usług






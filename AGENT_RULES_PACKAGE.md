# Pakiet Reguł - Agent Collaboration

## 📦 Zawartość Pakietu

### 1. Pliki Reguł

- **`.cursorrules-agent-collaboration`** - Główny plik reguł dla agentów
- **`.cursor/rules/agent-collaboration.mdc`** - Reguły w formacie Cursor

### 2. Skrypty Monitoringu

- **`scripts/monitor-services-node.js`** - Monitor usług (backend/frontend)
- **`scripts/agent-collaboration-monitor.js`** - Główny monitor współpracy
- **`scripts/agent-status-report.sh`** - Generator raportów statusu

### 3. Dokumentacja

- **`AGENT_COLLABORATION_GUIDE.md`** - Pełna dokumentacja systemu
- **`AGENT_RULES_PACKAGE.md`** - Ten plik (opis pakietu)

## 🚀 Instalacja

### Lokalnie
Pliki są już w projekcie:
- `.cursorrules-agent-collaboration` - w głównym katalogu
- `.cursor/rules/agent-collaboration.mdc` - w katalogu rules

### Na VM
Pliki zostały skopiowane na VM:
```bash
# Sprawdź czy pliki są na miejscu
ls -la ~/strapi-crm/.cursorrules-agent-collaboration
ls -la ~/strapi-crm/.cursor/rules/agent-collaboration.mdc
```

## 📋 Użycie

### Dla Agentów AI

Agenty powinny:
1. **Czytać reguły przed rozpoczęciem pracy**
2. **Sprawdzać status przed każdą operacją**
3. **Komunikować zmiany w logach**
4. **Przestrzegać priorytetów działań**

### Przykład Użycia

```javascript
// Przed działaniem - sprawdź status
const status = readFile('/tmp/agent-status.txt');
if (status.backend !== 'UP') {
  // Nie modyfikuj plików - napraw najpierw backend
  return;
}

// Wykonaj działanie
// ...

// Po działaniu - zrestartuj jeśli potrzebne
restartStrapi();

// Poczekaj 25 sekund
sleep(25000);

// Sprawdź status ponownie
const newStatus = readFile('/tmp/agent-status.txt');

// Zaloguj akcję
logToFile('/tmp/agent-collaboration.log', {
  timestamp: new Date().toISOString(),
  agent: 'Auto',
  action: 'MODIFIED_ROUTES',
  description: 'Updated mikrotik-device routes'
});
```

## 🔍 Kluczowe Reguły

### 1. Zawsze Sprawdzaj Status
```bash
cat /tmp/agent-status.txt
```

### 2. Komunikuj Zmiany
```bash
echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] [Auto] ACTION: Description" >> /tmp/agent-collaboration.log
```

### 3. Nie Działaj Gdy Usługi Są DOWN
- Jeśli backend DOWN → napraw najpierw
- Jeśli wszystkie usługi DOWN → napraw najpierw
- Nie modyfikuj plików gdy usługi nie działają

### 4. Zawsze Czekaj Po Restarcie
- Po restarcie poczekaj 20-25 sekund
- Sprawdź status przed kontynuacją
- Upewnij się że usługi są UP

## 📊 Pliki Monitoringu

### Lokalizacje
- `/tmp/agent-status.txt` - Status tekstowy (co 20s)
- `/tmp/agent-monitor-report.json` - Raport JSON (co 20s)
- `/tmp/agent-collaboration.log` - Log współpracy
- `/tmp/agent-monitor.log` - Log monitora

### Format Raportu JSON
```json
{
  "timestamp": "2026-01-06T20:00:00Z",
  "services": {
    "backend": {
      "http": { "status": "UP", "http_code": 204 },
      "process": { "status": "RUNNING", "pid": 12345 }
    },
    "frontend": {
      "http": { "status": "UP", "http_code": 200 },
      "process": { "status": "RUNNING", "pid": 12346 }
    }
  },
  "summary": {
    "all_services_up": true,
    "api_working": true
  }
}
```

## 🎯 Priorytety Działań

### Wysoki Priorytet ⚠️
1. Backend DOWN → natychmiast napraw
2. Wszystkie usługi DOWN → natychmiast napraw
3. Błędy w logach → sprawdź i napraw

### Średni Priorytet 📋
1. Frontend DOWN → napraw jeśli pracujesz nad frontendem
2. API 404 → napraw jeśli pracujesz nad API
3. Zmiany w routes → zrestartuj backend

### Niski Priorytet 📝
1. Aktualizacja dokumentacji
2. Optymalizacja kodu
3. Refaktoryzacja

## 🔄 Workflow Przykładowy

### Workflow: Dodanie Endpointu
1. ✅ Sprawdź status
2. ✅ Upewnij się że backend UP
3. ✅ Edytuj pliki
4. ✅ Skopiuj na VM
5. ✅ Zrestartuj backend
6. ✅ Poczekaj 25 sekund
7. ✅ Sprawdź status
8. ✅ Przetestuj endpoint
9. ✅ Zaloguj akcję

### Workflow: Naprawa Problemu
1. ✅ Sprawdź status
2. ✅ Zidentyfikuj problem
3. ✅ Sprawdź logi
4. ✅ Napraw problem
5. ✅ Zrestartuj usługi
6. ✅ Poczekaj 25 sekund
7. ✅ Sprawdź status
8. ✅ Zaloguj naprawę

## 📚 Dokumentacja Powiązana

- **AGENT_COLLABORATION_GUIDE.md** - Pełna dokumentacja systemu
- **SYNC_STATUS.md** - Status synchronizacji
- **DHCP_BINDING_IMPLEMENTATION_SUMMARY.md** - Implementacja DHCP

## ✅ Checklist dla Agentów

Przed rozpoczęciem pracy:
- [ ] Przeczytałem reguły w `.cursorrules-agent-collaboration`
- [ ] Sprawdziłem status: `cat /tmp/agent-status.txt`
- [ ] Sprawdziłem komunikację: `tail -20 /tmp/agent-collaboration.log`

Podczas pracy:
- [ ] Sprawdzam status przed każdą operacją
- [ ] Komunikuję zmiany w logu
- [ ] Czekam 25 sekund po restarcie
- [ ] Sprawdzam status po zmianach

Po zakończeniu:
- [ ] Sprawdziłem status końcowy
- [ ] Zalogowałem wszystkie akcje
- [ ] Zaktualizowałem dokumentację jeśli potrzebne

## 🛠️ Troubleshooting

### Monitor nie działa
```bash
pgrep -f 'agent-collaboration-monitor'
# Jeśli brak - uruchom:
cd ~/strapi-crm && source ~/.nvm/nvm.sh && nvm use 20
nohup node scripts/agent-collaboration-monitor.js > /tmp/agent-collaboration.log 2>&1 &
```

### Brak raportów
```bash
# Sprawdź czy pliki istnieją
ls -la /tmp/agent-*

# Sprawdź uprawnienia
ls -la /tmp/agent-*

# Sprawdź logi
tail -50 /tmp/agent-monitor.log
```

### Status nieaktualny
- Monitor aktualizuje co 20 sekund
- Poczekaj 20-25 sekund po restarcie
- Sprawdź czy monitor działa: `pgrep -f 'monitor'`

## 📝 Notatki

- Monitor działa w tle i aktualizuje raporty automatycznie
- Agenty powinny czytać raporty, nie modyfikować ich
- Wszystkie zmiany powinny być logowane w `/tmp/agent-collaboration.log`
- Status jest aktualizowany co 20 sekund - zawsze poczekaj po restarcie






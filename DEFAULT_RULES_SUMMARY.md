# Lista Reguł Domyślnie Stosowanych

**Data**: 2026-01-06  
**Projekt**: strapi-crm-cp

## 📋 Pliki Reguł w Projekcie

### 1. `.cursorrules` (Root Workspace)
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursorrules`

**Zawartość**:
- Reguły dla Strapi CRM Workspace
- VM Access - bezpośrednie komendy SSH
- Projekt Context (Strapi 5.x, Node.js 20)
- Strapi Concepts (Content Types vs Routes)
- Agent Guidelines

**Kluczowe reguły**:
- Zawsze użyj Node.js 20: `source ~/.nvm/nvm.sh && nvm use 20`
- VM IP: `10.0.222.219`, User: `sarnask8`
- Schema files to tylko definicje - content types muszą być zarejestrowane w bazie
- Routes zwracają 404 jeśli content type nie jest zarejestrowany

### 2. `strapi-crm-cp/.cursorrules`
**Lokalizacja**: `/media/sarnask8/.../copilotpy/strapi-crm-cp/.cursorrules`

**Zawartość**:
- Strapi Workspace Defaults
- Content Types vs Routes (szczegółowe wyjaśnienie)
- Import/Export procedures
- File Structure Expectations
- Testing & Debugging guidelines
- VM-Specific Notes

**Kluczowe reguły**:
- Content types muszą być importowane/utworzone w bazie
- Wszystkie content types są prywatne domyślnie - wymagają konfiguracji uprawnień
- Zawsze sprawdź czy Strapi działa przed operacjami
- Zatrzymaj Strapi przed importem

### 3. `.cursor/rules/ai.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursor/rules/ai.mdc`

**Zawartość**:
- Ekspert Fullstack (Next.js 14+ oraz Strapi CMS)
- Framework: Next.js 14+ (App Router, Server Components)
- Język: TypeScript (rygorystyczne typowanie)
- Styling: Tailwind CSS
- UI Components: shadcn/ui
- Data Fetching: TanStack Query

**Kluczowe reguły**:
- Preferuj Server Components (RSC) dla pobierania danych
- Struktura JSON w Strapi: dane w `data.attributes`
- Obsługuj zagnieżdżone relacje i media
- Zawsze obsługuj stany 'loading' i 'error'
- Używaj 'clsx' i 'tailwind-merge' do łączenia klas CSS

### 4. `.cursor/rules/agent-vm-tools.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursor/rules/agent-vm-tools.mdc`

**Zawartość**:
- Agent VM Tools - Direct Access
- Gotowe komendy SSH do wykonania
- Quick Status Check
- Restart Strapi Backend/Frontend
- View Logs
- Execute Custom Command

**Kluczowe reguły**:
- Zawsze użyj Node.js 20: `source ~/.nvm/nvm.sh && nvm use 20`
- VM Host: `sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219`
- Project Path: `cd ~/strapi-crm` przed komendami Strapi
- Background Processes: użyj `nohup ... &`
- Log Files: Backend `/tmp/strapi-crm.log`, Frontend `/tmp/strapi-frontend.log`

### 5. `.cursor/rules/agentcollab.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursor/rules/agentcollab.mdc`

**Zawartość**:
- Agent Collaboration Rules
- System Monitorowania i Współpracy
- Pliki Monitoringu
- Interpretacja Statusu
- Reguły Działania
- Reagowanie na Problemy
- Komunikacja z Drugim Agentem
- Priorytety
- Bezpieczeństwo

**Kluczowe reguły**:
- Zawsze sprawdzaj status przed działaniem: `/tmp/agent-status.txt`
- Komunikuj zmiany: `/tmp/agent-collaboration.log`
- Format: `[TIMESTAMP] [AGENT_NAME] ACTION: Description`
- Nie modyfikuj plików gdy usługi są DOWN
- Czekaj 25 sekund po restarcie

### 6. `.cursor/rules/agent-collaboration.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/strapi-crm-cp/.cursor/rules/agent-collaboration.mdc`

**Zawartość**:
- Podobne do `agentcollab.mdc` ale w katalogu projektu
- System Monitorowania i Współpracy
- Workflow dla agentów

### 7. `.cursor/rules/alwaysnvm.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursor/rules/alwaysnvm.mdc`

**Zawartość**:
- Automatyczne przełączanie na Node.js 20
- Trigger: komenda `node`
- Pre-run: `nvm use 20`

**Reguła**:
```yaml
when:
  command: /^node(\s|$)/
pre:
  - run: nvm use 20
    message: "Automatically switching to Node.js 20 using nvm."
```

### 8. `.cursor/rules/alwaysvminssh.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursor/rules/alwaysvminssh.mdc`

**Zawartość**:
- Automatyczne deploy przez SCP na VM
- Host: `10.0.222.219`
- User: `sarnask8`
- Password: `1234qwer`
- Generate locally, then upload

**Reguła**:
```yaml
deploy:
  type: scp
  host: 10.0.222.219
  user: sarnask8
  password: 1234qwer
  generateLocally: true
  uploadMethod: scp
```

### 9. `.cursor/rules/ssh-access.mdc` ⭐ **alwaysApply: true**
**Lokalizacja**: `/media/sarnask8/.../copilotpy/.cursor/rules/ssh-access.mdc`

**Zawartość**:
- SSH Access Configuration
- Remote Server Access details
- Common Tasks (check status, view logs, run commands)
- Zawsze użyj `sshpass` dla komend SSH

**Kluczowe reguły**:
- Host: `strapi-vm` (alias) lub `10.0.222.219`
- User: `sarnask8`
- Password: `1234qwer`
- Zawsze użyj: `source ~/.nvm/nvm.sh && nvm use 20` przed komendami Node

### 10. `.cursorrules-agent-collaboration`
**Lokalizacja**: `/media/sarnask8/.../copilotpy/strapi-crm-cp/.cursorrules-agent-collaboration`

**Zawartość**:
- Pełny pakiet reguł współpracy agentów
- Szczegółowe workflow
- Przykłady użycia
- Troubleshooting

## 📊 Podsumowanie Reguł

### Reguły Zawsze Aktywne (alwaysApply: true)

1. ✅ **ai.mdc** - Ekspert Fullstack (Next.js + Strapi)
2. ✅ **agent-vm-tools.mdc** - Narzędzia VM
3. ✅ **agentcollab.mdc** - Współpraca agentów
4. ✅ **agent-collaboration.mdc** - Współpraca agentów (projekt)
5. ✅ **alwaysnvm.mdc** - Auto Node.js 20
6. ✅ **alwaysvminssh.mdc** - Auto deploy na VM
7. ✅ **ssh-access.mdc** - Konfiguracja SSH

### Reguły Kontekstowe

1. **.cursorrules** (root) - Strapi CRM Workspace Rules
2. **strapi-crm-cp/.cursorrules** - Strapi Workspace Defaults
3. **.cursorrules-agent-collaboration** - Pakiet reguł współpracy

## 🎯 Najważniejsze Reguły

### 1. Node.js Version
- **Zawsze użyj Node.js 20**
- Komenda: `source ~/.nvm/nvm.sh && nvm use 20`
- Automatycznie przełączane przez `alwaysnvm.mdc`

### 2. VM Access
- **Host**: `10.0.222.219`
- **User**: `sarnask8`
- **Password**: `1234qwer`
- **SSH**: `sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219`

### 3. Content Types
- Schema files to tylko definicje
- Content types muszą być zarejestrowane w bazie
- Routes zwracają 404 jeśli content type nie jest zarejestrowany

### 4. Agent Collaboration
- Zawsze sprawdzaj `/tmp/agent-status.txt` przed działaniem
- Komunikuj zmiany w `/tmp/agent-collaboration.log`
- Nie modyfikuj plików gdy usługi są DOWN
- Czekaj 25 sekund po restarcie

### 5. Strapi Workflow
- Sprawdź status przed operacjami
- Zrestartuj po zmianach routes/controllers/services
- Sprawdź logi: `/tmp/strapi-crm.log`
- Zatrzymaj Strapi przed importem

## 📁 Struktura Plików Reguł

```
copilotpy/
├── .cursorrules                          # Root workspace rules
├── .cursor/
│   └── rules/
│       ├── ai.mdc                        # ⭐ Fullstack expert rules
│       ├── agent-vm-tools.mdc            # ⭐ VM tools
│       ├── agentcollab.mdc               # ⭐ Agent collaboration
│       ├── alwaysnvm.mdc                 # ⭐ Auto Node.js 20
│       ├── alwaysvminssh.mdc              # ⭐ Auto deploy
│       └── ssh-access.mdc                # ⭐ SSH config
└── strapi-crm-cp/
    ├── .cursorrules                      # Project-specific rules
    ├── .cursorrules-agent-collaboration  # Collaboration package
    └── .cursor/
        └── rules/
            └── agent-collaboration.mdc    # ⭐ Project collaboration
```

## 🔍 Jak Sprawdzić Aktywne Reguły

### Lokalnie:
```bash
# Lista wszystkich plików reguł
find . -name ".cursorrules*" -o -name "*.mdc" | grep -E "(rules|cursorrules)"

# Sprawdź zawartość
cat .cursorrules
cat .cursor/rules/*.mdc
```

### Na VM:
```bash
# Sprawdź reguły na VM
ls -la ~/strapi-crm/.cursorrules*
ls -la ~/strapi-crm/.cursor/rules/
```

## 📝 Priorytety Reguł

1. **Najwyższy**: Reguły z `alwaysApply: true` - zawsze aktywne
2. **Wysoki**: `.cursorrules` w root - workspace-wide
3. **Średni**: `.cursorrules` w projekcie - project-specific
4. **Niski**: Dokumentacja i dodatkowe pliki

## ⚠️ Konflikty i Rozwiązania

### Jeśli reguły się konfliktują:
1. Reguły z `alwaysApply: true` mają najwyższy priorytet
2. Reguły w `.cursor/rules/` mają wyższy priorytet niż `.cursorrules`
3. Reguły w projekcie (`strapi-crm-cp/`) mają wyższy priorytet niż root

### Przykład:
- `alwaysnvm.mdc` (alwaysApply: true) → zawsze użyj Node.js 20
- `.cursorrules` może mieć inne instrukcje, ale `alwaysnvm.mdc` nadpisze

## 🔗 Powiązane Dokumenty

- `AGENT_COLLABORATION_GUIDE.md` - Pełna dokumentacja współpracy
- `AGENT_RULES_PACKAGE.md` - Pakiet reguł
- `SYNC_STATUS.md` - Status synchronizacji
- `DHCP_BINDING_IMPLEMENTATION_SUMMARY.md` - Implementacja DHCP

## 📌 Quick Reference

### Najczęściej Używane Komendy

```bash
# Sprawdź status
cat /tmp/agent-status.txt

# Restart Strapi
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "cd ~/strapi-crm && pkill -f 'strapi develop' && sleep 2 && \
   source ~/.nvm/nvm.sh && nvm use 20 && \
   nohup npm run develop > /tmp/strapi-crm.log 2>&1 &"

# Sprawdź logi
sshpass -p '1234qwer' ssh -o StrictHostKeyChecking=no sarnask8@10.0.222.219 \
  "tail -50 /tmp/strapi-crm.log"

# Komunikuj zmianę
echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] [Auto] ACTION: Description" >> /tmp/agent-collaboration.log
```






# 📥 Instrukcja Importu Eksportu Strapi

## ✅ Status
- Eksport skopiowany do kontenera: `/tmp/strapi-export`
- Kontener: `strapi-ww04444k4ksog4w08woo0goc`
- Panel admin dostępny

## 🌐 Gdzie to zrobić?

### Opcja 1: Przez Panel Admin (Zalecane)

**Krok 1: Otwórz Panel Admin**
- Sprawdź adres w Coolify/Traefik (prawdopodobnie przez domenę lub IP)
- Lub bezpośrednio: `http://157.180.34.97:1337/admin` (jeśli port jest otwarty)
- Lub przez Traefik proxy na porcie 80/443

**Krok 2: Zaloguj się**
- Użyj istniejących danych logowania do panelu admin

**Krok 3: Import**
1. Przejdź do: **Settings** (⚙️) → **Transfer Tokens** lub **Import & Export**
2. Kliknij **Import Data** lub **Import**
3. Wybierz plik eksportu

**Problem**: Panel admin wymaga upload pliku, a eksport jest w kontenerze.

### Opcja 2: Skopiuj Eksport do Publicznego Katalogu

Wykonaj to polecenie, aby skopiować eksport do katalogu publicznego:

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc sh -c 'cd /opt/app && tar -czf /opt/app/public/strapi-export.tar.gz -C /tmp strapi-export && chmod 644 /opt/app/public/strapi-export.tar.gz'"
```

Następnie pobierz plik:
- `http://157.180.34.97:1337/strapi-export.tar.gz` (lub przez Traefik)
- Zaimportuj przez panel admin

### Opcja 3: Import przez API (Transfer Token)

**Krok 1: Utwórz Transfer Token w Panelu Admin**
1. Settings → Transfer Tokens → Create new transfer token
2. Skopiuj token

**Krok 2: Użyj API do Importu**

Z lokalnej maszyny (jeśli masz dostęp do źródłowego Strapi):

```bash
# Jeśli masz działający lokalny Strapi z eksportem
npx strapi transfer \
  --from http://localhost:1337 \
  --from-token <LOCAL_TRANSFER_TOKEN> \
  --to http://157.180.34.97:1337 \
  --to-token <REMOTE_TRANSFER_TOKEN>
```

### Opcja 4: Bezpośredni Import w Kontenerze (Zaawansowane)

Jeśli masz dostęp do bazy danych PostgreSQL:

```bash
# Połącz się z kontenerem PostgreSQL
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 "echo 'Loveganja151!' | sudo -S docker exec -it postgresql-ww04444k4ksog4w08woo0goc psql -U strapi -d strapi"
```

Następnie ręcznie zaimportuj dane z plików JSONL.

## 🎯 Rekomendacja

**Najprostsze rozwiązanie:**

1. **Skopiuj eksport do publicznego katalogu** (Opcja 2)
2. **Pobierz plik przez przeglądarkę**
3. **Zaimportuj przez panel admin**

## 📋 Szybkie Polecenia

### Sprawdź dostępność panelu:
```bash
# Sprawdź czy Strapi odpowiada
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc curl -s http://localhost:1337/_health"
```

### Skopiuj eksport do publicznego katalogu:
```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc sh -c 'cd /opt/app && tar -czf /opt/app/public/strapi-export.tar.gz -C /tmp strapi-export && ls -lh /opt/app/public/strapi-export.tar.gz'"
```

### Sprawdź logi Strapi:
```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 "echo 'Loveganja151!' | sudo -S docker logs strapi-ww04444k4ksog4w08woo0goc --tail 50"
```

## 📍 Lokalizacja Eksportu

- **W kontenerze**: `/tmp/strapi-export`
- **Na serwerze**: `/tmp/strapi-export-217944/strapi-export`
- **Zawartość**: metadata.json, configuration/, schemas/, entities/, links/


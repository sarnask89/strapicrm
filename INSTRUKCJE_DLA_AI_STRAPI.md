# 📋 Instrukcje dla AI Strapi - Import Eksportu

## ⚠️ WAŻNE - Przed Importem

1. **Zawsze sprawdź czy istnieje backup** przed importem
2. **Zatrzymaj Strapi** przed importem (jeśli to możliwe)
3. **Sprawdź strukturę eksportu** - musi zawierać: `metadata.json`, `configuration/`, `schemas/`, `entities/`, `links/`
4. **Eksport musi być w formacie `.tar.gz`** dla komendy `strapi import`

## 🔄 Przywracanie Poprzednich Ustawień

### Jeśli import nie zadziałał i chcesz cofnąć zmiany:

#### Opcja 1: Przywróć z Backup (jeśli istnieje)

```bash
# Sprawdź czy istnieje backup
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  ls -la /opt/app/public/.strapi-backup"

# Jeśli backup istnieje, przywróć:
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && cp -r public/.strapi-backup/* public/'"
```

#### Opcja 2: Przywróć z Backup Bazy Danych

```bash
# Sprawdź backup bazy danych PostgreSQL
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec postgresql-ww04444k4ksog4w08woo0goc \
  ls -la /var/lib/postgresql/data/backups/ 2>&1 || echo 'No database backup'"
```

#### Opcja 3: Zrestartuj Kontener (przywróci domyślne ustawienia)

```bash
# Zatrzymaj i usuń kontener (UWAGA: to usunie dane!)
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker stop strapi-ww04444k4ksog4w08woo0goc && \
  echo 'Loveganja151!' | sudo -S docker rm strapi-ww04444k4ksog4w08woo0goc"

# Uruchom nowy kontener (z obrazu)
# To wymaga konfiguracji Coolify/Elestio
```

## 📥 Poprawny Import - Instrukcje Krok po Kroku

### Krok 1: Przygotuj Eksport

```bash
# Sprawdź strukturę eksportu
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'ls -la /tmp/strapi-export && echo \"---\" && cat /tmp/strapi-export/metadata.json'"

# Jeśli eksport jest katalogiem, spakuj do .tar.gz
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /tmp/strapi-export && tar -czf ../strapi-export.tar.gz . && ls -lh ../strapi-export.tar.gz'"
```

### Krok 2: Sprawdź Wersję Strapi

```bash
# Sprawdź wersję Strapi w kontenerze
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && cat package.json | grep strapi'"

# Sprawdź wersję w eksporcie
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  cat /tmp/strapi-export/metadata.json"
```

**WAŻNE**: Wersje muszą być kompatybilne (najlepiej identyczne)

### Krok 3: Utwórz Backup Przed Importem

```bash
# Backup bazy danych PostgreSQL
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec postgresql-ww04444k4ksog4w08woo0goc \
  pg_dump -U strapi strapi > /tmp/strapi-backup-$(date +%Y%m%d-%H%M%S).sql"

# Backup katalogu public (assets)
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && tar -czf /tmp/public-backup-$(date +%Y%m%d-%H%M%S).tar.gz public/'"
```

### Krok 4: Zatrzymaj Strapi (Opcjonalne, ale Zalecane)

```bash
# Zatrzymaj kontener
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker stop strapi-ww04444k4ksog4w08woo0goc"
```

**UWAGA**: W kontenerze Docker może nie być możliwe zatrzymanie bez zatrzymania całego kontenera. W takim przypadku import może być wykonany na działającym Strapi.

### Krok 5: Wykonaj Import

#### Metoda 1: Import z Pominięciem Plików (Zalecane)

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && npx strapi import --file /tmp/strapi-export.tar.gz --force --exclude files'"
```

#### Metoda 2: Import Pełny (z Plikami)

```bash
# Najpierw upewnij się że katalog public ma odpowiednie uprawnienia
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && chmod -R 777 public && mkdir -p public/.strapi-backup && chmod 777 public/.strapi-backup'"

# Następnie import
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && npx strapi import --file /tmp/strapi-export.tar.gz --force'"
```

#### Metoda 3: Import Tylko Konfiguracji (Bez Danych)

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && npx strapi import --file /tmp/strapi-export.tar.gz --force --only config'"
```

### Krok 6: Weryfikacja Importu

```bash
# Sprawdź health endpoint
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  curl -s http://localhost:1337/_health"

# Sprawdź logi
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker logs strapi-ww04444k4ksog4w08woo0goc --tail 50"
```

### Krok 7: Sprawdź Content Types

```bash
# Sprawdź API endpoints
curl http://strapi-ww04444k4ksog4w08woo0goc.157.180.34.97.sslip.io/api/devices
curl http://strapi-ww04444k4ksog4w08woo0goc.157.180.34.97.sslip.io/api/customers
```

## 🐛 Rozwiązywanie Problemów

### Problem 1: "The backup folder for the assets could not be created"

**Rozwiązanie**: Użyj `--exclude files` lub upewnij się że katalog `public` ma uprawnienia zapisu:

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && chmod -R 777 public && mkdir -p public/.strapi-backup && chmod 777 public/.strapi-backup'"
```

### Problem 2: "File is not a valid Strapi data file"

**Rozwiązanie**: Upewnij się że eksport jest w formacie `.tar.gz`:

```bash
# Spakuj eksport
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /tmp/strapi-export && tar -czf ../strapi-export.tar.gz .'"
```

### Problem 3: "Schema Integrity" warnings

**To jest normalne** - ostrzeżenia o różnicach w schematach między źródłem a docelową instancją. Można je zignorować jeśli import się zakończy pomyślnie.

### Problem 4: Import się nie kończy / zawiesza

**Rozwiązanie**: 
1. Sprawdź logi: `docker logs strapi-ww04444k4ksog4w08woo0goc --tail 100`
2. Sprawdź czy Strapi odpowiada: `curl http://localhost:1337/_health`
3. Zrestartuj kontener jeśli potrzeba

## 📝 Checklist Przed Importem

- [ ] Eksport jest w formacie `.tar.gz`
- [ ] Eksport zawiera: `metadata.json`, `configuration/`, `schemas/`, `entities/`, `links/`
- [ ] Wersja Strapi w eksporcie jest kompatybilna z docelową
- [ ] Utworzono backup bazy danych
- [ ] Utworzono backup katalogu `public/`
- [ ] Sprawdzono uprawnienia do katalogu `public/`
- [ ] Zatrzymano Strapi (jeśli możliwe)

## 📍 Informacje o Kontenerze

- **Host**: 157.180.34.97
- **User**: ubuntu
- **Password**: Loveganja151!
- **Container**: strapi-ww04444k4ksog4w08woo0goc
- **Image**: elestio/strapi-development:latest
- **Working Directory**: /opt/app
- **Database**: PostgreSQL (postgresql-ww04444k4ksog4w08woo0goc)
- **Panel Admin**: http://strapi-ww04444k4ksog4w08woo0goc.157.180.34.97.sslip.io/admin

## 🔗 Przydatne Komendy

```bash
# Sprawdź status kontenera
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker ps -a | grep strapi"

# Sprawdź logi
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker logs strapi-ww04444k4ksog4w08woo0goc --tail 50"

# Wejdź do kontenera
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec -it strapi-ww04444k4ksog4w08woo0goc sh"
```


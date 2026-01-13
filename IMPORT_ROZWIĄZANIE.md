# ✅ Rozwiązanie Importu - Gdzie i Jak

## Problem
W Strapi 5.x **NIE MA** funkcji importu w panelu admin (Transfer Tokens służą tylko do tokenów, nie do importu plików).

## ✅ Rozwiązanie: Użyj CLI w Kontenerze

Import musi być wykonany przez **CLI w kontenerze Docker**.

### Krok 1: Sprawdź czy eksport jest gotowy

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  ls -lh /tmp/strapi-export.tar.gz"
```

### Krok 2: Wykonaj Import

**WAŻNE**: Strapi może być uruchomiony podczas importu, ale może wymagać uprawnień.

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && npx strapi import --file /tmp/strapi-export.tar.gz --force'"
```

### Jeśli wystąpi błąd z uprawnieniami:

```bash
# Utwórz katalog backup ręcznie
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'mkdir -p /opt/app/public/.strapi-backup && chmod 777 /opt/app/public/.strapi-backup'"

# Następnie wykonaj import ponownie
```

## 📍 Gdzie to zrobić?

**W kontenerze Docker** - nie w panelu admin!

- **Kontener**: `strapi-ww04444k4ksog4w08woo0goc`
- **Katalog roboczy**: `/opt/app`
- **Plik eksportu**: `/tmp/strapi-export.tar.gz`
- **Komenda**: `npx strapi import --file /tmp/strapi-export.tar.gz --force`

## 🔍 Weryfikacja

Po imporcie sprawdź:

1. **Panel Admin**: 
   - `http://strapi-ww04444k4ksog4w08woo0goc.157.180.34.97.sslip.io/admin`
   - Content-Type Builder → powinny być widoczne wszystkie typy treści

2. **API Endpoints**:
   ```bash
   curl http://strapi-ww04444k4ksog4w08woo0goc.157.180.34.97.sslip.io/api/devices
   ```

## ⚠️ Uwagi

- Import może pokazać ostrzeżenia o różnicach w schematach (to normalne)
- Użyj `--force` aby pominąć potwierdzenia
- Eksport zawiera tylko schematy, nie dane (entities są puste)

## 🎯 Szybkie Polecenie

```bash
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 \
  "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc \
  sh -c 'cd /opt/app && mkdir -p public/.strapi-backup && chmod 777 public/.strapi-backup && npx strapi import --file /tmp/strapi-export.tar.gz --force'"
```


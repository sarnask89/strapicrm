#!/bin/bash
# Setup script for DHCP Lease functionality on VM
# Run this on the VM: bash vm-setup-dhcp-lease.sh

set -e

echo "🔧 Konfiguracja funkcji DHCP Lease na VM"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get project directory (assuming script is in scripts/ folder)
# Try multiple possible locations
if [ -d "$HOME/strapi-crm" ]; then
    PROJECT_DIR="$HOME/strapi-crm"
elif [ -d "$HOME/strapi-isp-cms" ]; then
    PROJECT_DIR="$HOME/strapi-isp-cms"
else
    SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
    PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
fi

echo "📁 Katalog projektu: $PROJECT_DIR"
cd "$PROJECT_DIR" || {
    echo "❌ Nie można przejść do katalogu projektu"
    echo "Sprawdź czy katalog istnieje: $PROJECT_DIR"
    exit 1
}

echo ""
echo "1️⃣  Sprawdzanie plików..."
echo "------------------------"

# Check required files
FILES_OK=true

check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✅${NC} $1"
    else
        echo -e "${RED}❌${NC} $1 - BRAK"
        FILES_OK=false
    fi
}

check_file "src/api/mikrotik-device/routes/custom-mikrotik-device.js"
check_file "src/api/mikrotik-device/controllers/mikrotik-device.js"
check_file "src/services/MIKROTIK/dhcp-leases-service.js"

if [ "$FILES_OK" = false ]; then
    echo ""
    echo -e "${RED}❌ Niektóre pliki nie istnieją!${NC}"
    echo "Upewnij się, że wszystkie pliki są zsynchronizowane z lokalnego komputera."
    exit 1
fi

echo ""
echo "2️⃣  Sprawdzanie struktury katalogów..."
echo "--------------------------------------"

# Check directory structure
if [ -d "src/api/mikrotik-device" ]; then
    echo -e "${GREEN}✅${NC} Katalog src/api/mikrotik-device istnieje"
else
    echo -e "${RED}❌${NC} Katalog src/api/mikrotik-device nie istnieje"
    exit 1
fi

if [ -d "src/services/MIKROTIK" ]; then
    echo -e "${GREEN}✅${NC} Katalog src/services/MIKROTIK istnieje"
else
    echo -e "${RED}❌${NC} Katalog src/services/MIKROTIK nie istnieje"
    exit 1
fi

echo ""
echo "3️⃣  Sprawdzanie zależności..."
echo "-----------------------------"

if [ -f "package.json" ]; then
    echo -e "${GREEN}✅${NC} package.json istnieje"
    
    # Check if routeros-api is installed
    if grep -q "routeros-api" package.json; then
        echo -e "${GREEN}✅${NC} routeros-api w package.json"
    else
        echo -e "${YELLOW}⚠️${NC}  routeros-api nie znaleziony w package.json"
        echo "   Instalowanie..."
        npm install routeros-api --save
    fi
else
    echo -e "${RED}❌${NC} package.json nie istnieje"
    exit 1
fi

echo ""
echo "4️⃣  Sprawdzanie Content Type..."
echo "-------------------------------"

# Check if schema exists
if [ -f "src/api/mikrotik-device/content-types/mikrotik-device/schema.json" ]; then
    echo -e "${GREEN}✅${NC} Schema mikrotik-device istnieje"
    echo "   Sprawdź w panelu admin czy content type jest utworzony"
else
    echo -e "${YELLOW}⚠️${NC}  Schema nie istnieje - content type może nie być utworzony"
    echo "   Utwórz content type przez panel admin lub import"
fi

echo ""
echo "5️⃣  Sprawdzanie konfiguracji Strapi..."
echo "--------------------------------------"

# Check if .env exists
if [ -f ".env" ]; then
    echo -e "${GREEN}✅${NC} Plik .env istnieje"
    
    # Check database config
    if grep -q "DATABASE_CLIENT" .env; then
        echo -e "${GREEN}✅${NC} Konfiguracja bazy danych w .env"
    else
        echo -e "${YELLOW}⚠️${NC}  Brak konfiguracji bazy danych w .env"
    fi
else
    echo -e "${YELLOW}⚠️${NC}  Plik .env nie istnieje"
fi

echo ""
echo "6️⃣  Sprawdzanie statusu Strapi..."
echo "----------------------------------"

# Check if PM2 is running
if command -v pm2 &> /dev/null; then
    echo -e "${GREEN}✅${NC} PM2 zainstalowany"
    
    # Check if strapi process exists
    if pm2 list | grep -q "strapi"; then
        echo -e "${GREEN}✅${NC} Proces Strapi działa w PM2"
        echo ""
        echo "📊 Status PM2:"
        pm2 list | grep strapi || true
    else
        echo -e "${YELLOW}⚠️${NC}  Proces Strapi nie działa w PM2"
        echo "   Uruchom: pm2 start npm --name strapi-isp -- start"
    fi
else
    echo -e "${YELLOW}⚠️${NC}  PM2 nie zainstalowany"
    echo "   Sprawdź czy Strapi działa w inny sposób"
fi

echo ""
echo "7️⃣  Testowanie endpointów..."
echo "-----------------------------"

# Test health endpoint
echo "Testowanie health endpoint..."
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:1337/_health || echo "000")

if [ "$HEALTH_RESPONSE" = "200" ] || [ "$HEALTH_RESPONSE" = "204" ]; then
    echo -e "${GREEN}✅${NC} Strapi odpowiada (status: $HEALTH_RESPONSE)"
else
    echo -e "${RED}❌${NC} Strapi nie odpowiada (status: $HEALTH_RESPONSE)"
    echo "   Upewnij się, że Strapi jest uruchomiony"
fi

# Test content type endpoint
echo "Testowanie content type endpoint..."
CT_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:1337/api/mikrotik-devices || echo "000")

if [ "$CT_RESPONSE" = "200" ]; then
    echo -e "${GREEN}✅${NC} Content type istnieje (status: $CT_RESPONSE)"
elif [ "$CT_RESPONSE" = "404" ]; then
    echo -e "${YELLOW}⚠️${NC}  Content type nie istnieje (status: 404)"
    echo "   Utwórz content type przez panel admin"
else
    echo -e "${YELLOW}⚠️${NC}  Nieoczekiwany status: $CT_RESPONSE"
fi

# Test custom route
echo "Testowanie custom route..."
ROUTE_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:1337/api/mikrotik-devices/1/dhcp-lease-print || echo "000")

if [ "$ROUTE_RESPONSE" = "404" ]; then
    if [ "$CT_RESPONSE" = "404" ]; then
        echo -e "${YELLOW}⚠️${NC}  Route zwraca 404 (content type nie istnieje)"
    else
        echo -e "${YELLOW}⚠️${NC}  Route zwraca 404 (może device nie istnieje lub route nie zarejestrowany)"
        echo "   Zrestartuj Strapi: pm2 restart strapi-isp"
    fi
elif [ "$ROUTE_RESPONSE" = "200" ] || [ "$ROUTE_RESPONSE" = "400" ]; then
    echo -e "${GREEN}✅${NC} Route działa (status: $ROUTE_RESPONSE)"
else
    echo -e "${YELLOW}⚠️${NC}  Route status: $ROUTE_RESPONSE"
fi

echo ""
echo "8️⃣  Podsumowanie i następne kroki..."
echo "------------------------------------"

echo ""
echo "📋 Checklist:"
echo ""

if [ "$FILES_OK" = true ]; then
    echo -e "${GREEN}✅${NC} Wszystkie wymagane pliki istnieją"
else
    echo -e "${RED}❌${NC} Niektóre pliki brakują"
fi

if [ "$CT_RESPONSE" = "200" ]; then
    echo -e "${GREEN}✅${NC} Content type istnieje"
else
    echo -e "${YELLOW}⚠️${NC}  Content type wymaga utworzenia"
    echo "   → Otwórz: http://10.0.222.219:1337/admin"
    echo "   → Content-Type Builder → Utwórz MikroTik Device"
fi

if [ "$ROUTE_RESPONSE" != "404" ] || [ "$CT_RESPONSE" = "200" ]; then
    echo -e "${GREEN}✅${NC} Routes mogą działać (wymagany restart jeśli były zmiany)"
else
    echo -e "${YELLOW}⚠️${NC}  Routes wymagają weryfikacji"
    echo "   → Zrestartuj Strapi: pm2 restart strapi-isp"
    echo "   → Sprawdź logi: pm2 logs strapi-isp --lines 50"
fi

echo ""
echo "🚀 Następne kroki:"
echo ""
echo "1. Jeśli content type nie istnieje:"
echo "   → Otwórz panel admin: http://10.0.222.219:1337/admin"
echo "   → Utwórz content type 'MikroTik Device'"
echo ""
echo "2. Zrestartuj Strapi:"
echo "   pm2 restart strapi-isp"
echo ""
echo "3. Sprawdź logi:"
echo "   pm2 logs strapi-isp --lines 100 | grep -i 'mikrotik\|route'"
echo ""
echo "4. Testuj endpointy:"
echo "   curl http://localhost:1337/api/mikrotik-devices"
echo "   curl http://localhost:1337/api/mikrotik-devices/1/dhcp-lease-print"
echo ""
echo "✅ Skrypt zakończony!"
echo ""


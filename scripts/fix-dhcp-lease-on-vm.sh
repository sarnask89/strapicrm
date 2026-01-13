#!/bin/bash
# Fix DHCP Lease functionality on VM
# Run this on the VM: bash fix-dhcp-lease-on-vm.sh

set -e

echo "🔧 Naprawa funkcji DHCP Lease na VM"
echo "======================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get project directory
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
    exit 1
}

echo ""
echo "1️⃣  Sprawdzanie plików routes..."
echo "-------------------------------"

# Check if routes file exists
ROUTES_FILE="src/api/mikrotik-device/routes/custom-mikrotik-device.js"
if [ -f "$ROUTES_FILE" ]; then
    echo -e "${GREEN}✅${NC} Plik routes istnieje: $ROUTES_FILE"
    
    # Check if route contains dhcp-lease-print
    if grep -q "dhcp-lease-print" "$ROUTES_FILE"; then
        echo -e "${GREEN}✅${NC} Route dhcp-lease-print znaleziony w pliku"
    else
        echo -e "${RED}❌${NC} Route dhcp-lease-print NIE znaleziony w pliku!"
        echo "   Sprawdź zawartość pliku routes"
    fi
else
    echo -e "${RED}❌${NC} Plik routes NIE istnieje: $ROUTES_FILE"
    echo "   Utwórz plik routes przed kontynuowaniem"
    exit 1
fi

echo ""
echo "2️⃣  Sprawdzanie kontrolera..."
echo "----------------------------"

CONTROLLER_FILE="src/api/mikrotik-device/controllers/mikrotik-device.js"
if [ -f "$CONTROLLER_FILE" ]; then
    echo -e "${GREEN}✅${NC} Plik kontrolera istnieje: $CONTROLLER_FILE"
    
    # Check if controller has executeDHCPLeasePrint method
    if grep -q "executeDHCPLeasePrint" "$CONTROLLER_FILE"; then
        echo -e "${GREEN}✅${NC} Metoda executeDHCPLeasePrint znaleziona"
    else
        echo -e "${RED}❌${NC} Metoda executeDHCPLeasePrint NIE znaleziona!"
    fi
else
    echo -e "${RED}❌${NC} Plik kontrolera NIE istnieje: $CONTROLLER_FILE"
    exit 1
fi

echo ""
echo "3️⃣  Sprawdzanie serwisu..."
echo "-------------------------"

SERVICE_FILE="src/services/MIKROTIK/dhcp-leases-service.js"
if [ -f "$SERVICE_FILE" ]; then
    echo -e "${GREEN}✅${NC} Plik serwisu istnieje: $SERVICE_FILE"
else
    echo -e "${YELLOW}⚠️${NC}  Plik serwisu NIE istnieje: $SERVICE_FILE"
    echo "   Sprawdź czy ścieżka jest poprawna"
fi

echo ""
echo "4️⃣  Sprawdzanie content type w bazie..."
echo "--------------------------------------"

# Check if schema exists
SCHEMA_FILE="src/api/mikrotik-device/content-types/mikrotik-device/schema.json"
if [ -f "$SCHEMA_FILE" ]; then
    echo -e "${GREEN}✅${NC} Schema istnieje: $SCHEMA_FILE"
    
    # Try to read API ID from schema
    if command -v jq &> /dev/null; then
        API_SINGULAR=$(jq -r '.info.singularName' "$SCHEMA_FILE" 2>/dev/null || echo "")
        API_PLURAL=$(jq -r '.info.pluralName' "$SCHEMA_FILE" 2>/dev/null || echo "")
        if [ -n "$API_SINGULAR" ] && [ "$API_SINGULAR" != "null" ]; then
            echo "   API ID (singular): $API_SINGULAR"
            echo "   API ID (plural): $API_PLURAL"
        fi
    fi
else
    echo -e "${YELLOW}⚠️${NC}  Schema nie istnieje: $SCHEMA_FILE"
    echo "   Content type może nie być utworzony"
fi

echo ""
echo "5️⃣  Sprawdzanie statusu Strapi..."
echo "--------------------------------"

# Check if Strapi is running
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:1337/_health 2>/dev/null || echo "000")

if [ "$HEALTH_RESPONSE" = "200" ] || [ "$HEALTH_RESPONSE" = "204" ]; then
    echo -e "${GREEN}✅${NC} Strapi odpowiada (status: $HEALTH_RESPONSE)"
    
    # Check if content type is accessible
    CT_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:1337/api/mikrotik-devices 2>/dev/null || echo "000")
    
    if [ "$CT_RESPONSE" = "200" ]; then
        echo -e "${GREEN}✅${NC} Content type dostępny przez API (status: $CT_RESPONSE)"
    elif [ "$CT_RESPONSE" = "404" ]; then
        echo -e "${RED}❌${NC} Content type NIE dostępny przez API (status: 404)"
        echo ""
        echo "   🔍 Możliwe przyczyny:"
        echo "   1. Content type nie jest utworzony w bazie danych"
        echo "   2. Content type nie jest opublikowany"
        echo "   3. API ID nie pasuje do schema"
        echo ""
        echo "   💡 Rozwiązanie:"
        echo "   1. Otwórz panel admin: http://10.0.222.219:1337/admin"
        echo "   2. Przejdź do Content-Type Builder"
        echo "   3. Sprawdź czy 'MikroTik Device' istnieje"
        echo "   4. Jeśli nie istnieje, utwórz go zgodnie z schema.json"
        echo "   5. Upewnij się, że API ID to: mikrotik-device (singular) i mikrotik-devices (plural)"
    else
        echo -e "${YELLOW}⚠️${NC}  Content type status: $CT_RESPONSE"
    fi
else
    echo -e "${RED}❌${NC} Strapi NIE odpowiada (status: $HEALTH_RESPONSE)"
    echo "   Uruchom Strapi przed kontynuowaniem"
    exit 1
fi

echo ""
echo "6️⃣  Sprawdzanie logów Strapi..."
echo "-------------------------------"

# Check if PM2 is running
if command -v pm2 &> /dev/null; then
    if pm2 list | grep -q "strapi"; then
        echo -e "${GREEN}✅${NC} Strapi działa w PM2"
        echo ""
        echo "📋 Ostatnie logi (szukanie 'mikrotik' i 'route'):"
        pm2 logs strapi-isp --lines 50 --nostream 2>/dev/null | grep -i "mikrotik\|route" | tail -10 || echo "   Brak logów związanych z mikrotik/route"
    else
        echo -e "${YELLOW}⚠️${NC}  Strapi nie działa w PM2"
    fi
else
    echo -e "${YELLOW}⚠️${NC}  PM2 nie zainstalowany"
    echo "   Sprawdź logi Strapi w inny sposób"
fi

echo ""
echo "7️⃣  Rekomendowane działania..."
echo "-------------------------------"
echo ""

if [ "$CT_RESPONSE" = "404" ]; then
    echo -e "${YELLOW}⚠️${NC}  GŁÓWNY PROBLEM: Content type nie jest dostępny przez API"
    echo ""
    echo "📋 KROK PO KROKU - Naprawa:"
    echo ""
    echo "1. Otwórz panel admin Strapi:"
    echo "   http://10.0.222.219:1337/admin"
    echo ""
    echo "2. Sprawdź Content-Type Builder:"
    echo "   - Czy 'MikroTik Device' istnieje?"
    echo "   - Jeśli NIE, utwórz nowy collection type:"
    echo "     * Display name: MikroTik Device"
    echo "     * API ID (singular): mikrotik-device"
    echo "     * API ID (plural): mikrotik-devices"
    echo ""
    echo "3. Dodaj pola zgodnie z schema.json:"
    echo "   - deviceName (Text)"
    echo "   - ipAddress (Text)"
    echo "   - username (Text)"
    echo "   - password (Text, private)"
    echo "   - platform (Text, enum: x86, mipsbe, etc.)"
    echo "   - status (Text)"
    echo "   - apiPort (Number, default: 8728)"
    echo ""
    echo "4. Zapisz i opublikuj content type"
    echo ""
    echo "5. Zrestartuj Strapi:"
    if command -v pm2 &> /dev/null; then
        echo "   pm2 restart strapi-isp"
    else
        echo "   (Zatrzymaj i uruchom ponownie proces Strapi)"
    fi
    echo ""
    echo "6. Sprawdź czy działa:"
    echo "   curl http://localhost:1337/api/mikrotik-devices"
    echo ""
else
    echo -e "${GREEN}✅${NC} Content type jest dostępny"
    echo ""
    echo "📋 Jeśli routes nadal nie działają:"
    echo ""
    echo "1. Zrestartuj Strapi:"
    if command -v pm2 &> /dev/null; then
        echo "   pm2 restart strapi-isp"
    else
        echo "   (Zatrzymaj i uruchom ponownie proces Strapi)"
    fi
    echo ""
    echo "2. Sprawdź logi podczas startu:"
    echo "   pm2 logs strapi-isp --lines 100 | grep -i 'route\|mikrotik'"
    echo ""
    echo "3. Sprawdź czy routes są rejestrowane:"
    echo "   curl http://localhost:1337/api/mikrotik-devices/1/dhcp-lease-print"
    echo ""
fi

echo ""
echo "✅ Diagnostyka zakończona!"
echo ""


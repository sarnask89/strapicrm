#!/bin/bash
# Skrypt testowy dla funkcji DHCP Lease Print na VM
# Usage: ./test-dhcp-lease-print-vm.sh <device_id> [status] [server]

if [ -z "$1" ]; then
    echo "❌ Błąd: Podaj ID urządzenia"
    echo ""
    echo "Użycie:"
    echo "  ./test-dhcp-lease-print-vm.sh <device_id> [status] [server]"
    echo ""
    echo "Przykłady:"
    echo "  ./test-dhcp-lease-print-vm.sh 1"
    echo "  ./test-dhcp-lease-print-vm.sh 1 bound"
    echo "  ./test-dhcp-lease-print-vm.sh 1 bound dhcp1"
    exit 1
fi

DEVICE_ID=$1
STATUS_FILTER=$2
SERVER_FILTER=$3

# Konfiguracja
STRAPI_URL="${STRAPI_URL:-http://localhost:1337}"
API_TOKEN="${STRAPI_API_TOKEN:-}"

# Buduj URL
URL="${STRAPI_URL}/api/mikrotik-devices/${DEVICE_ID}/dhcp-lease-print"
if [ -n "$STATUS_FILTER" ]; then
    URL="${URL}?status=${STATUS_FILTER}"
    if [ -n "$SERVER_FILTER" ]; then
        URL="${URL}&server=${SERVER_FILTER}"
    fi
elif [ -n "$SERVER_FILTER" ]; then
    URL="${URL}?server=${SERVER_FILTER}"
fi

echo "🧪 Testowanie funkcji /ip/dhcp-server/lease/print"
echo ""
echo "📱 Urządzenie ID: ${DEVICE_ID}"
if [ -n "$STATUS_FILTER" ]; then
    echo "🔍 Filtr status: ${STATUS_FILTER}"
fi
if [ -n "$SERVER_FILTER" ]; then
    echo "🔍 Filtr serwer: ${SERVER_FILTER}"
fi
echo "🌐 URL: ${URL}"
echo ""

# Wykonaj żądanie
if [ -n "$API_TOKEN" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer ${API_TOKEN}" -H "Content-Type: application/json" "${URL}")
else
    RESPONSE=$(curl -s -w "\n%{http_code}" -H "Content-Type: application/json" "${URL}")
fi

# Rozdziel odpowiedź i kod HTTP
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

echo "📊 Status HTTP: ${HTTP_CODE}"
echo ""

# Sprawdź odpowiedź
if [ "$HTTP_CODE" -ge 200 ] && [ "$HTTP_CODE" -lt 300 ]; then
    echo "✅ SUKCES!"
    echo ""
    
    # Wyświetl odpowiedź w czytelnej formie
    echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
    
    # Wyświetl statystyki jeśli dostępne
    if echo "$BODY" | jq -e '.data.statistics' > /dev/null 2>&1; then
        echo ""
        echo "📊 Statystyki:"
        echo "$BODY" | jq -r '.data.statistics | "   - Całkowita liczba: \(.total)\n   - Aktywne (bound): \(.bound)\n   - Wygasłe (expired): \(.expired)\n   - Wyłączone (disabled): \(.disabled)\n   - Zablokowane (blocked): \(.blocked)\n   - Aktywne (active): \(.active)"'
    fi
    
    # Wyświetl liczbę dzierżaw
    LEASE_COUNT=$(echo "$BODY" | jq -r '.data.leases | length' 2>/dev/null || echo "0")
    if [ "$LEASE_COUNT" -gt 0 ]; then
        echo ""
        echo "📋 Znaleziono ${LEASE_COUNT} dzierżaw DHCP"
        echo ""
        echo "Przykładowe dzierżawy (pierwsze 3):"
        echo "$BODY" | jq -r '.data.leases[0:3] | .[] | "   \(.address // "N/A") - \(.macAddress // "N/A")\n      Host: \(.hostName // "N/A")\n      Status: \(.status // "N/A")\n"'
    fi
else
    echo "❌ BŁĄD HTTP!"
    echo ""
    echo "Odpowiedź:"
    echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
fi


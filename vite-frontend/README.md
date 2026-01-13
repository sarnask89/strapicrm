# Strapi CRM - Vite Frontend

Nowoczesny frontend React + Vite dla systemu CRM opartego o Strapi.

## 🚀 Funkcje

- **Dashboard** - przegląd statystyk i szybkie akcje
- **Klienci** - zarządzanie klientami (CRUD)
- **Urządzenia** - zarządzanie urządzeniami sieciowymi
- **Abonamenty** - zarządzanie subskrypcjami
- **Faktury** - przegląd faktur
- **Sieci IP** - zarządzanie sieciami i VLAN
- **Zgłoszenia** - system ticketów wsparcia

## 🛠️ Technologie

- **React 18** - UI framework
- **Vite 5** - build tool
- **Tailwind CSS 3** - styling
- **Framer Motion** - animacje
- **Lucide React** - ikony
- **Axios** - HTTP client
- **React Router 6** - routing

## 📦 Instalacja

```bash
# Instalacja zależności
npm install

# Uruchomienie w trybie deweloperskim
npm run dev

# Build produkcyjny
npm run build

# Podgląd buildu
npm run preview
```

## ⚙️ Konfiguracja

Skopiuj `.env.example` do `.env` i ustaw zmienne:

```env
# URL do backendu Strapi
VITE_API_URL=http://10.0.222.219:1337

# Token API (opcjonalnie)
VITE_API_TOKEN=your-token-here
```

## 🎨 Estetyka

Frontend wykorzystuje cyberpunk-inspired design z:
- Ciemnym motywem (dark mode only)
- Neonowymi akcentami (teal/magenta)
- Glassmorphism effects
- Płynnymi animacjami

### Paleta kolorów

- **Primary**: Teal (#14b8a6)
- **Accent**: Magenta (#d946ef)
- **Background**: Dark Blue (#0f172a)
- **Cards**: Semi-transparent glass

### Czcionki

- **Display**: Orbitron (nagłówki)
- **Body**: IBM Plex Sans (tekst)
- **Mono**: JetBrains Mono (kod/dane)

## 📁 Struktura

```
vite-frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   └── Layout.jsx
│   ├── config/
│   │   └── api.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Customers.jsx
│   │   ├── Devices.jsx
│   │   ├── Subscriptions.jsx
│   │   ├── Invoices.jsx
│   │   ├── IPNetworks.jsx
│   │   └── SupportTickets.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🔗 Integracja ze Strapi

Frontend łączy się z backendem Strapi na porcie 1337. Wymagane endpointy API:

- `GET/POST /api/customers`
- `GET/POST /api/devices`
- `GET/POST /api/subscriptions`
- `GET /api/invoices`
- `GET/POST /api/networks`
- `GET/POST /api/support-tickets`
- `GET /api/tariffs`

## 🚢 Deploy

### Na VM (port 5174)

```bash
# Build
npm run build

# Skopiuj dist/ na serwer
scp -r dist/* user@server:/var/www/vite-frontend/

# Lub uruchom w trybie dev na VM
npm run dev -- --host 0.0.0.0
```

### Docker

```dockerfile
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

## 📝 Licencja

MIT












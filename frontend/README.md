# CRM Frontend Application

A modern React-based CRM dashboard application connected to Strapi API endpoints.

## Features

- 📊 Dashboard with statistics
- 👥 Customer management
- 💻 Device management
- 💳 Subscription management
- 📄 Invoice management
- 🎫 Support ticket management
- 🎨 Modern, responsive UI with Tailwind CSS
- 🔄 Real-time API integration

## Installation

```bash
cd frontend
npm install
```

## Development

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Build

```bash
npm run build
```

## Configuration

Update the API URL in `src/config/api.js` if your Strapi instance is running on a different address.

## API Permissions

Make sure to configure API permissions in Strapi admin panel:
1. Go to Settings → Users & Permissions Plugin → Roles
2. Select "Public" role
3. Enable permissions (find, findOne, create, update, delete) for:
   - customers
   - devices
   - subscriptions
   - invoices
   - support-tickets

## Tech Stack

- React 18
- React Router
- Vite
- Tailwind CSS
- Axios
- Lucide React (Icons)


# Quick Start Guide

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Features

✅ **Dashboard** - Overview with statistics  
✅ **Customers** - Customer management with search  
✅ **Devices** - Device listing and management  
✅ **Subscriptions** - Subscription overview  
✅ **Invoices** - Invoice management  
✅ **Support Tickets** - Support ticket tracking  

## API Configuration

The application is configured to connect to:
- **Strapi API**: `http://10.0.222.219:1337/api`

To change the API URL, edit `src/config/api.js`

## Important: Configure API Permissions

Before using the application, configure permissions in Strapi:

1. Go to Strapi Admin: `http://10.0.222.219:1337/admin`
2. Navigate to: **Settings → Users & Permissions Plugin → Roles**
3. Select **"Public"** role
4. Enable the following permissions for each content type:
   - ✅ **find** (GET /api/{content-type})
   - ✅ **findOne** (GET /api/{content-type}/{id})
   - ✅ **create** (POST /api/{content-type})
   - ✅ **update** (PUT /api/{content-type}/{id})
   - ✅ **delete** (DELETE /api/{content-type}/{id})

Content types to configure:
- customers
- devices
- subscriptions
- invoices
- support-tickets

5. Click **"Save"**

## Troubleshooting

### "403 Forbidden" errors
- Make sure API permissions are configured in Strapi admin panel
- Check that Strapi is running on `http://10.0.222.219:1337`

### "Network Error" or "Connection Refused"
- Verify Strapi is running: `curl http://10.0.222.219:1337/api/customers`
- Check firewall settings
- Verify the API URL in `src/config/api.js`

### No data showing
- Check browser console for errors
- Verify API permissions are enabled
- Test API directly: `curl http://10.0.222.219:1337/api/customers`


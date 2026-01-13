# Simple Frontend for Strapi CRM Backend

A minimal vanilla JavaScript frontend for the Strapi CRM backend. No build step required - just open `index.html` in a browser.

## Location

This frontend is located at: `strapi-crm-cp/simple-frontend/`

It's placed next to the existing frontends:
- `strapi-crm-cp/frontend/` - Vite + React frontend
- `strapi-crm-cp/simple-frontend/` - This vanilla JS frontend (no build required)

## Features

- ✅ Customer management (list, create, edit, delete)
- ✅ Device management (list, status, bandwidth)
- ✅ Subscription management
- ✅ Invoice management
- ✅ Support ticket management
- ✅ JWT authentication
- ✅ Responsive design
- ✅ No build step required

## Quick Start

1. **Open in Browser**
   - Simply open `index.html` in a web browser
   - Or use a local server:
     ```bash
     # Python
     python -m http.server 8000
     
     # Node.js
     npx http-server
     
     # PHP
     php -S localhost:8000
     ```

2. **API Configuration**
   - The frontend automatically detects if running on localhost
   - If on localhost: uses `http://localhost:1337`
   - Otherwise: uses `http://10.0.222.219:1337` (VM)
   - To change manually, edit `js/config.js`

3. **Login**
   - Use your Strapi admin credentials
   - Or create a user via Strapi admin panel

## File Structure

```
simple-frontend/
├── index.html          # Main HTML file
├── css/
│   └── styles.css     # All styling
├── js/
│   ├── config.js      # Configuration (API URLs, etc.)
│   ├── api.js         # API utility functions
│   ├── auth.js        # Authentication functions
│   └── app.js         # Main application logic
└── README.md          # This file
```

## API Endpoints Used

- `POST /api/auth/local` - Login
- `GET /api/customers` - List customers
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/devices` - List devices
- `GET /api/devices/:id/status` - Get device status (requires auth)
- `GET /api/devices/:id/bandwidth` - Get device bandwidth (requires auth)
- `GET /api/subscriptions` - List subscriptions
- `GET /api/invoices` - List invoices
- `GET /api/support-tickets` - List support tickets

## Customization

### Adding New Features

1. **Add new API function** in `js/api.js`:
   ```javascript
   async function fetchNewData() {
       return apiGet(CONFIG.ENDPOINTS.newEndpoint);
   }
   ```

2. **Add UI section** in `index.html`:
   ```html
   <section id="new-section" class="content-section">
       <h2>New Section</h2>
       <div id="new-list"></div>
   </section>
   ```

3. **Add load function** in `js/app.js`:
   ```javascript
   async function loadNewData() {
       const data = await fetchNewData();
       // Render data
   }
   ```

### Styling

All styles are in `css/styles.css`. Modify as needed.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## Notes

- This is a simple implementation - no framework required
- Authentication tokens are stored in localStorage
- All API calls use fetch API (modern browsers only)
- For production, consider adding error boundaries and better error handling

## Troubleshooting

### CORS Errors
If you see CORS errors, make sure Strapi CORS is configured to allow your frontend origin:
- Strapi config: `config/middlewares.ts`
- Add your frontend URL to `origin` array

### Authentication Issues
- Make sure you're logged in
- Check that JWT token is stored in localStorage
- Verify Strapi authentication is working

### API Errors
- Check browser console for error messages
- Verify API URL in `config.js`
- Make sure Strapi backend is running

## Comparison with Other Frontends

- **Vite + React** (`frontend/`): More features, requires build step, uses React
- **Simple Frontend** (`simple-frontend/`): Basic features, no build step, vanilla JS

Choose based on your needs:
- Use **simple-frontend** for quick testing, simple dashboards, or when you don't want a build step
- Use **frontend** (Vite + React) for more complex features, better UX, or if you prefer React


// Configuration
const CONFIG = {
    // API Base URL - defaults to VM, can be changed to localhost for local development
    API_URL: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
        ? 'http://localhost:1337'
        : 'http://10.0.222.219:1337',
    
    // API Endpoints
    ENDPOINTS: {
        auth: {
            login: '/api/auth/local',
            register: '/api/auth/local/register',
        },
        customers: '/api/customers',
        devices: '/api/devices',
        subscriptions: '/api/subscriptions',
        invoices: '/api/invoices',
        supportTickets: '/api/support-tickets',
        mikrotikDevices: '/api/mikrotik-devices',
        dasanDevices: '/api/dasan-devices',
        remoteCommands: '/api/remote-commands',
    },
    
    // Storage keys
    STORAGE_KEYS: {
        token: 'strapi_jwt_token',
        user: 'strapi_user',
    },
};


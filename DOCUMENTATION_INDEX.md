# Documentation Index

Complete documentation for Strapi CRM project.

## Main Documentation

📖 **[COMPREHENSIVE_DOCUMENTATION.md](./COMPREHENSIVE_DOCUMENTATION.md)** - Complete system documentation

**Includes**:
- ✅ All content types and schemas (21 content types documented)
- ✅ All API endpoints (CRUD + custom routes)
- ✅ Services and business logic
- ✅ Frontend functions and components
- ✅ Database structure and relationships
- ✅ Complete deployment guide
- ✅ Configuration details
- ✅ Troubleshooting guide

## Quick Reference Guides

### Deployment
- **[DEPLOY_TO_VM.md](./DEPLOY_TO_VM.md)** - VM deployment guide
- **[QUICK_START.md](./QUICK_START.md)** - Quick start guide
- **[.cursor/REMOTE_DEPLOYMENT_EXTENSIONS_RESEARCH.md](../.cursor/REMOTE_DEPLOYMENT_EXTENSIONS_RESEARCH.md)** - Remote deployment extensions

### Content Types
- **[SZKIELET_COLLECTION_DOCUMENTATION.md](./SZKIELET_COLLECTION_DOCUMENTATION.md)** - Szkielet collection detailed docs
- **[CREATE_CONTENT_TYPES_GUIDE.md](./CREATE_CONTENT_TYPES_GUIDE.md)** - Content type creation guide

### Configuration
- **[STRAPI_WORKSPACE_DEFAULTS.md](./STRAPI_WORKSPACE_DEFAULTS.md)** - Workspace defaults and guidelines
- **[.cursorrules](../.cursorrules)** - Cursor workspace rules

## Documentation Statistics

- **Content Types Documented**: 21
- **API Endpoints Documented**: 50+ (CRUD + custom)
- **Services Documented**: 10+ microservices
- **Frontend Pages**: 6 pages documented
- **Total Documentation Size**: ~33KB

## Quick Links

### API Endpoints

**Main Collections**:
- `/api/customers` - Customer management
- `/api/subscriptions` - Subscription management
- `/api/devices` - Device management
- `/api/invoices` - Invoice management
- `/api/mikrotik-devices` - MikroTik device management
- `/api/remote-commands` - Remote command execution
- `/api/support-tickets` - Support ticket management
- `/api/szkielets` - Infrastructure devices (UKE)

### Custom Endpoints

**Device Management**:
- `GET /api/devices/:id/status` - Check device status
- `GET /api/devices/:id/bandwidth` - Monitor bandwidth
- `GET /api/devices/:id/health` - Service health check

**Subscription Management**:
- `POST /api/subscriptions/:id/activate` - Activate subscription
- `POST /api/subscriptions/:id/deactivate` - Deactivate subscription
- `POST /api/subscriptions/:id/modify` - Modify subscription plan

**Invoice Management**:
- `POST /api/invoices/generate` - Generate invoice
- `POST /api/invoices/:id/process-payment` - Process payment
- `GET /api/invoices/customer/:customerId/outstanding` - Outstanding balance

**MikroTik Device**:
- `GET /api/mikrotik-devices/:id/bridge-hosts` - List bridge hosts
- `GET /api/mikrotik-devices/:id/dhcp-leases` - List DHCP leases
- `POST /api/mikrotik-devices/:id/ping` - Ping from device
- `POST /api/mikrotik-devices/:id/arp-ping` - ARP ping
- `POST /api/mikrotik-devices/:id/generate-radius-config` - Generate RADIUS config

**Remote Commands**:
- `POST /api/remote-commands/:id/execute` - Execute remote command

## Deployment Quick Start

1. **Setup Environment**:
   ```bash
   cd strapi-crm-cp
   npm install
   ```

2. **Configure**:
   - Copy `.env.example` to `.env`
   - Generate secrets (APP_KEYS, JWT_SECRET, etc.)
   - Configure database

3. **Start Development**:
   ```bash
   npm run develop
   ```

4. **Deploy to VM**:
   - Use SFTP extension for file sync
   - Or use `SYNC_TO_VM.ps1` script
   - SSH to VM and run deployment script

See **[COMPREHENSIVE_DOCUMENTATION.md](./COMPREHENSIVE_DOCUMENTATION.md)** for complete details.

## Getting Help

1. Check **[COMPREHENSIVE_DOCUMENTATION.md](./COMPREHENSIVE_DOCUMENTATION.md)** - Most detailed
2. Check **[Troubleshooting section](./COMPREHENSIVE_DOCUMENTATION.md#troubleshooting)** in main docs
3. Review Strapi official docs: https://docs.strapi.io
4. Check existing documentation files in project root

---

**Last Updated**: 2025-01-XX  
**Documentation Version**: 1.0.0


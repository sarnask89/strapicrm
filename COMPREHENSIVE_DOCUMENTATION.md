# Strapi CRM - Comprehensive Documentation

**Version**: 0.1.0  
**Last Updated**: 2025-01-XX  
**Strapi Version**: 5.33.0  
**Node.js Version**: 20.x (required)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Content Types & Collections](#content-types--collections)
4. [API Endpoints](#api-endpoints)
5. [Services & Business Logic](#services--business-logic)
6. [Frontend Functions](#frontend-functions)
7. [Database Structure](#database-structure)
8. [Deployment Guide](#deployment-guide)
9. [Configuration](#configuration)
10. [Troubleshooting](#troubleshooting)

---

## Project Overview

### Description

Strapi CRM is a comprehensive Customer Relationship Management and ISP (Internet Service Provider) management system built on Strapi 5.x. It manages customers, subscriptions, devices, invoices, network equipment (MikroTik, DASAN), and provides network monitoring, provisioning, and billing capabilities.

### Key Features

- **Customer Management**: Complete CRM functionality with customer profiles
- **Subscription Management**: Service plans, bandwidth, billing cycles
- **Device Management**: Customer devices, network equipment (MikroTik, DASAN)
- **Invoice & Billing**: Invoice generation, payment processing, outstanding balance tracking
- **Network Management**: MikroTik device integration, remote commands, monitoring
- **Support Tickets**: Customer support ticket system
- **UKE Reporting**: Infrastructure reporting for Polish regulator (UKE)
- **Address Dictionaries**: Integration with GUS and UKE address databases

### Technology Stack

**Backend**:
- Strapi 5.33.0
- Node.js 20.x
- SQLite (default) or PostgreSQL
- RouterOS API (for MikroTik)
- SSH2 (for remote device management)

**Frontend**:
- React 18.2.0
- Vite 5.0.8
- React Router 6.20.0
- Axios 1.6.2
- TailwindCSS 3.3.6
- Recharts 2.10.3 (for charts)

---

## Architecture

### Directory Structure

```
strapi-crm-cp/
├── src/
│   ├── api/                    # API endpoints, controllers, services
│   │   ├── customer/
│   │   ├── subscription/
│   │   ├── device/
│   │   ├── invoice/
│   │   ├── mikrotik-device/
│   │   ├── remote-command/
│   │   ├── support-ticket/
│   │   └── ... (other APIs)
│   ├── config/                 # Strapi configuration
│   ├── policies/               # Custom policies (auth, admin)
│   └── services/               # Shared services
│       ├── MICROSERVICES/      # Billing, provisioning, monitoring, etc.
│       └── MIKROTIK/           # MikroTik-specific services
├── frontend/                   # React frontend application
│   ├── src/
│   │   ├── pages/             # Page components
│   │   ├── components/        # Reusable components
│   │   └── config/            # API configuration
│   └── package.json
├── config/                     # Strapi config files
├── database/                   # Database files (SQLite)
├── public/                     # Public assets
└── package.json
```

### API Architecture

Strapi follows a standard MVC-like pattern:
- **Content Types** (`schema.json`): Define data structure
- **Controllers**: Handle HTTP requests/responses
- **Services**: Business logic
- **Routes**: Define API endpoints (auto-generated + custom)

---

## Content Types & Collections

Strapi uses **Content Types** (equivalent to database collections/tables). Each content type has:
- A schema definition (`schema.json`)
- Auto-generated CRUD routes
- Optional custom routes
- Controllers and services

### 1. Customer (`api::customer.customer`)

**Collection Name**: `customers`  
**Display Name**: Klienci  
**Schema**: `src/api/customer/content-types/customer/schema.json`

#### Attributes

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| `customerId` | string | ✅ | ✅ | Unique customer identifier |
| `firstName` | string | ✅ | ❌ | Customer first name (i18n) |
| `lastName` | string | ✅ | ❌ | Customer last name (i18n) |
| `email` | email | ✅ | ✅ | Customer email address |
| `phone` | string | ❌ | ❌ | Phone number (i18n) |
| `address` | text | ❌ | ❌ | Street address (i18n) |
| `city` | string | ❌ | ❌ | City (i18n) |
| `postalCode` | string | ❌ | ❌ | Postal/ZIP code (i18n) |
| `terc` | string | ❌ | ❌ | TERC code (for UKE reporting) |
| `simc` | string | ❌ | ❌ | SIMC code (for UKE reporting) |
| `ulic` | string | ❌ | ❌ | ULIC code (for UKE reporting) |
| `accountStatus` | enumeration | ❌ | ❌ | Status: `active`, `suspended`, `cancelled`, `pending` (default: `pending`) |
| `registrationDate` | date | ❌ | ❌ | Customer registration date |
| `subscriptions` | relation | ❌ | ❌ | One-to-many: Subscriptions |
| `devices` | relation | ❌ | ❌ | One-to-many: Devices |
| `invoices` | relation | ❌ | ❌ | One-to-many: Invoices |
| `supportTickets` | relation | ❌ | ❌ | One-to-many: Support Tickets |

#### API Endpoints

**Base URL**: `/api/customers`

- `GET /api/customers` - List all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

---

### 2. Subscription (`api::subscription.subscription`)

**Collection Name**: `subscriptions`  
**Display Name**: Subscriptions  
**Schema**: `src/api/subscription/content-types/subscription/schema.json`

#### Attributes

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| `planName` | string | ✅ | ❌ | Service plan name |
| `bandwidthDown` | integer | ✅ | ❌ | Download bandwidth (Mbps) |
| `bandwidthUp` | integer | ✅ | ❌ | Upload bandwidth (Mbps) |
| `price` | decimal | ✅ | ❌ | Monthly price |
| `currency` | string | ❌ | ❌ | Currency code (default: `PLN`) |
| `billingCycle` | enumeration | ❌ | ❌ | `monthly`, `quarterly`, `yearly` (default: `monthly`) |
| `startDate` | date | ✅ | ❌ | Subscription start date |
| `endDate` | date | ❌ | ❌ | Subscription end date |
| `renewalDate` | date | ❌ | ❌ | Next renewal date |
| `customer` | relation | ❌ | ❌ | Many-to-one: Customer |
| `devices` | relation | ❌ | ❌ | One-to-many: Devices |
| `invoices` | relation | ❌ | ❌ | One-to-many: Invoices |

#### API Endpoints

**Base URL**: `/api/subscriptions`

**Standard CRUD**:
- `GET /api/subscriptions` - List all subscriptions
- `GET /api/subscriptions/:id` - Get subscription by ID
- `POST /api/subscriptions` - Create subscription
- `PUT /api/subscriptions/:id` - Update subscription
- `DELETE /api/subscriptions/:id` - Delete subscription

**Custom Routes** (`custom-subscription.js`):
- `POST /api/subscriptions/:id/activate` - Activate subscription
- `POST /api/subscriptions/:id/deactivate` - Deactivate subscription
- `POST /api/subscriptions/:id/modify` - Modify subscription plan

---

### 3. Device (`api::device.device`)

**Collection Name**: `devices`  
**Display Name**: Devices  
**Schema**: `src/api/device/content-types/device/schema.json`

#### Attributes

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| `deviceId` | string | ❌ | ✅ | Unique device identifier |
| `hostname` | string | ❌ | ❌ | Device hostname |
| `deviceType` | enumeration | ❌ | ❌ | `PC`, `Router`, `Dekoder`, `GPON`, `Switch`, `Access Point`, `Other` |
| `macAddress` | string | ❌ | ❌ | MAC address |
| `ipAddress` | string | ❌ | ❌ | IPv4 address |
| `ipv6Address` | string | ❌ | ❌ | IPv6 address |
| `location` | string | ❌ | ❌ | Physical location |
| `installationDate` | date | ❌ | ❌ | Installation date |
| `lastSeen` | datetime | ❌ | ❌ | Last seen timestamp |
| `status` | enumeration | ❌ | ❌ | `online`, `offline`, `maintenance`, `unknown` |
| `subscription` | relation | ❌ | ❌ | Many-to-one: Subscription |
| `customer` | relation | ❌ | ❌ | Many-to-one: Customer |
| `mikrotikDevice` | relation | ❌ | ❌ | Many-to-one: MikroTik Device |
| `dasanDevice` | relation | ❌ | ❌ | Many-to-one: DASAN Device |

#### API Endpoints

**Base URL**: `/api/devices`

**Standard CRUD**:
- `GET /api/devices` - List all devices
- `GET /api/devices/:id` - Get device by ID
- `POST /api/devices` - Create device
- `PUT /api/devices/:id` - Update device
- `DELETE /api/devices/:id` - Delete device

**Custom Routes** (`custom-device.js`):
- `GET /api/devices/:id/status` - Check device status
- `GET /api/devices/:id/bandwidth` - Monitor device bandwidth
- `GET /api/devices/:id/health` - Check device health/service status

---

### 4. Invoice (`api::invoice.invoice`)

**Collection Name**: `invoices`  
**Display Name**: Invoices  
**Schema**: `src/api/invoice/content-types/invoice/schema.json`

#### Attributes

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| `invoiceNumber` | string | ✅ | ✅ | Unique invoice number |
| `amount` | decimal | ✅ | ❌ | Invoice amount |
| `currency` | string | ❌ | ❌ | Currency code (default: `PLN`) |
| `issueDate` | date | ✅ | ❌ | Invoice issue date |
| `dueDate` | date | ✅ | ❌ | Payment due date |
| `paidDate` | date | ❌ | ❌ | Payment date (if paid) |
| `items` | json | ❌ | ❌ | Invoice line items (JSON) |
| `notes` | text | ❌ | ❌ | Additional notes |
| `customer` | relation | ❌ | ❌ | Many-to-one: Customer |
| `subscription` | relation | ❌ | ❌ | Many-to-one: Subscription |

#### API Endpoints

**Base URL**: `/api/invoices`

**Standard CRUD**:
- `GET /api/invoices` - List all invoices
- `GET /api/invoices/:id` - Get invoice by ID
- `POST /api/invoices` - Create invoice
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

**Custom Routes** (`custom-invoice.js`):
- `POST /api/invoices/generate` - Generate invoice for subscription
- `POST /api/invoices/:id/process-payment` - Process payment for invoice
- `GET /api/invoices/customer/:customerId/outstanding` - Get customer's outstanding balance

---

### 5. MikroTik Device (`api::mikrotik-device.mikrotik-device`)

**Collection Name**: `mikrotik_devices`  
**Display Name**: Mikrotik-devices  
**Schema**: `src/api/mikrotik-device/content-types/mikrotik-device/schema.json`

#### Attributes

| Field | Type | Required | Unique | Description |
|-------|------|----------|--------|-------------|
| `deviceName` | string | ✅ | ❌ | Device name |
| `ipAddress` | string | ✅ | ❌ | RouterOS IP address |
| `username` | string | ✅ | ❌ | RouterOS API username |
| `password` | password | ✅ | ❌ | RouterOS API password (private) |
| `apiPort` | integer | ❌ | ❌ | RouterOS API port (default: 8728) |
| `httpsPort` | integer | ❌ | ❌ | HTTPS port (default: 443) |
| `deviceType` | enumeration | ❌ | ❌ | `Router`, `Switch`, `Access Point`, `CAP`, `CCR` |
| `model` | string | ❌ | ❌ | Device model |
| `firmwareVersion` | string | ❌ | ❌ | RouterOS version |
| `location` | string | ❌ | ❌ | Physical location |
| `latitude` | decimal | ❌ | ❌ | GPS latitude |
| `longitude` | decimal | ❌ | ❌ | GPS longitude |
| `lastChecked` | datetime | ❌ | ❌ | Last connection check |
| `snmpCommunity` | string | ❌ | ❌ | SNMP community (default: `public`) |
| `snmpPort` | integer | ❌ | ❌ | SNMP port (default: 161) |
| `snmpVersion` | enumeration | ❌ | ❌ | `v1`, `v2c` (default: `v2c`) |
| `commands` | relation | ❌ | ❌ | One-to-many: Remote Commands |
| `devices` | relation | ❌ | ❌ | One-to-many: Customer Devices |

#### API Endpoints

**Base URL**: `/api/mikrotik-devices`

**Standard CRUD**:
- `GET /api/mikrotik-devices` - List all MikroTik devices
- `GET /api/mikrotik-devices/:id` - Get MikroTik device by ID
- `POST /api/mikrotik-devices` - Create MikroTik device
- `PUT /api/mikrotik-devices/:id` - Update MikroTik device
- `DELETE /api/mikrotik-devices/:id` - Delete MikroTik device

**Custom Routes** (`custom-mikrotik-device.js`):
- `GET /api/mikrotik-devices/:id/bridge-hosts` - List bridge hosts
- `GET /api/mikrotik-devices/:id/dhcp-leases` - List DHCP leases
- `GET /api/mikrotik-devices/:id/dhcp-lease-print` - Execute DHCP lease print command
- `POST /api/mikrotik-devices/:id/ping` - Ping from device
- `POST /api/mikrotik-devices/:id/arp-ping` - ARP ping from device
- `POST /api/mikrotik-devices/:id/generate-radius-config` - Generate RADIUS configuration

---

### 6. Remote Command (`api::remote-command.remote-command`)

**Collection Name**: `remote_commands`  
**Display Name**: Remote Commands  
**Schema**: `src/api/remote-command/content-types/remote-command/schema.json`

#### API Endpoints

**Base URL**: `/api/remote-commands`

**Standard CRUD**:
- `GET /api/remote-commands` - List all remote commands
- `GET /api/remote-commands/:id` - Get remote command by ID
- `POST /api/remote-commands` - Create remote command
- `PUT /api/remote-commands/:id` - Update remote command
- `DELETE /api/remote-commands/:id` - Delete remote command

**Custom Routes** (`custom-remote-command.js`):
- `POST /api/remote-commands/:id/execute` - Execute remote command on device

---

### 7. Support Ticket (`api::support-ticket.support-ticket`)

**Collection Name**: `support_tickets`  
**Display Name**: Support Tickets  
**Schema**: `src/api/support-ticket/content-types/support-ticket/schema.json`

#### API Endpoints

**Base URL**: `/api/support-tickets`

**Standard CRUD**:
- `GET /api/support-tickets` - List all support tickets
- `GET /api/support-tickets/:id` - Get support ticket by ID
- `POST /api/support-tickets` - Create support ticket
- `PUT /api/support-tickets/:id` - Update support ticket
- `DELETE /api/support-tickets/:id` - Delete support ticket

---

### 8. Additional Content Types

The system also includes these content types:

- **Szkielet** (`api::szkielet.szkielet`) - Infrastructure devices for UKE reporting
- **DASAN Device** (`api::dasan-device.dasan-device`) - DASAN network equipment
- **Bandwidth** (`api::bandwidth.bandwidth`) - Bandwidth monitoring data
- **Traffic Stat** (`api::traffic.traffic-stat`) - Traffic statistics
- **IP Address** (`api::ip-address.ip-address`) - IP address management
- **Monitoring** (`api::monitoring.monitoring`) - Monitoring data
- **Provisioning** (`api::provisioning.provisioning`) - Provisioning records
- **Reporting** (`api::reporting.reporting`) - Reporting data
- **Network Tool** (`api::network-tool.network-tool`) - Network tools
- **UKE Dictionary** - TERC, SIMC, ULIC address dictionaries

---

## API Endpoints

### Base URL

- **Development**: `http://localhost:1337/api`
- **Production**: `http://10.0.222.219:1337/api`

### Authentication

Most endpoints require authentication. Use JWT token in Authorization header:

```
Authorization: Bearer <jwt_token>
```

### Standard CRUD Endpoints

All content types automatically have these endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/:plural-name` | List all items (with pagination, filters, sorting) |
| `GET` | `/api/:plural-name/:id` | Get single item by ID |
| `POST` | `/api/:plural-name` | Create new item |
| `PUT` | `/api/:plural-name/:id` | Update item |
| `DELETE` | `/api/:plural-name/:id` | Delete item |

**Query Parameters** (for GET list):
- `pagination[page]` - Page number
- `pagination[pageSize]` - Items per page
- `sort` - Sort field (e.g., `sort=name:asc`)
- `filters` - Filter criteria (e.g., `filters[status][$eq]=active`)
- `populate` - Populate relations (e.g., `populate=*`)

### Custom Endpoints

#### Device Custom Routes

```javascript
GET    /api/devices/:id/status          // Check device status
GET    /api/devices/:id/bandwidth       // Monitor bandwidth
GET    /api/devices/:id/health          // Check service health
```

#### Subscription Custom Routes

```javascript
POST   /api/subscriptions/:id/activate    // Activate subscription
POST   /api/subscriptions/:id/deactivate  // Deactivate subscription
POST   /api/subscriptions/:id/modify      // Modify subscription plan
```

#### Invoice Custom Routes

```javascript
POST   /api/invoices/generate                           // Generate invoice
POST   /api/invoices/:id/process-payment                // Process payment
GET    /api/invoices/customer/:customerId/outstanding   // Outstanding balance
```

#### MikroTik Device Custom Routes

```javascript
GET    /api/mikrotik-devices/:id/bridge-hosts           // List bridge hosts
GET    /api/mikrotik-devices/:id/dhcp-leases            // List DHCP leases
GET    /api/mikrotik-devices/:id/dhcp-lease-print       // DHCP lease print
POST   /api/mikrotik-devices/:id/ping                   // Ping from device
POST   /api/mikrotik-devices/:id/arp-ping               // ARP ping
POST   /api/mikrotik-devices/:id/generate-radius-config // Generate RADIUS config
```

#### Remote Command Custom Routes

```javascript
POST   /api/remote-commands/:id/execute  // Execute command on device
```

---

## Services & Business Logic

### Service Architecture

Services are located in:
- `src/api/{content-type}/services/` - Content-type specific services
- `src/services/MICROSERVICES/` - Shared microservices
- `src/services/MIKROTIK/` - MikroTik-specific services

### Key Services

#### 1. Billing Service
**Location**: `src/services/MICROSERVICES/billing-service.js`

Functions:
- Invoice generation
- Payment processing
- Outstanding balance calculation
- Subscription billing cycle management

#### 2. Provisioning Service
**Location**: `src/services/MICROSERVICES/provisioning-service.js`

Functions:
- Service activation
- Service deactivation
- Service modification
- Device provisioning

#### 3. Monitoring Service
**Location**: `src/services/MICROSERVICES/monitoring-service.js`

Functions:
- Device status monitoring
- Bandwidth monitoring
- Health checks
- Performance metrics

#### 4. MikroTik Services
**Location**: `src/services/MIKROTIK/`

Services:
- **bridge-hosts-service.js** - Bridge host management
- **dhcp-leases-service.js** - DHCP lease management
- **ping-service.js** - Ping functionality
- **arp-ping-service.js** - ARP ping functionality
- **user-manager-radius-service.js** - RADIUS user management
- **remote-command-service.js** - Remote command execution

#### 5. IPAM Service
**Location**: `src/services/MICROSERVICES/ipam-service.js`

Functions:
- IP address allocation
- IP address tracking
- Subnet management

#### 6. Notification Service
**Location**: `src/services/MICROSERVICES/notification-service.js`

Functions:
- Email notifications
- SMS notifications
- System notifications

---

## Frontend Functions

### Frontend Structure

```
frontend/src/
├── App.jsx              # Main app component with routing
├── main.jsx             # Entry point
├── config/
│   └── api.js          # API configuration (axios instance)
├── components/
│   └── Layout.jsx      # Layout component
└── pages/
    ├── Dashboard.jsx
    ├── Customers.jsx
    ├── Devices.jsx
    ├── Subscriptions.jsx
    ├── Invoices.jsx
    └── SupportTickets.jsx
```

### API Configuration

**File**: `frontend/src/config/api.js`

```javascript
// Base URL configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.DEV ? 'http://localhost:1337/api' : 'http://10.0.222.219:1337/api')

// Axios instance with authentication interceptor
// Automatically adds JWT token from localStorage
```

### Frontend Pages & Functions

#### 1. Dashboard (`pages/Dashboard.jsx`)

**Purpose**: Main dashboard with overview statistics

**Key Functions**:
- Display summary statistics
- Show recent activity
- Quick access to main sections

#### 2. Customers (`pages/Customers.jsx`)

**Purpose**: Customer management interface

**Key Functions**:
- List all customers
- Create new customer
- Edit customer details
- Delete customer
- View customer details
- Filter and search customers

**API Calls**:
```javascript
GET    /api/customers                    // List customers
GET    /api/customers/:id                // Get customer
POST   /api/customers                    // Create customer
PUT    /api/customers/:id                // Update customer
DELETE /api/customers/:id                // Delete customer
```

#### 3. Devices (`pages/Devices.jsx`)

**Purpose**: Device management interface

**Key Functions**:
- List all devices
- Create new device
- Edit device
- Delete device
- Check device status
- Monitor bandwidth
- View device health

**API Calls**:
```javascript
GET    /api/devices                      // List devices
GET    /api/devices/:id                  // Get device
POST   /api/devices                      // Create device
PUT    /api/devices/:id                  // Update device
DELETE /api/devices/:id                  // Delete device
GET    /api/devices/:id/status           // Check status
GET    /api/devices/:id/bandwidth        // Monitor bandwidth
GET    /api/devices/:id/health           // Check health
```

#### 4. Subscriptions (`pages/Subscriptions.jsx`)

**Purpose**: Subscription management interface

**Key Functions**:
- List all subscriptions
- Create new subscription
- Edit subscription
- Activate subscription
- Deactivate subscription
- Modify subscription plan
- Delete subscription

**API Calls**:
```javascript
GET    /api/subscriptions                // List subscriptions
GET    /api/subscriptions/:id            // Get subscription
POST   /api/subscriptions                // Create subscription
PUT    /api/subscriptions/:id            // Update subscription
DELETE /api/subscriptions/:id            // Delete subscription
POST   /api/subscriptions/:id/activate   // Activate
POST   /api/subscriptions/:id/deactivate // Deactivate
POST   /api/subscriptions/:id/modify     // Modify plan
```

#### 5. Invoices (`pages/Invoices.jsx`)

**Purpose**: Invoice management interface

**Key Functions**:
- List all invoices
- View invoice details
- Generate invoice
- Process payment
- View outstanding balances
- Filter by customer

**API Calls**:
```javascript
GET    /api/invoices                     // List invoices
GET    /api/invoices/:id                 // Get invoice
POST   /api/invoices                     // Create invoice
PUT    /api/invoices/:id                 // Update invoice
DELETE /api/invoices/:id                 // Delete invoice
POST   /api/invoices/generate            // Generate invoice
POST   /api/invoices/:id/process-payment // Process payment
GET    /api/invoices/customer/:customerId/outstanding // Outstanding balance
```

#### 6. Support Tickets (`pages/SupportTickets.jsx`)

**Purpose**: Support ticket management

**Key Functions**:
- List all tickets
- Create new ticket
- Update ticket status
- Add comments
- Assign tickets
- Filter tickets

**API Calls**:
```javascript
GET    /api/support-tickets              // List tickets
GET    /api/support-tickets/:id          // Get ticket
POST   /api/support-tickets              // Create ticket
PUT    /api/support-tickets/:id          // Update ticket
DELETE /api/support-tickets/:id          // Delete ticket
```

---

## Database Structure

### Database Type

- **Default**: SQLite (`database/data.db`)
- **Production Option**: PostgreSQL

### Content Type Tables

Each content type creates a corresponding database table:

| Content Type | Table Name | Description |
|--------------|------------|-------------|
| Customer | `customers` | Customer records |
| Subscription | `subscriptions` | Service subscriptions |
| Device | `devices` | Customer devices |
| Invoice | `invoices` | Invoices |
| MikroTik Device | `mikrotik_devices` | MikroTik router devices |
| Remote Command | `remote_commands` | Remote commands |
| Support Ticket | `support_tickets` | Support tickets |
| Szkielet | `szkielet` | Infrastructure devices (UKE) |
| ... | ... | (other content types) |

### Relationships

#### Customer Relationships

```
Customer (1) ──< (Many) Subscriptions
Customer (1) ──< (Many) Devices
Customer (1) ──< (Many) Invoices
Customer (1) ──< (Many) Support Tickets
```

#### Subscription Relationships

```
Subscription (Many) >── (1) Customer
Subscription (1) ──< (Many) Devices
Subscription (1) ──< (Many) Invoices
```

#### Device Relationships

```
Device (Many) >── (1) Customer
Device (Many) >── (1) Subscription
Device (Many) >── (1) MikroTik Device
Device (Many) >── (1) DASAN Device
```

#### Invoice Relationships

```
Invoice (Many) >── (1) Customer
Invoice (Many) >── (1) Subscription
```

#### MikroTik Device Relationships

```
MikroTik Device (1) ──< (Many) Devices
MikroTik Device (1) ──< (Many) Remote Commands
```

### Database Location

- **SQLite**: `database/data.db` (in project root)
- **Backup**: Always backup before migrations or updates

---

## Deployment Guide

### Prerequisites

- **Node.js**: Version 20.x (required)
- **npm**: Version 6.0.0 or higher
- **VM Access**: SSH access to deployment server
- **Database**: SQLite (default) or PostgreSQL

### VM Configuration

- **Host**: 10.0.222.219
- **User**: sarnask8
- **Path**: `/home/sarnask8/strapi-crm`
- **Port**: 1337 (Strapi backend)
- **Node.js**: Use NVM, Node.js 20

### Deployment Steps

#### 1. Prepare Local Environment

```bash
# Clone/navigate to project
cd strapi-crm-cp

# Install dependencies
npm install

# Build frontend (optional, if deploying built version)
cd frontend
npm install
npm run build
cd ..
```

#### 2. Deploy to VM

**Option A: Using SFTP Extension (Recommended)**

1. Install SFTP extension in Cursor/VS Code
2. Configure `.vscode/sftp.json` (already configured)
3. Files auto-sync on save
4. Or manually sync: Right-click folder → "Sync Local → Remote"

**Option B: Using SCP**

```bash
# Sync project files
scp -r strapi-crm-cp/* sarnask8@10.0.222.219:~/strapi-crm/
```

**Option C: Using Git**

```bash
# On VM
cd ~/strapi-crm
git pull origin main
```

#### 3. Setup on VM

```bash
# SSH into VM
ssh sarnask8@10.0.222.219

# Navigate to project
cd ~/strapi-crm

# Setup Node.js 20
source ~/.nvm/nvm.sh
nvm use 20

# Install dependencies
npm install

# Build Strapi (if needed)
npm run build
```

#### 4. Configure Environment

```bash
# Create/update .env file
nano .env
```

**Required Environment Variables**:

```env
HOST=0.0.0.0
PORT=1337
APP_KEYS=<generate-keys>
API_TOKEN_SALT=<generate-salt>
ADMIN_JWT_SECRET=<generate-secret>
TRANSFER_TOKEN_SALT=<generate-salt>
JWT_SECRET=<generate-secret>

# Database (SQLite default)
DATABASE_CLIENT=sqlite
DATABASE_FILENAME=.tmp/data.db

# Or PostgreSQL
# DATABASE_CLIENT=postgres
# DATABASE_HOST=localhost
# DATABASE_PORT=5432
# DATABASE_NAME=strapi_crm
# DATABASE_USERNAME=strapi_user
# DATABASE_PASSWORD=strapi_password
```

**Generate Secrets**:

```bash
# Generate all required secrets
npm run strapi admin:create-user
# Or use online generator for APP_KEYS, JWT_SECRET, etc.
```

#### 5. Start Strapi

**Development Mode**:

```bash
# Start in background
nohup npm run develop > /tmp/strapi-crm.log 2>&1 &

# Or use provided script
./START_DEVELOP.sh
```

**Production Mode**:

```bash
# Build first
npm run build

# Start
npm run start

# Or with PM2
pm2 start npm --name "strapi-crm" -- start
```

#### 6. Start Frontend (Optional)

```bash
cd ~/strapi-crm/frontend
source ~/.nvm/nvm.sh
nvm use 20
npm install

# Development
npm run dev

# Production (build)
npm run build
# Serve with nginx or similar
```

#### 7. Verify Deployment

```bash
# Check Strapi status
curl http://localhost:1337/_health

# Check API
curl http://localhost:1337/api/customers

# Check logs
tail -f /tmp/strapi-crm.log
```

### Deployment Scripts

Pre-configured deployment scripts:

- **`START_DEVELOP.sh`** - Start Strapi in development mode
- **`VM_ONE_COMMAND.sh`** - Complete VM deployment (if exists)
- **`SYNC_TO_VM.ps1`** - PowerShell script to sync files to VM
- **`DEPLOY_FIXES_TO_VM.sh`** - Deploy fixes to VM

### Post-Deployment

1. **Create Admin User**:
   ```bash
   npm run strapi admin:create-user
   ```

2. **Import Content Types** (if needed):
   - Access admin panel: `http://10.0.222.219:1337/admin`
   - Create content types via Content-Type Builder
   - Or import if export available

3. **Configure Permissions**:
   - Admin Panel → Settings → Users & Permissions → Roles
   - Configure Public/Authenticated role permissions

4. **Verify Routes**:
   ```bash
   curl http://10.0.222.219:1337/api/customers
   # Should return 200/401/403, NOT 404
   ```

---

## Configuration

### Strapi Configuration Files

- **`config/database.js`** - Database configuration
- **`config/server.js`** - Server configuration (host, port)
- **`config/admin.js`** - Admin panel configuration
- **`config/api.js`** - API configuration
- **`.env`** - Environment variables

### Frontend Configuration

- **`frontend/src/config/api.js`** - API base URL configuration
- **`frontend/.env`** - Frontend environment variables (VITE_API_URL)

### Nginx Configuration (Optional)

For production, configure Nginx reverse proxy:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:1337;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Troubleshooting

### Common Issues

#### 1. Routes Return 404

**Problem**: API endpoints return 404 Not Found

**Solution**:
- Content types must be registered in database
- Create content types via Admin Panel → Content-Type Builder
- Restart Strapi after creating content types
- Verify content types exist: Check database or admin panel

#### 2. Permission Denied (401/403)

**Problem**: API returns 401 Unauthorized or 403 Forbidden

**Solution**:
- Configure permissions: Admin Panel → Settings → Users & Permissions → Roles
- Enable required permissions (find, findOne, create, update, delete)
- Check authentication token in request headers

#### 3. Database Connection Errors

**Problem**: Database connection fails

**Solution**:
- Check `.env` file database configuration
- Verify database file exists (SQLite): `database/data.db`
- Check file permissions
- For PostgreSQL: Verify connection credentials and service status

#### 4. Node.js Version Issues

**Problem**: Errors related to Node.js version

**Solution**:
- Use Node.js 20.x (required)
- Use NVM: `source ~/.nvm/nvm.sh && nvm use 20`
- Verify version: `node --version`

#### 5. Port Already in Use

**Problem**: Port 1337 already in use

**Solution**:
```bash
# Kill existing process
pkill -f "strapi develop"
lsof -ti:1337 | xargs kill -9

# Or change port in .env
PORT=1338
```

#### 6. Memory Issues

**Problem**: Out of memory errors during build

**Solution**:
- Increase Node.js memory: `NODE_OPTIONS=--max-old-space-size=4096 npm run build`
- Or use existing scripts with memory limits already configured

### Logs

**Strapi Logs**:
- Development: Console output or `/tmp/strapi-crm.log`
- Production: Check PM2 logs or configured log file

**View Logs**:
```bash
# Development logs
tail -f /tmp/strapi-crm.log

# PM2 logs (if using PM2)
pm2 logs strapi-crm
```

### Getting Help

1. Check Strapi documentation: https://docs.strapi.io
2. Review error logs
3. Check GitHub issues
4. Verify configuration files
5. Test API endpoints with curl

---

## Additional Resources

### Documentation Files

- `README.md` - Project README
- `DEPLOY_TO_VM.md` - Deployment guide
- `QUICK_START.md` - Quick start guide
- `SZKIELET_COLLECTION_DOCUMENTATION.md` - Szkielet collection docs
- `.cursor/REMOTE_DEPLOYMENT_EXTENSIONS_RESEARCH.md` - Remote deployment setup

### External Documentation

- [Strapi Documentation](https://docs.strapi.io)
- [RouterOS API Documentation](https://wiki.mikrotik.com/wiki/Manual:API)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)

---

**Document Version**: 1.0.0  
**Last Updated**: 2025-01-XX  
**Maintained By**: Development Team






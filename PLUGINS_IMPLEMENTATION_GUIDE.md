# Strapi Plugins Implementation Guide

**Date:** 2026-01-04  
**Project:** Strapi CRM/ISP Management System

## 🎯 Quick Start: Install Top 3 Plugins

### Option 1: Automated Installation

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp
chmod +x scripts/install-recommended-plugins.sh
bash scripts/install-recommended-plugins.sh
```

### Option 2: Manual Installation

```bash
# Documentation Plugin
npm install @strapi/plugin-documentation@latest

# Sentry Plugin (optional but recommended)
npm install @strapi/plugin-sentry@latest

# GraphQL Plugin (optional)
npm install @strapi/plugin-graphql@latest
```

---

## 📋 Plugin Configuration Guide

### 1. Documentation Plugin ⭐⭐⭐⭐⭐

**Why:** Auto-generates API documentation - essential for frontend team

#### Installation
```bash
npm install @strapi/plugin-documentation@latest
```

#### Configuration

Update `config/plugins.ts`:

```typescript
export default ({ env }) => ({
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
    },
  },
  
  'teryt-import': {
    enabled: true,
    resolve: './src/plugins/teryt-import',
  },
  
  // Add Documentation Plugin
  documentation: {
    enabled: true,
    config: {
      openapi: '3.0.0',
      info: {
        version: '1.0.0',
        title: 'CRM API Documentation',
        description: 'API documentation for CRM/ISP Management System',
        contact: {
          name: 'API Support',
          email: 'support@example.com',
        },
      },
      servers: [
        {
          url: env('API_URL', 'http://localhost:1337'),
          description: 'Development server',
        },
      ],
      'x-strapi-config': {
        path: '/documentation',
        showGeneratedFiles: true,
        generateDefaultResponse: true,
        plugins: [
          'documentation',
          'email',
          'upload',
          'users-permissions',
        ],
      },
    },
  },
});
```

#### Usage

1. Restart Strapi: `npm run develop`
2. Access: `http://localhost:1337/documentation`
3. View interactive API docs
4. Export OpenAPI spec

#### Benefits
- ✅ Auto-updates with schema changes
- ✅ Interactive API explorer
- ✅ Export OpenAPI/Swagger spec
- ✅ Frontend team can see all endpoints

---

### 2. Sentry Plugin ⭐⭐⭐⭐

**Why:** Production error monitoring and performance tracking

#### Installation
```bash
npm install @strapi/plugin-sentry@latest
```

#### Configuration

1. Get Sentry DSN from [sentry.io](https://sentry.io)

2. Add to `.env`:
```bash
SENTRY_DSN=https://your-dsn@sentry.io/project-id
SENTRY_ENVIRONMENT=production
```

3. Update `config/plugins.ts`:

```typescript
export default ({ env }) => ({
  // ... other plugins
  
  sentry: {
    enabled: env('NODE_ENV') === 'production',
    config: {
      dsn: env('SENTRY_DSN'),
      sendMetadata: true,
      init: {
        environment: env('SENTRY_ENVIRONMENT', 'development'),
        tracesSampleRate: 1.0,
      },
    },
  },
});
```

#### Usage

- Errors automatically sent to Sentry
- View in Sentry dashboard
- Get alerts for critical errors
- Track performance issues

#### Benefits
- ✅ Real-time error tracking
- ✅ Performance monitoring
- ✅ Production debugging
- ✅ Error alerts

---

### 3. GraphQL Plugin ⭐⭐⭐

**Why:** More flexible API queries (optional - REST API may be sufficient)

#### Installation
```bash
npm install @strapi/plugin-graphql@latest
```

#### Configuration

Update `config/plugins.ts`:

```typescript
export default ({ env }) => ({
  // ... other plugins
  
  graphql: {
    enabled: true,
    config: {
      endpoint: '/graphql',
      shadowCRUD: true,
      playgroundAlways: env('NODE_ENV') === 'development',
      depthLimit: 7,
      amountLimit: 100,
      apolloServer: {
        tracing: true,
      },
    },
  },
});
```

#### Usage

1. Access GraphQL Playground: `http://localhost:1337/graphql`
2. Query example:
```graphql
query {
  customers {
    data {
      id
      attributes {
        firstName
        lastName
        email
        city
        location_district {
          data {
            attributes {
              name
            }
          }
        }
      }
    }
  }
}
```

#### Benefits
- ✅ Single endpoint for all queries
- ✅ Fetch only needed data
- ✅ Better for complex queries
- ✅ Reduces API calls

---

### 4. Import/Export Plugin (Community)

**Why:** Better bulk data operations than current packages

#### Installation
```bash
npm install strapi-plugin-import-export-entries@latest
```

**Note:** Verify Strapi 5.x compatibility first!

#### Configuration

Check plugin documentation for Strapi 5.x support.

---

## 🔧 Configuration File Template

Complete `config/plugins.ts` with all plugins:

```typescript
export default ({ env }) => ({
  /**
   * Users & Permissions Plugin
   */
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
    },
  },
  
  /**
   * Custom TERYT Import Plugin
   */
  'teryt-import': {
    enabled: true,
    resolve: './src/plugins/teryt-import',
  },
  
  /**
   * Documentation Plugin
   */
  documentation: {
    enabled: true,
    config: {
      openapi: '3.0.0',
      info: {
        version: '1.0.0',
        title: 'CRM API Documentation',
        description: 'API documentation for CRM/ISP Management System',
      },
      servers: [
        {
          url: env('API_URL', 'http://localhost:1337'),
          description: 'Development server',
        },
      ],
    },
  },
  
  /**
   * Sentry Plugin (Production only)
   */
  sentry: {
    enabled: env('NODE_ENV') === 'production' && env('SENTRY_DSN'),
    config: {
      dsn: env('SENTRY_DSN'),
      sendMetadata: true,
      init: {
        environment: env('SENTRY_ENVIRONMENT', 'development'),
      },
    },
  },
  
  /**
   * GraphQL Plugin (Optional)
   */
  graphql: {
    enabled: env('ENABLE_GRAPHQL', 'false') === 'true',
    config: {
      endpoint: '/graphql',
      shadowCRUD: true,
      playgroundAlways: env('NODE_ENV') === 'development',
    },
  },
});
```

---

## 🚀 Installation Steps

### Step 1: Install Plugins

```bash
cd /media/sarnask8/2C4610E64610B296/Users/xxx/copilotpy/strapi-crm-cp

# Install documentation plugin
npm install @strapi/plugin-documentation@latest

# Install sentry plugin (optional)
npm install @strapi/plugin-sentry@latest
```

### Step 2: Update Configuration

Edit `config/plugins.ts` and add plugin configurations (see template above).

### Step 3: Restart Strapi

```bash
# Stop current Strapi
# Then restart
npm run develop
```

### Step 4: Verify Installation

1. **Documentation Plugin:**
   - Visit: `http://localhost:1337/documentation`
   - Should see API documentation

2. **Sentry Plugin:**
   - Check Sentry dashboard for errors
   - Test by triggering an error

3. **GraphQL Plugin:**
   - Visit: `http://localhost:1337/graphql`
   - Should see GraphQL Playground

---

## 📝 Environment Variables

Add to `.env`:

```bash
# Sentry (if using)
SENTRY_DSN=your-sentry-dsn
SENTRY_ENVIRONMENT=production

# API URL (for documentation)
API_URL=http://localhost:1337

# GraphQL (optional)
ENABLE_GRAPHQL=false
```

---

## ✅ Verification Checklist

After installation:

- [ ] Plugins installed via `npm install`
- [ ] `config/plugins.ts` updated
- [ ] Strapi restarts without errors
- [ ] Documentation accessible at `/documentation`
- [ ] No console errors
- [ ] Existing functionality still works

---

## 🐛 Troubleshooting

### Plugin Not Appearing

1. Check `config/plugins.ts` syntax
2. Verify plugin is in `package.json`
3. Restart Strapi completely
4. Check Strapi version compatibility

### Build Errors

1. Clear `.cache` and `build` folders
2. Run `npm run build`
3. Check for TypeScript errors

### Plugin Conflicts

1. Disable plugins one by one
2. Check plugin compatibility
3. Review plugin documentation

---

## 📚 Next Steps

1. **Install Documentation Plugin** (Start here - easiest and most useful)
2. **Configure Sentry** (For production monitoring)
3. **Test GraphQL** (If frontend needs it)
4. **Explore Community Plugins** (As needed)

---

## 🔗 Resources

- [Strapi Documentation Plugin Docs](https://docs.strapi.io/dev-docs/plugins/documentation)
- [Strapi Sentry Plugin Docs](https://docs.strapi.io/dev-docs/plugins/sentry)
- [Strapi GraphQL Plugin Docs](https://docs.strapi.io/dev-docs/plugins/graphql)
- [Plugin Compatibility Check](https://market.strapi.io/)

---

**Last Updated:** 2026-01-04  
**Status:** Ready for Implementation









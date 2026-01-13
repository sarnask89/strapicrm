# Strapi Workspace Defaults - Agent Guidelines

This document defines default behaviors and assumptions for AI agents working with this Strapi project.

## Project Information

- **Project Name**: strapi-crm-cp
- **Strapi Version**: 5.x
- **Node.js Requirement**: Node.js 18+ (Node 20 recommended)
- **VM Deployment**: 
  - **IP**: 10.0.222.219
  - **User**: sarnask8
  - **Password**: 1234qwer
  - **Path**: ~/strapi-crm
  - **SSH**: ssh sarnask8@10.0.222.219
  - **NVM Setup**: `source ~/.nvm/nvm.sh && nvm use 20` (REQUIRED before any Strapi commands)
- **Default Port**: 1337
- **Database**: SQLite (default) or PostgreSQL

## Core Strapi Concepts for Agents

### 1. Content Types vs Routes

**Critical Understanding**:
- Schema files (`schema.json`) = Metadata definitions only
- Routes = Auto-generated when content type is **registered in database**
- **404 errors** usually mean content type not registered (not just schema missing)

**Agent Behavior**:
- When seeing 404 on routes, check if content types are imported/registered
- Don't assume schema files = working routes
- Verify content types exist in database, not just file system

### 2. Route Registration

**How it works**:
1. Content type created/imported → Registered in database
2. Strapi loads → Auto-generates default CRUD routes
3. Custom routes load from `src/api/*/routes/custom-*.js`
4. Routes work only if base content type exists

**Agent Behavior**:
- Always verify content type registration before troubleshooting routes
- Check if Strapi was restarted after changes
- Understand that custom routes need base content type to exist

### 3. Import/Export Process

**Import Requirements**:
- Strapi MUST be stopped before import
- Use: `npx strapi transfer --from strapi-export`
- Export folder structure: `metadata.json`, `configuration/`, `schemas/`, `entities/`, `links/`

**Agent Behavior**:
- Always check if Strapi is running before import operations
- Verify export folder structure before importing
- Guide user to stop Strapi before import

### 4. Permissions

**Default Behavior**:
- All content types are **private by default**
- Must configure permissions: Settings → Users & Permissions Plugin → Roles
- Public role needs explicit permission grants

**Agent Behavior**:
- When testing endpoints, expect 401/403 if permissions not configured
- Guide user to configure permissions after content type creation/import
- Don't assume endpoints are public

## Default File Structure

### Routes
```
src/api/
  <name>/
    routes/
      <name>.js              # Default CRUD routes (createCoreRouter)
      custom-<name>.js       # Custom routes (route definitions)
```

### Content Types
```
src/api/
  <name>/
    content-types/
      <name>/
        schema.json          # Schema definition (metadata only)
```

### Controllers
```
src/api/
  <name>/
    controllers/
      <name>.js              # Controller handlers
```

### Services
```
src/api/
  <name>/
    services/
      <name>.js              # Service logic
```

## Testing Standards

### Expected HTTP Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Content type registered + permissions OK |
| 201 | Created | POST request succeeded |
| 400 | Bad Request | Check request data/parameters |
| 401 | Unauthorized | Needs authentication token |
| 403 | Forbidden | Needs permissions configured |
| 404 | Not Found | Content type not registered in database |

### Test Script Pattern

When creating test scripts:
1. Check if Strapi is running
2. Test default CRUD endpoints
3. Test custom routes
4. Verify authentication requirements
5. Provide clear status indicators (✅❌⚠️)

## Common Issues & Solutions

### Issue: All endpoints return 404

**Diagnosis**:
- Check if content types are registered in database
- Verify export folder exists
- Check if import was performed

**Solution**:
1. Stop Strapi
2. Run: `npx strapi transfer --from strapi-export`
3. Start Strapi
4. Configure permissions

### Issue: Endpoints return 401/403

**Diagnosis**:
- Content type is registered (good!)
- Permissions not configured
- This is expected behavior for protected routes

**Solution**:
1. Go to Settings → Users & Permissions Plugin → Roles
2. Configure permissions for Public/Authenticated roles
3. Enable `find`, `findOne`, etc. as needed

### Issue: Routes not working after file changes

**Diagnosis**:
- Files changed but Strapi not restarted
- Or Strapi in production mode (needs rebuild)

**Solution**:
- Development mode: Usually auto-reloads, but restart if issues persist
- Production mode: Run `npm run build` then restart

## VM Deployment Guidelines

### VM Information
- **IP**: 10.0.222.219
- **User**: sarnask8
- **Password**: 1234qwer
- **Path**: ~/strapi-crm
- **SSH Command**: ssh sarnask8@10.0.222.219
- **Node.js Setup** (CRITICAL):
  - Default Node.js on VM: v12.4.0 (too old for Strapi 5.x)
  - Required Node.js: v20.19.6 (available via NVM)
  - **Always run**: `source ~/.nvm/nvm.sh && nvm use 20` before any Strapi commands
  - Example: `source ~/.nvm/nvm.sh && nvm use 20 && npm run develop`

### Deployment Checklist

When deploying to VM:
- [ ] Verify all route files exist
- [ ] Verify all schema files exist
- [ ] Verify export folder exists
- [ ] Check if Strapi is running
- [ ] Stop Strapi before import
- [ ] Import content types
- [ ] Start Strapi
- [ ] Configure permissions
- [ ] Test endpoints

### VM Commands Reference

```bash
# SSH into VM (password: 1234qwer)
ssh sarnask8@10.0.222.219

# IMPORTANT: Switch to Node.js 20 first
source ~/.nvm/nvm.sh && nvm use 20

# Check Strapi status
ps aux | grep strapi

# Import content types (Strapi must be stopped)
# Note: strapi transfer is for remote-to-remote only
# Use admin panel Content-Type Builder for local import

# Start Strapi (with Node 20)
source ~/.nvm/nvm.sh && nvm use 20 && npm run develop

# Test endpoints
curl http://localhost:1337/api/customers
```

## Documentation References

- **Official Docs**: https://docs.strapi.io
- **Routes**: https://docs.strapi.io/cms/backend-customization/routes
- **REST API**: https://docs.strapi.io/cms/api/rest
- **Content-Type Builder**: https://docs.strapi.io/user-docs/content-type-builder
- **Import/Export**: https://docs.strapi.io/cms/features/data-management
- **Users & Permissions**: https://docs.strapi.io/cms/features/users-permissions

## Agent Workflow Patterns

### When Adding New Content Type

1. Create schema file: `src/api/<name>/content-types/<name>/schema.json`
2. Create route file: `src/api/<name>/routes/<name>.js`
3. Create controller: `src/api/<name>/controllers/<name>.js`
4. Create service: `src/api/<name>/services/<name>.js`
5. Import via admin panel or `strapi transfer`
6. Configure permissions
7. Test endpoints

### When Debugging 404 Errors

1. Check if route files exist
2. Check if schema files exist
3. **Check if content type is registered in database** (most important)
4. Check if Strapi was restarted
5. Check permissions configuration
6. Test endpoint directly with curl

### When Working with Custom Routes

1. Ensure base content type exists (registered in database)
2. Create custom route file: `src/api/<name>/routes/custom-<name>.js`
3. Implement controller handler
4. Configure policies (authentication)
5. Restart Strapi
6. Test custom route

## Key Principles

1. **Schema files ≠ Registered content types**
2. **Routes auto-generate when content type is registered**
3. **Content types are private by default**
4. **Strapi must be stopped for import**
5. **Always verify registration in database, not just file system**
6. **Test endpoints after any content type changes**
7. **Configure permissions after import/creation**


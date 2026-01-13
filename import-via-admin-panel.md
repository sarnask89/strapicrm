# Import Strapi Export via Admin Panel

## Status
✅ Export copied to container: `/tmp/strapi-export`
✅ Container: `strapi-ww04444k4ksog4w08woo0goc`
✅ Server: `157.180.34.97`

## Import via Admin Panel (Recommended)

Since Strapi 5.x `transfer --from` requires a URL (not local path), the easiest way is to import via the admin panel:

### Steps:

1. **Access Admin Panel:**
   - URL: `http://157.180.34.97:1337/admin` (or check Traefik proxy)
   - Login with admin credentials

2. **Navigate to Import:**
   - Go to **Settings** → **Transfer Tokens** (or **Import & Export**)
   - Click **Import Data**

3. **Upload Export:**
   - Select the export directory or tar.gz file
   - The export is located at: `/tmp/strapi-export-217944/strapi-export` on the server
   - You may need to copy it to a location accessible via web interface

### Alternative: Copy Export to Public Directory

If admin panel requires file upload, copy export to a web-accessible location:

```bash
# On server
sshpass -p 'Loveganja151!' ssh -o StrictHostKeyChecking=no ubuntu@157.180.34.97 "echo 'Loveganja151!' | sudo -S docker exec strapi-ww04444k4ksog4w08woo0goc sh -c 'cd /opt/app && tar -czf /opt/app/public/strapi-export.tar.gz -C /tmp strapi-export'"
```

Then download from: `http://157.180.34.97:1337/strapi-export.tar.gz`

## Import via Transfer Token (Alternative)

If you have a transfer token from the source Strapi instance:

```bash
# From local machine (if source Strapi is accessible)
npx strapi transfer \
  --from http://source-strapi:1337 \
  --from-token <TRANSFER_TOKEN> \
  --to http://157.180.34.97:1337 \
  --to-token <DESTINATION_TRANSFER_TOKEN>
```

## Direct Database Import (Advanced)

If admin panel doesn't work, you can import directly to the database. This requires:
- Access to PostgreSQL database (container: `postgresql-ww04444k4ksog4w08woo0goc`)
- Understanding of Strapi database schema

## Current Export Location

- **On server:** `/tmp/strapi-export-217944/strapi-export`
- **In container:** `/tmp/strapi-export`
- **Container name:** `strapi-ww04444k4ksog4w08woo0goc`

## Next Steps

1. Check if Strapi admin panel is accessible
2. Create transfer token if needed
3. Import via admin panel or transfer API
4. Verify content types after import


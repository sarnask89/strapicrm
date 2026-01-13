# SFTP Extension Setup for VM Sync

## Recommended SFTP Extensions

### Option 1: SFTP (Natizyskunk) - Most Popular
**Extension ID**: `Natizyskunk.sftp`

**Installation:**
1. Open Extensions (Ctrl+Shift+X)
2. Search for "SFTP" by Natizyskunk
3. Install

**Configuration:**
- Configuration file: `.vscode/sftp.json` (already created ✅)
- Press `Ctrl+Shift+P` → "SFTP: Config"
- Or use the existing `.vscode/sftp.json` file

### Option 2: FTP-Sync (Lukim) - Alternative
**Extension ID**: `lukim.ftp-sync`

**Installation:**
1. Open Extensions (Ctrl+Shift+X)
2. Search for "FTP-Sync"
3. Install

---

## Quick Start with SFTP Extension

### 1. Install Extension
```bash
# In Cursor/VS Code
# Press Ctrl+Shift+X
# Search: "SFTP" by Natizyskunk
# Click Install
```

### 2. Configuration File
The configuration file is already created at:
- `.vscode/sftp.json` ✅

**Settings:**
- **Host**: `10.0.222.219`
- **User**: `sarnask8`
- **Password**: `1234qwer`
- **Remote Path**: `/home/sarnask8/strapi-crm`
- **Upload on Save**: `false` (manual control)
- **Download on Open**: `false` (manual control)

### 3. Sync FROM VM (Download)

**Method 1: Command Palette**
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Download Folder`
3. Select folder to download (e.g., `src`, `config`, `scripts`)

**Method 2: Right-Click**
1. Right-click on folder/file in Explorer
2. Select "SFTP: Download Folder" or "SFTP: Download File"

**Method 3: Download All**
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Download Project`
3. Downloads entire project from VM

### 4. Sync TO VM (Upload)

**Method 1: Command Palette**
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Upload Folder` or `SFTP: Upload File`
3. Select what to upload

**Method 2: Right-Click**
1. Right-click on folder/file
2. Select "SFTP: Upload Folder" or "SFTP: Upload File"

**Method 3: Upload on Save**
- Enable `uploadOnSave: true` in `sftp.json`
- Files auto-upload when saved

---

## Common Commands

### Download from VM
- `SFTP: Download Folder` - Download selected folder
- `SFTP: Download File` - Download selected file
- `SFTP: Download Project` - Download entire project
- `SFTP: Download Active File` - Download currently open file

### Upload to VM
- `SFTP: Upload Folder` - Upload selected folder
- `SFTP: Upload File` - Upload selected file
- `SFTP: Upload Project` - Upload entire project
- `SFTP: Upload Active File` - Upload currently open file

### Sync
- `SFTP: Sync Local -> Remote` - Upload changes
- `SFTP: Sync Remote -> Local` - Download changes
- `SFTP: Sync Both Ways` - Two-way sync

---

## Recommended Workflow

### Initial Setup (Download from VM)
1. Install SFTP extension
2. Press `Ctrl+Shift+P` → `SFTP: Download Project`
3. Wait for download to complete
4. Your local folder is now synced with VM

### Daily Workflow

**Option A: Manual Sync**
1. Make changes locally
2. Right-click → `SFTP: Upload Folder` (for specific folders)
3. Or `SFTP: Upload Project` (for everything)

**Option B: Auto-Upload on Save**
1. Edit `.vscode/sftp.json`
2. Set `"uploadOnSave": true`
3. Files auto-upload when you save

**Option C: Download Latest from VM**
1. Press `Ctrl+Shift+P` → `SFTP: Sync Remote -> Local`
2. Downloads all changes from VM

---

## Configuration Options

Edit `.vscode/sftp.json`:

```json
{
  "uploadOnSave": true,        // Auto-upload on save
  "downloadOnOpen": true,      // Download when opening file
  "ignore": [                   // Files/folders to ignore
    "**/node_modules/**",
    "**/.tmp/**",
    "**/dist/**"
  ],
  "watcher": {
    "files": "**/*",
    "autoUpload": true,         // Auto-upload on file change
    "autoDelete": false         // Auto-delete on remote
  }
}
```

---

## Troubleshooting

### Connection Failed
- Check SSH connection: `ssh sarnask8@10.0.222.219`
- Verify password: `1234qwer`
- Check firewall/network

### Slow Sync
- Increase `concurrency` in `sftp.json`
- Use `ignore` to skip large folders (node_modules, etc.)

### Permission Denied
- Check file permissions on VM
- Verify user has write access

---

## Quick Reference

**Extension**: SFTP by Natizyskunk  
**Config File**: `.vscode/sftp.json`  
**VM Host**: `10.0.222.219`  
**VM User**: `sarnask8`  
**VM Path**: `/home/sarnask8/strapi-crm`

**Download from VM**: `Ctrl+Shift+P` → `SFTP: Download Project`  
**Upload to VM**: `Ctrl+Shift+P` → `SFTP: Upload Project`

---

**Ready to use!** Install the SFTP extension and start syncing! 🚀




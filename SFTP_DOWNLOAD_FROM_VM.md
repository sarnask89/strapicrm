# Download from VM using SFTP Extension

## Quick Start

You already have SFTP extension configured! ✅

**Config file**: `.vscode/sftp.json`

---

## Download from VM (Sync Remote → Local)

### Method 1: Download Entire Project
1. Press `Ctrl+Shift+P` (or `F1`)
2. Type: `SFTP: Download Project`
3. Press Enter
4. Wait for download to complete

### Method 2: Download Specific Folder
1. Right-click on folder in Explorer (e.g., `src`, `config`, `scripts`)
2. Select: `SFTP: Download Folder`
3. Downloads that folder from VM

### Method 3: Download Specific File
1. Right-click on file in Explorer
2. Select: `SFTP: Download File`
3. Downloads that file from VM

### Method 4: Sync Remote → Local
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Sync Remote -> Local`
3. Downloads all changes from VM

---

## Upload to VM (Sync Local → Remote)

### Method 1: Upload Entire Project
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Upload Project`
3. Press Enter

### Method 2: Upload Specific Folder
1. Right-click on folder
2. Select: `SFTP: Upload Folder`

### Method 3: Upload Specific File
1. Right-click on file
2. Select: `SFTP: Upload File`

### Method 4: Sync Local → Remote
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Sync Local -> Remote`
3. Uploads all changes to VM

---

## Enable Auto-Upload/Download

Edit `.vscode/sftp.json`:

```json
{
  "uploadOnSave": true,      // Auto-upload when you save
  "downloadOnOpen": true,    // Auto-download when you open file
  "watcher": {
    "autoUpload": true        // Auto-upload on file changes
  }
}
```

---

## Common Commands

| Command | Action |
|---------|--------|
| `SFTP: Download Project` | Download entire project from VM |
| `SFTP: Upload Project` | Upload entire project to VM |
| `SFTP: Sync Remote -> Local` | Download all changes from VM |
| `SFTP: Sync Local -> Remote` | Upload all changes to VM |
| `SFTP: Download Folder` | Download selected folder |
| `SFTP: Upload Folder` | Upload selected folder |
| `SFTP: Download File` | Download selected file |
| `SFTP: Upload File` | Upload selected file |
| `SFTP: List` | List files on remote server |
| `SFTP: Config` | Edit SFTP configuration |

---

## Recommended Workflow

### Initial Setup (Download from VM)
1. Press `Ctrl+Shift+P`
2. Type: `SFTP: Download Project`
3. Wait for completion
4. ✅ Local folder now matches VM

### Daily Workflow

**Option A: Manual Sync**
- Make changes locally
- Right-click → `SFTP: Upload Folder` (for specific changes)
- Or `SFTP: Upload Project` (for everything)

**Option B: Auto-Upload**
- Set `uploadOnSave: true` in `sftp.json`
- Files auto-upload when you save

**Option C: Download Latest**
- Press `Ctrl+Shift+P` → `SFTP: Sync Remote -> Local`
- Gets all latest changes from VM

---

## Configuration

**Current Settings** (`.vscode/sftp.json`):
- ✅ Host: `10.0.222.219`
- ✅ User: `sarnask8`
- ✅ Remote Path: `/home/sarnask8/strapi-crm`
- ✅ Upload on Save: `false` (manual control)
- ✅ Download on Open: `false` (manual control)

**To Enable Auto-Sync:**
- Set `uploadOnSave: true` for auto-upload
- Set `downloadOnOpen: true` for auto-download

---

## Troubleshooting

### Extension Not Found
1. Install "SFTP" extension by Natizyskunk (or liximomo)
2. Press `Ctrl+Shift+X`
3. Search: "SFTP"
4. Install

### Connection Failed
- Check SSH: `ssh sarnask8@10.0.222.219`
- Verify password in config: `1234qwer`
- Check private key path if using key auth

### Files Not Syncing
- Check `ignore` list in `sftp.json`
- Verify remote path is correct
- Check file permissions on VM

---

**Ready to use!** Press `Ctrl+Shift+P` → `SFTP: Download Project` to sync from VM! 🚀




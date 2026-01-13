# SSH and SCP Troubleshooting Guide

This document helps diagnose and fix common SSH/SCP connection issues when deploying to the VM.

## Quick Diagnostics

Run the diagnostic script:
```powershell
.\TEST_SSH_SCP.ps1
```

This will test all aspects of SSH/SCP connectivity and provide detailed error messages.

## Common Errors and Solutions

### 1. "Host key verification failed"

**Error Message:**
```
Host key verification failed.
```

**Solution:**
```powershell
# Remove old host key
ssh-keygen -R 10.0.222.219

# Or connect manually first to accept the key
ssh sarnask8@10.0.222.219
```

### 2. "Permission denied (publickey,password)"

**Error Message:**
```
Permission denied (publickey,password).
```

**Solutions:**

**Option A: Use password authentication**
```powershell
# Connect with password (will prompt)
ssh sarnask8@10.0.222.219
```

**Option B: Set up SSH keys**
```powershell
# Generate SSH key (if not exists)
ssh-keygen -t rsa -b 4096

# Copy key to VM
ssh-copy-id sarnask8@10.0.222.219

# Or manually copy public key
type $env:USERPROFILE\.ssh\id_rsa.pub | ssh sarnask8@10.0.222.219 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

### 3. "Connection refused" or "Connection timed out"

**Error Message:**
```
ssh: connect to host 10.0.222.219 port 22: Connection refused
```

**Solutions:**
1. **Check if VM is running:**
   ```powershell
   ping 10.0.222.219
   ```

2. **Check if SSH service is running on VM:**
   ```powershell
   ssh sarnask8@10.0.222.219 "sudo systemctl status ssh"
   ```

3. **Check firewall:**
   - Ensure port 22 is open
   - Check Windows Firewall settings
   - Check VM firewall settings

### 4. "No such file or directory" (SCP)

**Error Message:**
```
scp: /home/sarnask8/strapi-crm: No such file or directory
```

**Solution:**
```powershell
# Create directory on VM first
ssh sarnask8@10.0.222.219 "mkdir -p ~/strapi-crm"

# Then retry SCP
scp file.txt sarnask8@10.0.222.219:~/strapi-crm/
```

### 5. "Could not resolve hostname"

**Error Message:**
```
ssh: Could not resolve hostname strapi-vm: Name or service not known
```

**Solution:**
```powershell
# Use IP address instead of hostname
ssh sarnask8@10.0.222.219

# Or set up SSH config (see below)
```

### 6. SCP "Permission denied" on remote directory

**Error Message:**
```
scp: /home/sarnask8/strapi-crm: Permission denied
```

**Solution:**
```powershell
# Check permissions on VM
ssh sarnask8@10.0.222.219 "ls -la ~/strapi-crm"

# Fix permissions if needed
ssh sarnask8@10.0.222.219 "chmod 755 ~/strapi-crm"
```

## SSH Configuration

### Setting up SSH Config File

Create or edit `~/.ssh/config` (Windows: `C:\Users\YourUsername\.ssh\config`):

```
Host strapi-vm
    HostName 10.0.222.219
    User sarnask8
    Port 22
    IdentityFile ~/.ssh/id_rsa
    StrictHostKeyChecking no
    UserKnownHostsFile ~/.ssh/known_hosts
```

Then you can use:
```powershell
ssh strapi-vm
scp file.txt strapi-vm:~/strapi-crm/
```

## PowerShell Script Error Handling

### Before (Bad - Hides Errors)
```powershell
scp file.txt user@host:~/path/ 2>&1 | Out-Null
# Errors are hidden!
```

### After (Good - Shows Errors)
```powershell
$scpOutput = scp file.txt user@host:~/path/ 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: $scpOutput" -ForegroundColor Red
    exit 1
}
```

## Testing Commands

### Test SSH Connection
```powershell
ssh -o ConnectTimeout=10 sarnask8@10.0.222.219 "echo 'Connection OK'"
```

### Test SCP Transfer
```powershell
# Create test file
"Test" | Out-File test.txt

# Transfer
scp test.txt sarnask8@10.0.222.219:~/test.txt

# Verify
ssh sarnask8@10.0.222.219 "cat ~/test.txt"

# Cleanup
ssh sarnask8@10.0.222.219 "rm ~/test.txt"
Remove-Item test.txt
```

### Check Remote Directory
```powershell
ssh sarnask8@10.0.222.219 "ls -la ~/strapi-crm"
```

## Improved Scripts

The following scripts have been updated with better error handling:

1. **SYNC_TO_VM.ps1** - Now shows all SSH/SCP errors
2. **DEPLOY_FIXES_TO_VM.ps1** - Includes error checking and diagnostics
3. **TEST_SSH_SCP.ps1** - Comprehensive diagnostic tool

## Debug Mode

To see detailed SSH/SCP output, use verbose mode:

```powershell
# SSH verbose
ssh -v sarnask8@10.0.222.219

# SCP verbose
scp -v file.txt sarnask8@10.0.222.219:~/path/
```

## Windows-Specific Issues

### OpenSSH Not Installed
```powershell
# Install OpenSSH Client
Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0

# Verify installation
ssh -V
```

### Path Issues with Spaces
```powershell
# Use quotes for paths with spaces
scp "C:\My Files\file.txt" sarnask8@10.0.222.219:~/path/

# Or use PowerShell Join-Path
$localPath = Join-Path $PSScriptRoot "My Files\file.txt"
scp $localPath sarnask8@10.0.222.219:~/path/
```

### Line Ending Issues
SCP should handle line endings automatically, but if you encounter issues:
```powershell
# Use binary mode for binary files
scp -B file.bin sarnask8@10.0.222.219:~/path/
```

## Getting Help

If issues persist:

1. Run `.\TEST_SSH_SCP.ps1` for full diagnostics
2. Check the error messages - they now show detailed output
3. Verify VM is accessible: `ping 10.0.222.219`
4. Test manual connection: `ssh sarnask8@10.0.222.219`
5. Check VM logs: `ssh sarnask8@10.0.222.219 "sudo journalctl -u ssh -n 50"`

## Best Practices

1. **Always test SSH connection first** before running SCP
2. **Check exit codes** - `$LASTEXITCODE` in PowerShell
3. **Show error output** - Don't suppress with `Out-Null`
4. **Use timeouts** - `-o ConnectTimeout=10` for SSH
5. **Verify transfers** - Check files exist on remote after SCP
6. **Handle errors gracefully** - Provide helpful error messages


# Remote Development Setup with jdevs.remote-development-ts

This workspace is configured to use the `jdevs.remote-development-ts` extension for remote TypeScript development with your Strapi CRM project.

## Configuration Overview

The extension is configured to work with your remote VM at `10.0.222.219` using SSH user `sarnask8`.

### Key Settings

- **Remote Host**: `10.0.222.219`
- **Remote User**: `sarnask8`
- **Remote Path**: `~/strapi-crm`
- **Node Version**: 20 (via NVM)
- **TypeScript Compilation**: Enabled with watch mode

## How to Use

### 1. Install the Extension

Make sure you have the `jdevs.remote-development-ts` extension installed in VS Code.

### 2. Open the Workspace

Open the `copilotpy.code-workspace` file to ensure all workspace settings are loaded.

### 3. Start Remote Development

The extension will automatically:
- Sync your local files to the remote VM
- Compile TypeScript on the remote server
- Provide real-time feedback on compilation errors

### 4. Available Debug Configurations

Use the Run and Debug panel (Ctrl+Shift+D) to access these configurations:

- **Launch Strapi on Remote VM (Debug)**: Starts Strapi with debugging enabled on the remote server
- **Build on Remote VM**: Runs the build process remotely
- **Run Tests on Remote VM**: Executes tests on the remote server

### 5. VS Code Tasks

Available tasks (Ctrl+Shift+P → "Tasks: Run Task"):

- **jdevs.remote-development-ts: sync**: Manually sync files to remote
- **jdevs.remote-development-ts: build**: Build the project remotely
- **jdevs.remote-development-ts: dev**: Start development server remotely
- **Remote: Install Dependencies**: Install npm packages on remote
- **Remote: Restart Strapi**: Restart the remote Strapi instance
- **Remote: Check Status**: Check if Strapi is running

## File Synchronization

The following files and directories are excluded from sync:
- `node_modules/**`
- `.git/**`
- `dist/**`
- `.cache/**`
- `.tmp/**`
- `*.log`
- `.vscode/**`

## Remote VM Requirements

Ensure your remote VM has:
- Node.js 20 installed via NVM
- SSH access configured
- Project directory at `~/strapi-crm`

## Troubleshooting

### Connection Issues
- Verify SSH access: `ssh strapi-vm`
- Check Node.js: `ssh strapi-vm "source ~/.nvm/nvm.sh && nvm use 20 && node --version"`

### Compilation Errors
- Check remote TypeScript installation
- Verify tsconfig.json is valid
- Check remote project structure matches local

### Sync Issues
- Manual sync: Run "jdevs.remote-development-ts: sync" task
- Check excluded files in settings.json
- Verify remote directory permissions

## Status Bar

The extension provides a status bar indicator showing:
- Connection status
- Sync status
- Compilation status
- Remote operations status

## Quick Commands

```bash
# Check remote status
ssh strapi-vm "curl -s http://localhost:1337/_health"

# Restart remote Strapi
ssh strapi-vm "cd ~/strapi-crm && pkill -f 'strapi develop' || true && sleep 2 && source ~/.nvm/nvm.sh && nvm use 20 && nohup npm run develop > /tmp/strapi-crm.log 2>&1 &"

# View remote logs
ssh strapi-vm "tail -50 /tmp/strapi-crm.log"
```


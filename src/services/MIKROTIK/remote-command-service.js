/**
 * MikroTik Remote Command Execution Service
 *
 * Executes "remote-command" entities against MikroTik devices using RouterOS API.
 *
 * Supported command types:
 * - script: executes `remoteCommand.ros7Script` via /system/script/add + run + remove
 * - api: executes generic `remoteCommand.parameters.path` with `remoteCommand.parameters.params`
 *
 * Returns a { success, result?, error? } object.
 */

const RouterOSAPI = require('routeros-api').RouterOSAPI;

class RemoteCommandService {
  _createConnection(device) {
    return new RouterOSAPI({
      host: device.ipAddress,
      user: device.username,
      password: device.password,
      port: device.apiPort || 8728,
      timeout: 30,
    });
  }

  async execute(device, remoteCommand) {
    const connection = this._createConnection(device);

    try {
      await connection.connect();

      if (remoteCommand.commandType === 'script') {
        const source = remoteCommand.ros7Script;
        if (!source || typeof source !== 'string' || source.trim().length === 0) {
          throw new Error('Missing ros7Script for script commandType');
        }

        // Use a unique script name to avoid collisions
        const scriptName = `rc_${remoteCommand.id}_${Date.now()}`;

        await connection.write('/system/script/add', [
          `=name=${scriptName}`,
          `=source=${source}`,
        ]);

        // RouterOS expects .id; fetch the created script id
        const created = await connection.write('/system/script/print', [`?name=${scriptName}`]);
        const scriptId = created?.[0]?.['.id'];
        if (!scriptId) {
          throw new Error('Failed to create script on device');
        }

        // Run it
        const runResult = await connection.write('/system/script/run', [`=.id=${scriptId}`]);

        // Remove it
        await connection.write('/system/script/remove', [`=.id=${scriptId}`]);

        await connection.close();
        return { success: true, result: runResult };
      }

      if (remoteCommand.commandType === 'api') {
        const params = remoteCommand.parameters || {};
        const path = params.path;
        const commandParams = params.params;

        if (!path || typeof path !== 'string') {
          throw new Error('Missing parameters.path for api commandType');
        }

        const normalizedParams = Array.isArray(commandParams) ? commandParams : [];
        const apiResult = await connection.write(path, normalizedParams);

        await connection.close();
        return { success: true, result: apiResult };
      }

      throw new Error(`Unsupported commandType: ${remoteCommand.commandType}`);
    } catch (error) {
      await connection.close();
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
const service = new RemoteCommandService();

module.exports = service;
module.exports.RemoteCommandService = RemoteCommandService;



'use strict';

const DasanCLI = require('./dasan-cli-class');

module.exports = {
  /**
   * Wykonaj polecenie CLI na urządzeniu DASAN
   */
  async executeCommand(device, command) {
    const cli = new DasanCLI(
      device.ipAddress,
      device.username,
      device.password,
      device.enablePassword,
      device.connectionType === 'SSH' ? device.sshPort : device.telnetPort
    );

    try {
      await cli.connect();
      
      const commands = command.cliCommands.split('\n').filter(c => c.trim());
      const results = await cli.executeCommands(
        commands,
        command.enableRequired !== false,
        command.configModeRequired === true
      );
      
      cli.disconnect();
      
      const success = !results.some(([cmd, output]) => 
        output.toLowerCase().includes('error') || 
        output.toLowerCase().includes('invalid') ||
        output.toLowerCase().includes('failed')
      );

      return {
        success: success,
        results: results,
        output: results.map(([cmd, output]) => `Command: ${cmd}\nOutput: ${output}`).join('\n\n')
      };
    } catch (error) {
      if (cli) cli.disconnect();
      return {
        success: false,
        error: error.message,
        results: []
      };
    }
  },
};

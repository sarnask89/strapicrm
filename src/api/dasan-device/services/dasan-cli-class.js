const { Client } = require('ssh2');
const EventEmitter = require('events');

class DasanCLI extends EventEmitter {
  constructor(host, username, password, enablePassword = null, port = 22) {
    super();
    this.host = host;
    this.username = username;
    this.password = password;
    this.enablePassword = enablePassword;
    this.port = port;
    this.conn = null;
    this.stream = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.conn = new Client();
      
      this.conn.on('ready', () => {
        this.conn.shell((err, stream) => {
          if (err) {
            reject(err);
            return;
          }
          
          this.stream = stream;
          let output = '';
          
          stream.on('data', (data) => {
            output += data.toString();
            this.emit('data', data.toString());
          });
          
          stream.on('close', () => {
            this.emit('close');
          });
          
          // Wait for initial prompt
          setTimeout(() => {
            resolve(output);
          }, 1000);
        });
      });
      
      this.conn.on('error', (err) => {
        reject(err);
      });
      
      this.conn.connect({
        host: this.host,
        port: this.port,
        username: this.username,
        password: this.password,
        readyTimeout: 20000,
      });
    });
  }

  async sendCommand(command, timeout = 5000) {
    return new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => {
        resolve(output);
      }, timeout);
      
      const dataHandler = (data) => {
        output += data.toString();
      };
      
      this.stream.on('data', dataHandler);
      
      this.stream.write(command + '\n');
      
      setTimeout(() => {
        this.stream.removeListener('data', dataHandler);
        clearTimeout(timer);
        resolve(output);
      }, timeout);
    });
  }

  async login() {
    let output = await this.sendCommand('', 2000);
    
    if (output.includes('Username:') || output.includes('login:')) {
      output = await this.sendCommand(this.username, 2000);
    }
    
    if (output.includes('Password:')) {
      output = await this.sendCommand(this.password, 2000);
    }
    
    return output;
  }

  async enable() {
    let output = await this.sendCommand('enable', 3000);
    
    if (output.includes('Password:') && this.enablePassword) {
      output = await this.sendCommand(this.enablePassword, 3000);
    }
    
    return output;
  }

  async configureTerminal() {
    return await this.sendCommand('configure terminal', 3000);
  }

  async exitConfig() {
    return await this.sendCommand('exit', 2000);
  }

  async writeMemory() {
    return await this.sendCommand('write memory', 5000);
  }

  async executeCommands(commands, enable = true, configMode = false) {
    const results = [];
    
    // Login
    const loginOutput = await this.login();
    results.push(['login', loginOutput]);
    
    // Enable
    if (enable) {
      const enableOutput = await this.enable();
      results.push(['enable', enableOutput]);
    }
    
    // Configure terminal
    if (configMode) {
      const configOutput = await this.configureTerminal();
      results.push(['configure_terminal', configOutput]);
    }
    
    // Execute commands
    for (const cmd of commands) {
      const cmdOutput = await this.sendCommand(cmd.trim(), 10000);
      results.push([cmd, cmdOutput]);
    }
    
    // Exit config
    if (configMode) {
      const exitOutput = await this.exitConfig();
      results.push(['exit_config', exitOutput]);
      
      const saveOutput = await this.writeMemory();
      results.push(['write_memory', saveOutput]);
    }
    
    return results;
  }

  disconnect() {
    if (this.stream) {
      this.stream.end();
    }
    if (this.conn) {
      this.conn.end();
    }
  }
}

module.exports = DasanCLI;










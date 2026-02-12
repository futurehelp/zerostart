import { Client } from 'ssh2';
import { config } from '../config';

export async function getGatewayToken(ipAddress: string): Promise<string | null> {
  return new Promise((resolve) => {
    const conn = new Client();
    
    const privateKey = Buffer.from(config.ssh.privateKey, 'base64').toString('utf-8');
    
    const timeout = setTimeout(() => {
      conn.end();
      resolve(null);
    }, 30000);
    
    conn.on('ready', () => {
      conn.exec('grep CLAWDBOT_GATEWAY_TOKEN /opt/clawdbot.env', (err, stream) => {
        if (err) {
          clearTimeout(timeout);
          conn.end();
          resolve(null);
          return;
        }
        
        let data = '';
        stream.on('data', (chunk: Buffer) => {
          data += chunk.toString();
        });
        
        stream.on('close', () => {
          clearTimeout(timeout);
          conn.end();
          
          const match = data.match(/CLAWDBOT_GATEWAY_TOKEN=(.+)/);
          if (match && match[1]) {
            resolve(match[1].trim());
          } else {
            resolve(null);
          }
        });
      });
    });
    
    conn.on('error', (err) => {
      console.error('SSH error:', err.message);
      clearTimeout(timeout);
      resolve(null);
    });
    
    conn.connect({
      host: ipAddress,
      port: 22,
      username: 'root',
      privateKey: privateKey,
      readyTimeout: 20000,
    });
  });
}

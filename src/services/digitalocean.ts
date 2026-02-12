import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { DODropletResponse } from '../types';

class DigitalOceanService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: 'https://api.digitalocean.com/v2',
      headers: {
        'Authorization': `Bearer ${config.digitalOcean.apiToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createDroplet(name: string, subdomain: string, region?: string, size?: string): Promise<DODropletResponse> {
    const payload: any = {
      name: 'zerostart-' + subdomain,
      region: region || config.digitalOcean.defaultRegion,
      size: size || config.digitalOcean.defaultSize,
      image: 'moltbot',
      tags: ['zerostart'],
    };

    const sshKeyId = config.digitalOcean.sshKeyId;
    if (sshKeyId) {
      const numericId = parseInt(sshKeyId, 10);
      if (!isNaN(numericId)) {
        payload.ssh_keys = [numericId];
      }
    }

    console.log('DO Payload:', JSON.stringify(payload, null, 2));

    const response = await this.client.post<DODropletResponse>('/droplets', payload);
    return response.data;
  }

  async getDroplet(dropletId: number): Promise<DODropletResponse> {
    const response = await this.client.get<DODropletResponse>('/droplets/' + dropletId);
    return response.data;
  }

  async deleteDroplet(dropletId: number): Promise<void> {
    await this.client.delete('/droplets/' + dropletId);
  }

  async getDropletIp(dropletId: number): Promise<string | null> {
    const response = await this.getDroplet(dropletId);
    const publicNetwork = response.droplet.networks.v4.find((n) => n.type === 'public');
    return publicNetwork?.ip_address || null;
  }
}

export const digitalOceanService = new DigitalOceanService();

import axios, { AxiosInstance } from 'axios';
import { config } from '../config';
import { CloudflareRecordResponse } from '../types';

class CloudflareService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: 'https://api.cloudflare.com/client/v4',
      headers: {
        'Authorization': `Bearer ${config.cloudflare.apiToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createDnsRecord(subdomain: string, ipAddress: string): Promise<CloudflareRecordResponse> {
    const response = await this.client.post<CloudflareRecordResponse>(
      `/zones/${config.cloudflare.zoneId}/dns_records`,
      {
        type: 'A',
        name: `${subdomain}.${config.domain}`,
        content: ipAddress,
        ttl: 300,
        proxied: true,
      }
    );

    return response.data;
  }

  async updateDnsRecord(recordId: string, subdomain: string, ipAddress: string): Promise<CloudflareRecordResponse> {
    const response = await this.client.put<CloudflareRecordResponse>(
      `/zones/${config.cloudflare.zoneId}/dns_records/${recordId}`,
      {
        type: 'A',
        name: `${subdomain}.${config.domain}`,
        content: ipAddress,
        ttl: 300,
        proxied: true,
      }
    );

    return response.data;
  }

  async deleteDnsRecord(recordId: string): Promise<void> {
    await this.client.delete(`/zones/${config.cloudflare.zoneId}/dns_records/${recordId}`);
  }

  async findDnsRecord(subdomain: string): Promise<string | null> {
    const response = await this.client.get(
      `/zones/${config.cloudflare.zoneId}/dns_records`,
      {
        params: {
          name: `${subdomain}.${config.domain}`,
          type: 'A',
        },
      }
    );

    const records = response.data.result;
    return records.length > 0 ? records[0].id : null;
  }
}

export const cloudflareService = new CloudflareService();

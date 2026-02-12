import { digitalOceanService } from './digitalocean';
import { cloudflareService } from './cloudflare';
import { supabaseService } from './supabase';
import { config } from '../config';
import { Droplet, CreateDropletRequest } from '../types';

class ProvisionerService {
  private pollingInterval = 10000;
  private maxPollingAttempts = 60;

  async provision(request: CreateDropletRequest): Promise<Droplet> {
    const { user_id, subdomain, region, size } = request;

    const existingDroplet = await supabaseService.getDropletByUserId(user_id);
    if (existingDroplet && existingDroplet.status !== 'destroyed') {
      throw new Error('User already has an active droplet');
    }

    const subdomainTaken = await supabaseService.getDropletBySubdomain(subdomain);
    if (subdomainTaken && subdomainTaken.status !== 'destroyed') {
      throw new Error('Subdomain is already taken');
    }

    const dropletName = 'openclaw-' + subdomain;

    const dropletRecord = await supabaseService.createDropletRecord({
      userId: user_id,
      dropletId: 0,
      name: dropletName,
      subdomain,
      region: region || config.digitalOcean.defaultRegion,
    });

    try {
      const doResponse = await digitalOceanService.createDroplet(
        dropletName,
        subdomain,
        region,
        size
      );

      await supabaseService.updateDropletRecord(dropletRecord.id, {
        droplet_id: doResponse.droplet.id,
      });

      this.pollForIpAndSetupDns(dropletRecord.id, doResponse.droplet.id, subdomain);

      return await supabaseService.getDropletByUserId(user_id) as Droplet;
    } catch (error) {
      await supabaseService.updateDropletRecord(dropletRecord.id, {
        status: 'error',
      });
      throw error;
    }
  }

  private async pollForIpAndSetupDns(
    recordId: string,
    dropletId: number,
    subdomain: string
  ): Promise<void> {
    let attempts = 0;

    const poll = async () => {
      attempts++;

      try {
        const ipAddress = await digitalOceanService.getDropletIp(dropletId);

        if (ipAddress) {
          await cloudflareService.createDnsRecord(subdomain, ipAddress);

          await supabaseService.updateDropletRecord(recordId, {
            ip_address: ipAddress,
            status: 'active',
          });

          console.log('Droplet ' + subdomain + ' is active at ' + ipAddress);
          return;
        }

        if (attempts < this.maxPollingAttempts) {
          setTimeout(poll, this.pollingInterval);
        } else {
          await supabaseService.updateDropletRecord(recordId, {
            status: 'error',
          });
          console.error('Droplet ' + subdomain + ' failed to get IP after ' + attempts + ' attempts');
        }
      } catch (error) {
        console.error('Polling error for ' + subdomain + ':', error);
        if (attempts < this.maxPollingAttempts) {
          setTimeout(poll, this.pollingInterval);
        }
      }
    };

    poll();
  }

  async destroy(userId: string): Promise<void> {
    const droplet = await supabaseService.getDropletByUserId(userId);

    if (!droplet) {
      throw new Error('No droplet found for user');
    }

    if (droplet.droplet_id) {
      await digitalOceanService.deleteDroplet(droplet.droplet_id);
    }

    const dnsRecordId = await cloudflareService.findDnsRecord(droplet.subdomain);
    if (dnsRecordId) {
      await cloudflareService.deleteDnsRecord(dnsRecordId);
    }

    await supabaseService.updateDropletRecord(droplet.id, {
      status: 'destroyed',
    });
  }

  async getStatus(userId: string): Promise<Droplet | null> {
    return supabaseService.getDropletByUserId(userId);
  }
}

export const provisionerService = new ProvisionerService();

import { Router, Request, Response } from 'express';
import { digitalOceanService } from '../services/digitalocean';
import { cloudflareService } from '../services/cloudflare';
import { supabaseService } from '../services/supabase';
import { getGatewayToken } from '../services/ssh';
import { authMiddleware, AuthRequest } from '../utils/auth';

const router = Router();

router.use(authMiddleware);

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { subdomain, region } = req.body;

    if (!subdomain) {
      return res.status(400).json({ error: 'Subdomain is required' });
    }

    const existing = await supabaseService.getDropletByUserId(userId);
    if (existing && existing.status !== 'destroyed' && existing.status !== 'error') {
      return res.status(409).json({ error: 'User already has an active droplet' });
    }

    console.log('Creating droplet for user:', userId, 'subdomain:', subdomain);

    const doResponse = await digitalOceanService.createDroplet(
      'openclaw-' + subdomain,
      subdomain,
      region
    );

    const droplet = await supabaseService.createDroplet({
      userId,
      dropletId: doResponse.droplet.id,
      name: 'openclaw-' + subdomain,
      subdomain,
      region: region || 'nyc3',
    });

    console.log('Droplet created:', droplet);

    res.status(201).json(droplet);
  } catch (error: any) {
    console.error('Error creating droplet:', error);
    res.status(500).json({ error: error.message || 'Failed to create droplet' });
  }
});

router.get('/me', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const droplet = await supabaseService.getDropletByUserId(userId);

    if (!droplet) {
      return res.status(404).json({ error: 'No droplet found for user' });
    }

    if (droplet.status === 'provisioning' && droplet.droplet_id) {
      const ip = await digitalOceanService.getDropletIp(droplet.droplet_id);
      
      if (ip && !droplet.ip_address) {
        console.log('Droplet', droplet.subdomain, 'is active at', ip);
        
        try {
          await cloudflareService.createDnsRecord(droplet.subdomain, ip);
        } catch (dnsError: any) {
          console.error('DNS error:', dnsError.message);
        }

        await supabaseService.updateDroplet(droplet.id, {
          ip_address: ip,
          status: 'active',
        });

        droplet.ip_address = ip;
        droplet.status = 'active';
      }
    }

    if (droplet.status === 'active' && droplet.ip_address && !droplet.gateway_token) {
      console.log('Fetching gateway token for', droplet.subdomain);
      const token = await getGatewayToken(droplet.ip_address);
      
      if (token) {
        console.log('Got gateway token for', droplet.subdomain);
        await supabaseService.updateDroplet(droplet.id, { gateway_token: token });
        droplet.gateway_token = token;
      }
    }

    res.json(droplet);
  } catch (error: any) {
    console.error('Error getting droplet:', error);
    res.status(500).json({ error: error.message || 'Failed to get droplet' });
  }
});

router.delete('/me', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const droplet = await supabaseService.getDropletByUserId(userId);

    if (!droplet) {
      return res.status(404).json({ error: 'No droplet found for user' });
    }

    if (droplet.droplet_id) {
      try {
        await digitalOceanService.deleteDroplet(droplet.droplet_id);
      } catch (doError: any) {
        console.error('DO delete error:', doError.message);
      }
    }

    try {
      await cloudflareService.deleteDnsRecord(droplet.subdomain);
    } catch (dnsError: any) {
      console.error('DNS delete error:', dnsError.message);
    }

    await supabaseService.updateDroplet(droplet.id, { status: 'destroyed' });

    res.json({ message: 'Droplet destroyed successfully' });
  } catch (error: any) {
    console.error('Error deleting droplet:', error);
    res.status(500).json({ error: error.message || 'Failed to delete droplet' });
  }
});

export default router;

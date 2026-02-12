import { Router, Request, Response } from 'express';
import { supabaseService } from '../services/supabase';

const router = Router();

// POST /webhooks/droplet-ready - Called by cloud-init when droplet is ready
router.post('/droplet-ready', async (req: Request, res: Response) => {
  try {
    const { subdomain } = req.body;

    if (!subdomain) {
      return res.status(400).json({ error: 'subdomain is required' });
    }

    const droplet = await supabaseService.getDropletBySubdomain(subdomain);

    if (!droplet) {
      return res.status(404).json({ error: 'Droplet not found' });
    }

    console.log(`Droplet ${subdomain} reported ready`);

    res.json({ message: 'Acknowledged' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ error: message });
  }
});

export default router;

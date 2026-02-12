import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  domain: process.env.DOMAIN || 'zerostart.cloud',
  
  digitalOcean: {
    apiToken: process.env.DO_API_TOKEN || '',
    sshKeyId: process.env.DO_SSH_KEY_ID || '',
    defaultRegion: process.env.DO_DEFAULT_REGION || 'nyc3',
    defaultSize: process.env.DO_DEFAULT_SIZE || 's-2vcpu-4gb',
  },
  
  supabase: {
    url: process.env.SUPABASE_URL || '',
    serviceKey: process.env.SUPABASE_SERVICE_KEY || '',
  },
  
  cloudflare: {
    apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
    zoneId: process.env.CLOUDFLARE_ZONE_ID || '',
  },
  
  ssh: {
    privateKey: process.env.SSH_PRIVATE_KEY || '',
  },
};

export const validateConfig = (): void => {
  const required = [
    'DO_API_TOKEN',
    'SUPABASE_URL',
    'SUPABASE_SERVICE_KEY',
    'CLOUDFLARE_API_TOKEN',
    'CLOUDFLARE_ZONE_ID',
  ];

  for (const key of required) {
    if (!process.env[key]) {
      console.warn('Missing env var:', key);
    }
  }
};

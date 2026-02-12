export interface Droplet {
  id: string;
  user_id: string;
  droplet_id: number;
  name: string;
  ip_address: string | null;
  subdomain: string;
  region: string;
  size: string;
  status: 'provisioning' | 'active' | 'error' | 'destroyed';
  gateway_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface DODropletResponse {
  droplet: {
    id: number;
    name: string;
    status: string;
    networks: {
      v4: Array<{
        ip_address: string;
        type: string;
      }>;
    };
  };
}

export interface CreateDropletRequest {
  user_id: string;
  subdomain: string;
  region?: string;
  size?: string;
}

export interface CloudflareRecordResponse {
  success: boolean;
  result: {
    id: string;
    name: string;
    content: string;
    type: string;
  };
  errors: Array<{ message: string }>;
}

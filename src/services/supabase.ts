import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config';
import { Droplet } from '../types';

class SupabaseService {
  private client: SupabaseClient;

  constructor() {
    this.client = createClient(config.supabase.url, config.supabase.serviceKey);
  }

  async createDroplet(data: {
    userId: string;
    dropletId: number;
    name: string;
    subdomain: string;
    region: string;
  }): Promise<Droplet> {
    const { data: droplet, error } = await this.client
      .from('droplets')
      .insert({
        user_id: data.userId,
        droplet_id: data.dropletId,
        name: data.name,
        subdomain: data.subdomain,
        region: data.region,
        status: 'provisioning',
      })
      .select()
      .single();

    if (error) throw error;
    return droplet;
  }

  async createDropletRecord(data: {
    userId: string;
    dropletId: number;
    name: string;
    subdomain: string;
    region: string;
  }): Promise<Droplet> {
    return this.createDroplet(data);
  }

  async getDropletByUserId(userId: string): Promise<Droplet | null> {
    const { data, error } = await this.client
      .from('droplets')
      .select('*')
      .eq('user_id', userId)
      .in('status', ['provisioning', 'active'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async getDropletBySubdomain(subdomain: string): Promise<Droplet | null> {
    const { data, error } = await this.client
      .from('droplets')
      .select('*')
      .eq('subdomain', subdomain)
      .in('status', ['provisioning', 'active'])
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  async updateDroplet(id: string, updates: Partial<Droplet>): Promise<Droplet> {
    const { data, error } = await this.client
      .from('droplets')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateDropletRecord(id: string, updates: Partial<Droplet>): Promise<Droplet> {
    return this.updateDroplet(id, updates);
  }
}

export const supabaseService = new SupabaseService();

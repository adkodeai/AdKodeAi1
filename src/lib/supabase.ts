import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  system_prompt: string;
  config: Record<string, any>;
  status: 'active' | 'paused' | 'error';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Protocol {
  id: string;
  name: string;
  type: string;
  endpoint: string;
  api_key: string;
  config: Record<string, any>;
  status: 'connected' | 'disconnected' | 'error';
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Tool {
  id: string;
  name: string;
  category: string;
  protocol_id: string;
  definition: Record<string, any>;
  code: string;
  user_id: string;
  created_at: string;
}

export interface Session {
  id: string;
  title: string;
  agent_id: string | null;
  messages: Array<{ role: string; content: string }>;
  code_snapshots: Array<{ timestamp: string; code: string }>;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  files: Record<string, string>;
  agent_id: string | null;
  user_id: string;
  created_at: string;
}

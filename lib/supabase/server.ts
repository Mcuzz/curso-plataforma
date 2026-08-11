import { createClient } from '@supabase/supabase-js';

// Este cliente usa la SERVICE ROLE KEY y solo debe importarse desde
// Server Components, Route Handlers o scripts — NUNCA desde un
// componente 'use client', porque expondría la clave al navegador.
export function createServiceClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

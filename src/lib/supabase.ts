import { createClient } from '@supabase/supabase-js';

// Configuración del proyecto AutoBoard en Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://wzresofkjzwnolutndrm.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6cmVzb2Zranp3bm9sdXRuZHJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1NDM5NTMsImV4cCI6MjA1MDExOTk1M30.QJvLqGdWJqGdWJqGdWJqGdWJqGdWJqGdWJqGdWJqGdWJqGdWJqGdWJqGdWJq';

console.log('🔗 URL de Supabase:', supabaseUrl);
console.log('🔑 Clave de Supabase configurada:', !!supabaseKey);

if (!supabaseKey) {
  console.error('⚠️ NEXT_PUBLIC_SUPABASE_ANON_KEY no está configurada');
}

export const supabase = createClient(supabaseUrl, supabaseKey);


import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_ANON_KEY || ''
);

async function addLegacyUser() {
  const email = 'dani.4.gato123@gmail.com';
  const password = 'admin123';
  
  console.log(`Intentando crear/activar usuario: ${email}`);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: 'Dr. Admin User',
        role: 'admin'
      }
    }
  });

  if (error) {
    console.error('Error:', error.message);
  } else {
    console.log('Usuario creado exitosamente en Supabase.');
    // Confirmar email manualmente via SQL si es necesario, o intentar login directamente
  }
}

addLegacyUser();

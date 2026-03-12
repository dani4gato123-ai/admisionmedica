
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_ANON_KEY || ''
);

async function createTestUsers() {
  console.log('Creating test users...');

  // Create Student
  const studentEmail = 'alumno@admisionmedica.com';
  const studentPass = 'alumno123';
  const { data: sData, error: sErr } = await supabase.auth.signUp({
    email: studentEmail,
    password: studentPass,
    options: { data: { name: 'Alumno de Prueba', role: 'student' } }
  });
  
  if (sErr) console.log('Student signup:', sErr.message);
  else console.log('Student created:', studentEmail);

  // Create Admin
  const adminEmail = 'admin@admisionmedica.com';
  const adminPass = 'admin123';
  const { data: aData, error: aErr } = await supabase.auth.signUp({
    email: adminEmail,
    password: adminPass,
    options: { data: { name: 'Admin de Prueba', role: 'admin' } }
  });

  if (aErr) console.log('Admin signup:', aErr.message);
  else console.log('Admin created:', adminEmail);
}

createTestUsers();

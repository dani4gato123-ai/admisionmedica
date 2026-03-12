
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase credentials missing in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seed() {
  console.log('Seeding Supabase data...');

  // 1. Clear existing data (optional, be careful)
  // await supabase.from('questions').delete().neq('id', 0);
  // await supabase.from('lessons').delete().neq('id', 0);
  // await supabase.from('modules').delete().neq('id', 0);
  // await supabase.from('courses').delete().neq('id', 0);

  // 2. Insert Courses
  const { data: course1, error: e1 } = await supabase
    .from('courses')
    .insert([
      { title: 'EXANI II - SALUD', category: 'Admisión Médica', status: 'active' }
    ])
    .select()
    .single();

  if (e1) console.error('Error inserting course 1:', e1);

  const { data: course2, error: e2 } = await supabase
    .from('courses')
    .insert([
      { title: 'UNACH', category: 'Admisión Médica', status: 'draft' }
    ])
    .select()
    .single();

  if (e2) console.error('Error inserting course 2:', e2);

  if (!course1) return;

  // 3. Insert Modules
  const { data: modules, error: e3 } = await supabase
    .from('modules')
    .insert([
      { course_id: course1.id, title: 'Premedicina', status: 'visible' },
      { course_id: course1.id, title: 'Pensamiento Matemático', status: 'visible' },
      { course_id: course1.id, title: 'Redacción Indirecta', status: 'hidden' }
    ])
    .select();

  if (e3) console.error('Error inserting modules:', e3);
  if (!modules) return;

  const mod1 = modules.find(m => m.title === 'Premedicina');
  if (!mod1) return;

  // 4. Insert Lessons
  const { data: lessons, error: e4 } = await supabase
    .from('lessons')
    .insert([
      { module_id: mod1.id, title: 'Anatomía Humana', type: 'pdf', content_url: 'https://example.com/anatomia.pdf', content_text: 'Estudio de la anatomía humana...' },
      { module_id: mod1.id, title: 'Fisiología: Transporte Celular', type: 'video', content_url: 'https://example.com/video.mp4', content_text: 'Mecanismos de transporte celular...' },
      { module_id: mod1.id, title: 'Quiz: Anatomía del Cráneo', type: 'quiz', content_text: 'Evaluación de conocimientos del cráneo' }
    ])
    .select();

  if (e4) console.error('Error inserting lessons:', e4);
  if (!lessons) return;

  const les3 = lessons.find(l => l.title === 'Quiz: Anatomía del Cráneo');
  if (!les3) return;

  // 5. Insert Questions
  const { error: e5 } = await supabase
    .from('questions')
    .insert([
      {
        lesson_id: les3.id,
        text: '¿Cuál de las siguientes estructuras anatómicas atraviesa el foramen magno del hueso occipital junto con las arterias vertebrales y las raíces espinales del nervio accesorio?',
        options: [
          'Médula oblongada',
          'Bulbo raquídeo (transición a médula espinal)',
          'Nervio hipogloso (XII par)',
          'Arteria meníngea media'
        ],
        correct_option: 1
      }
    ]);

  if (e5) console.error('Error inserting questions:', e5);

  console.log('Seed completed successfully!');
}

seed();

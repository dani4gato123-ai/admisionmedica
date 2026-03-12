import React from "react";
import { BarChart3, TrendingUp, Users, BookOpen, Award } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

const data = [
  { name: 'Ene', estudiantes: 400, aprobados: 240 },
  { name: 'Feb', estudiantes: 300, aprobados: 139 },
  { name: 'Mar', estudiantes: 200, aprobados: 980 },
  { name: 'Abr', estudiantes: 278, aprobados: 390 },
  { name: 'May', estudiantes: 189, aprobados: 480 },
  { name: 'Jun', estudiantes: 239, aprobados: 380 },
  { name: 'Jul', estudiantes: 349, aprobados: 430 },
];

const courseData = [
  { name: 'Anatomía', completados: 85 },
  { name: 'Fisiología', completados: 65 },
  { name: 'Bioquímica', completados: 45 },
  { name: 'Biología', completados: 90 },
];

export function AdminAnalytics() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          Analíticas y Reportes
        </h2>
        <p className="text-sm text-slate-500 font-medium">Métricas clave del rendimiento de los estudiantes y cursos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Users className="w-6 h-6" />
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">Estudiantes Activos</p>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">1,248</h3>
          <p className="text-xs text-green-600 font-bold mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +12% este mes
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">Cursos Completados</p>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">842</h3>
          <p className="text-xs text-green-600 font-bold mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +5% este mes
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-4">
            <Award className="w-6 h-6" />
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">Tasa de Aprobación</p>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">78%</h3>
          <p className="text-xs text-green-600 font-bold mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +2% este mes
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mb-4">
            <BarChart3 className="w-6 h-6" />
          </div>
          <p className="text-sm text-slate-500 font-bold mb-1">Promedio General</p>
          <h3 className="text-3xl font-black text-slate-900 dark:text-white">8.4/10</h3>
          <p className="text-xs text-slate-500 font-bold mt-2 flex items-center gap-1">
            Estable
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Crecimiento de Estudiantes vs Aprobados</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEstudiantes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAprobados" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="estudiantes" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorEstudiantes)" />
                <Area type="monotone" dataKey="aprobados" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAprobados)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Tasa de Finalización por Curso</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="completados" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

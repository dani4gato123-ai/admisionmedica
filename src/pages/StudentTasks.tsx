import React, { useState } from "react";
import { ClipboardList, Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export function StudentTasks() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Simulacro de Anatomía",
      course: "Anatomía Humana",
      dueDate: "Hoy, 23:59",
      status: "pending",
      type: "quiz"
    },
    {
      id: 2,
      title: "Lectura: Sistema Nervioso Central",
      course: "Fisiología",
      dueDate: "Mañana, 18:00",
      status: "pending",
      type: "reading"
    },
    {
      id: 3,
      title: "Cuestionario de Biología Celular",
      course: "Biología",
      dueDate: "Ayer",
      status: "completed",
      type: "quiz"
    }
  ]);
  const [loadingTask, setLoadingTask] = useState<number | null>(null);

  const handleStartTask = (id: number) => {
    setLoadingTask(id);
    setTimeout(() => {
      setTasks(tasks.map(t => t.id === id ? { ...t, status: 'completed' } : t));
      setLoadingTask(null);
    }, 1500);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-primary" />
          Mis Tareas
        </h2>
        <p className="text-sm text-slate-500 font-medium">Gestiona tus actividades pendientes y evaluaciones.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex gap-4">
          <button className="px-4 py-2 text-sm font-bold text-primary border-b-2 border-primary">Pendientes (2)</button>
          <button className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Completadas (1)</button>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.map(task => (
            <div key={task.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <div className="flex gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  task.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-primary/10 text-primary'
                }`}>
                  {task.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : <ClipboardList className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">{task.title}</h3>
                  <p className="text-sm text-slate-500">{task.course}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs font-bold">
                    {task.status === 'completed' ? (
                      <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Completada</span>
                    ) : (
                      <span className="text-amber-600 flex items-center gap-1"><Clock className="w-3 h-3" /> Vence: {task.dueDate}</span>
                    )}
                  </div>
                </div>
              </div>
              {task.status === 'pending' && (
                <button 
                  onClick={() => handleStartTask(task.id)}
                  disabled={loadingTask === task.id}
                  className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap flex items-center gap-2 disabled:opacity-70"
                >
                  {loadingTask === task.id ? <><Loader2 className="w-4 h-4 animate-spin"/> Cargando...</> : "Comenzar"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

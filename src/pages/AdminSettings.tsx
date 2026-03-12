import React, { useState } from "react";
import { Settings, Save, Bell, Shield, Globe, CheckCircle2 } from "lucide-react";

export function AdminSettings() {
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Configuración
        </h2>
        <p className="text-sm text-slate-500 font-medium">Ajustes generales de la plataforma y notificaciones.</p>
      </div>

      {isSaved && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3 text-sm font-bold border border-green-200">
          <CheckCircle2 className="w-5 h-5" />
          Configuración guardada correctamente.
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-slate-400" />
            Ajustes Generales
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Nombre de la Plataforma</label>
              <input type="text" defaultValue="Admisión Médica" className="w-full max-w-md px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Correo de Soporte</label>
              <input type="email" defaultValue="soporte@admisionmedica.com" className="w-full max-w-md px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none" />
            </div>
          </div>
        </div>

        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-slate-400" />
            Notificaciones
          </h3>
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Notificar al registrar un nuevo alumno</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Alertas de inactividad de estudiantes</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Resumen semanal por correo</span>
            </label>
          </div>
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}

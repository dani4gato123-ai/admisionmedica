import React, { useState, useEffect } from "react";
import { Settings, Save, Bell, Shield, Globe, CheckCircle2, Loader2, Sparkles, Mail } from "lucide-react";
import { supabase } from "../lib/supabase";

export function AdminSettings() {
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState({
    siteName: "Admisión Médica",
    supportEmail: "soporte@admisionmedica.com",
    notifyNewStudent: true,
    notifyInactivity: true,
    weeklyDigest: false,
    iaNanoEnabled: true,
    smtpHost: "",
    smtpPort: "587"
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('key', 'global_config')
        .single();
      
      if (data) {
        setConfig(data.value);
      }
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({
          key: 'global_config',
          value: config,
          updated_at: new Date().toISOString()
        });
      
      if (!error) {
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
      }
    } catch (err) {
      console.error("Error saving settings:", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center">Cargando configuración...</div>;

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Configuración del Sistema
        </h2>
        <p className="text-sm text-slate-500 font-medium">Control total sobre la marca, notificaciones e IA.</p>
      </div>

      {isSaved && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3 text-sm font-bold border border-green-200">
          <CheckCircle2 className="w-5 h-5" />
          Configuración guardada correctamente en la nube.
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Branding Section */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 transition-colors hover:bg-slate-50/50">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-slate-400" />
            Identidad y Plataforma
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Nombre de la Academia</label>
              <input 
                type="text" 
                value={config.siteName} 
                onChange={(e) => setConfig({...config, siteName: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none transition-all" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Correo Central de Soporte</label>
              <input 
                type="email" 
                value={config.supportEmail} 
                onChange={(e) => setConfig({...config, supportEmail: e.target.value})}
                className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none transition-all" 
              />
            </div>
          </div>
        </div>

        {/* AI Nano Banana Section */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 transition-colors hover:bg-slate-50/50">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Funciones Inteligentes (IA Nano Banana)
          </h3>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={config.iaNanoEnabled} 
                onChange={(e) => setConfig({...config, iaNanoEnabled: e.target.checked})}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none ring-0 peer-checked:bg-amber-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
            </div>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors">Habilitar IA Banana para generación de imágenes y resúmenes</span>
          </label>
        </div>

        {/* Notifications Section */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 transition-colors hover:bg-slate-50/50">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-slate-400" />
            Centro de Notificaciones (Admin)
          </h3>
          <div className="space-y-4">
            <CheckOption 
              label="Notificar al registrar un nuevo alumno" 
              checked={config.notifyNewStudent} 
              onChange={(val) => setConfig({...config, notifyNewStudent: val})} 
            />
            <CheckOption 
              label="Alertas de inactividad crítica de estudiantes" 
              checked={config.notifyInactivity} 
              onChange={(val) => setConfig({...config, notifyInactivity: val})} 
            />
            <CheckOption 
              label="Resumen semanal consolidado por correo" 
              checked={config.weeklyDigest} 
              onChange={(val) => setConfig({...config, weeklyDigest: val})} 
            />
          </div>
        </div>

        {/* Save Footer */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {isSaving ? "Guardando..." : "Guardar Configuración"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckOption({ label, checked, onChange }: { label: string, checked: boolean, onChange: (val: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <input 
        type="checkbox" 
        checked={checked} 
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary transition-all group-hover:scale-110" 
      />
      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-slate-900 transition-colors">{label}</span>
    </label>
  );
}

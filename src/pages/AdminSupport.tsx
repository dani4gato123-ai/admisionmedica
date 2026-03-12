import React, { useState } from "react";
import { HelpCircle, Mail, MessageSquare, FileText, ExternalLink, CheckCircle2 } from "lucide-react";

export function AdminSupport() {
  const [isSent, setIsSent] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => setIsSent(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-primary" />
          Soporte y Ayuda
        </h2>
        <p className="text-sm text-slate-500 font-medium">Recursos y contacto directo con el equipo técnico.</p>
      </div>

      {isSent && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3 text-sm font-bold border border-green-200">
          <CheckCircle2 className="w-5 h-5" />
          Mensaje enviado correctamente. Te responderemos pronto.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Documentación</h3>
          <p className="text-sm text-slate-500 mb-4">Aprende a utilizar todas las herramientas de la plataforma con nuestras guías paso a paso.</p>
          <button onClick={() => alert("Función en desarrollo: Abrirá el manual de usuario en PDF.")} className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
            Ver manual de usuario <ExternalLink className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Chat en Vivo</h3>
          <p className="text-sm text-slate-500 mb-4">Habla con un asesor técnico en tiempo real para resolver problemas urgentes.</p>
          <button onClick={() => alert("Función en desarrollo: Iniciará un chat con soporte técnico.")} className="text-primary font-bold text-sm flex items-center gap-1 hover:underline">
            Iniciar chat ahora
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow md:col-span-2">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-4">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Contacto por Correo</h3>
          <p className="text-sm text-slate-500 mb-4">Envíanos un mensaje detallado y te responderemos en menos de 24 horas.</p>
          
          <form onSubmit={handleSend} className="space-y-4 mt-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Asunto</label>
              <input type="text" required placeholder="Ej. Problema con un curso" className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Mensaje</label>
              <textarea rows={4} required placeholder="Describe tu problema..." className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none resize-none"></textarea>
            </div>
            <button type="submit" className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors">
              Enviar Mensaje
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

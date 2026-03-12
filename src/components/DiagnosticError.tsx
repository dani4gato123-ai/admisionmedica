import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, ChevronRight, Info, CheckCircle2 } from 'lucide-react';
import { useDiagnostics } from '../context/DiagnosticContext';
import { supabase } from '../lib/supabase';

export function DiagnosticError() {
  const { errors, clearErrors } = useDiagnostics();
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        setIsAdmin(profile?.role === 'admin');
      }
    };
    checkRole();
  }, []);

  // No ocultar el componente aunque no haya errores, el usuario quiere verlo siempre.
  
  return (
    <div className="fixed bottom-4 left-4 z-[9999]">
      {/* Small floating icon */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`p-3 rounded-full shadow-lg transition-all transform hover:scale-110 ${
          errors.length > 0 ? 'bg-amber-500 animate-pulse' : 'bg-green-500'
        } text-white`}
      >
        <AlertTriangle className="w-6 h-6" />
        {errors.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-[10px] font-bold px-1.5 rounded-full border-2 border-white">
            {errors.length}
          </span>
        )}
      </button>

      {/* Modal/Overlay */}
      {isOpen && (
        <div className="absolute bottom-16 left-0 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-500" />
              Reporte de Diagnóstico
            </h3>
            <div className="flex gap-2">
              <button onClick={clearErrors} className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-tighter">Limpiar</button>
              <button onClick={() => setIsOpen(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto p-4 space-y-4">
            {errors.length === 0 ? (
              <div className="py-8 text-center">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-slate-900">Sistema Operativo</p>
                <p className="text-[10px] text-slate-500">No se han detectado errores críticos.</p>
              </div>
            ) : errors.map((err, i) => (
              <div key={i} className="p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-900/20">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black text-red-600 dark:text-red-400">{err.code}</span>
                  <span className="text-[9px] text-slate-400">{new Date(err.timestamp).toLocaleTimeString()}</span>
                </div>
                
                {isAdmin ? (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{err.message}</p>
                    {err.solution && (
                      <div className="mt-2 pt-2 border-t border-red-200/50 dark:border-red-800/50">
                        <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Posible Solución:</p>
                        <p className="text-[10px] text-slate-600 dark:text-slate-400 italic flex items-start gap-1">
                          <ChevronRight className="w-3 h-3 flex-shrink-0 mt-0.5" />
                          {err.solution}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Ocurrió un error en la plataforma. Por favor comparte el código <span className="font-bold">{err.code}</span> con tu administrador.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

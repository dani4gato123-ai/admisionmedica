import React, { useState, useEffect } from "react";
import { Users, Search, Mail, CheckCircle2, AlertCircle, MoreVertical, ShieldAlert, X, Trash2, Upload, Download } from "lucide-react";
import { supabase } from "../lib/supabase";

export function AdminStudents() {
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  // Invite Modal State
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteStatus, setInviteStatus] = useState<{type: 'success' | 'error', msg: string, link?: string} | null>(null);
  const [isInviting, setIsInviting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<number | null>(null);

  // Actions Menu State
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student');
      
      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInviting(true);
    setInviteStatus(null);
    try {
      // In a pure Supabase setup without edge functions, we'd use signUp
      // For now, we simulate the invite link to the register page
      const inviteUrl = `${window.location.origin}/register?email=${encodeURIComponent(inviteEmail)}&name=${encodeURIComponent(inviteName)}`;
      
      setInviteStatus({ 
        type: 'success', 
        msg: "Enlace de registro generado. Compártelo con el alumno.", 
        link: inviteUrl 
      });
      
      setInviteName("");
      setInviteEmail("");
    } catch (error) {
      setInviteStatus({ type: 'error', msg: "Error al generar la invitación." });
    } finally {
      setIsInviting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      fetchStudents();
      setOpenMenuId(null);
      setShowDeleteModal(null);
    } catch (error) {
      console.error("Error deleting student profile:", error);
      alert("Error al eliminar el perfil. Nota: La cuenta de autenticación debe ser eliminada desde el panel de Supabase.");
    }
  };

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const downloadStudentsTemplate = () => {
    const csvContent = "nombre,email,password,curso_id\nJuan Perez,juan@ejemplo.com,temp123,1\nMaria Garcia,maria@ejemplo.com,temp123,";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "plantilla_alumnos.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setIsLoading(true);
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length < 2) return;

      // Identify separator (comma or semicolon)
      const firstLine = lines[0];
      const separator = firstLine.includes(';') ? ';' : ',';
      
      const rawHeaders = firstLine.split(separator).map(h => h.trim().toLowerCase());
      
      // Map common Spanish headers to internal keys
      const headerMap: { [key: string]: string } = {
        'nombre': 'nombre',
        'email': 'email',
        'correo': 'email',
        'password': 'password',
        'contraseña': 'password',
        'curso_id': 'curso_id',
        'curso': 'curso_id'
      };

      const headers = rawHeaders.map(h => headerMap[h] || h);
      
      let successCount = 0;
      let errorCount = 0;

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(separator).map(v => v.trim());
        const data: any = {};
        headers.forEach((h, index) => {
          if (h && values[index]) data[h] = values[index];
        });

        if (!data.email) {
          errorCount++;
          continue;
        }

        try {
          // 1. Create user in auth (Note: In production you'd use a service role via edge function)
          // For this simulation/prototype, we use signUp which sends confirm emails
          const { data: authData, error: authError } = await supabase.auth.signUp({
            email: data.email,
            password: data.password || 'temp123',
            options: {
              data: {
                name: data.nombre,
                role: 'student'
              }
            }
          });

          if (authError) throw authError;

          // 2. The trigger handle_new_user should create the profile. 
          // Let's add the enrollment if curso_id is present
          if (data.curso_id && authData.user) {
            await supabase.from('enrollments').insert({
              user_id: authData.user.id,
              course_id: data.curso_id
            });
          }
          successCount++;
        } catch (err) {
          console.error("Error importing student:", err);
          errorCount++;
        }
      }

      alert(`Importación finalizada.\nÉxito: ${successCount}\nErrores: ${errorCount}`);
      fetchStudents();
      setIsLoading(false);
    };

    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Gestión de Alumnos
          </h2>
          <p className="text-sm text-slate-500 font-medium">Administra los accesos y el progreso de tus estudiantes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={downloadStudentsTemplate}
            className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" /> Plantilla CSV
          </button>
          <label className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm cursor-pointer">
            <Upload className="w-4 h-4" /> Subir CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
          </label>
          <button 
            onClick={() => setIsInviteModalOpen(true)}
            className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Mail className="w-4 h-4" /> Invitar Alumno
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Buscar por nombre o correo..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
          <div className="text-sm font-medium text-slate-500">
            {filteredStudents.length} alumnos encontrados
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/30">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Alumno</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Contacto</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Estado</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    Cargando alumnos...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    No se encontraron alumnos con esos criterios.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {student.avatar ? (
                          <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">{student.name}</p>
                          <p className="text-[10px] text-slate-500">ID: {student.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-600 dark:text-slate-400">{student.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      {student.is_verified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <CheckCircle2 className="w-3 h-3" /> ACTIVO
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                          <AlertCircle className="w-3 h-3" /> PENDIENTE
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right relative">
                      <button 
                        onClick={() => setOpenMenuId(openMenuId === student.id ? null : student.id)}
                        className="p-2 text-slate-400 hover:text-primary transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      {openMenuId === student.id && (
                        <div className="absolute right-6 top-12 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 py-1 z-10">
                          <button 
                            onClick={() => setShowDeleteModal(student.id)}
                            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" /> Eliminar Alumno
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                Invitar Nuevo Alumno
              </h3>
              <button 
                onClick={() => {
                  setIsInviteModalOpen(false);
                  setInviteStatus(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {inviteStatus && (
                <div className={`mb-6 p-4 rounded-lg text-sm flex flex-col gap-2 ${
                  inviteStatus.type === 'success' 
                    ? 'bg-green-50 text-green-700 border border-green-200' 
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  <div className="flex items-center gap-2 font-bold">
                    {inviteStatus.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    {inviteStatus.msg}
                  </div>
                  {inviteStatus.link && (
                    <div className="mt-2 text-xs">
                      <p className="mb-1 font-medium text-slate-600">Enlace de activación (Cópialo para enviarlo):</p>
                      <div className="bg-white p-2 rounded border border-green-200 break-all select-all font-mono">
                        {inviteStatus.link}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleInvite} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Nombre Completo</label>
                  <input 
                    type="text" 
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Ej. Juan Pérez"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Correo Electrónico</label>
                  <input 
                    type="email" 
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="juan@ejemplo.com"
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none"
                    required
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsInviteModalOpen(false)}
                    className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={isInviting}
                    className="flex-1 px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    {isInviting ? "Generando..." : "Generar Invitación"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">¿Eliminar Alumno?</h3>
            <p className="text-slate-500 mb-6">
              Estás a punto de eliminar a este alumno. Se borrará todo su progreso y acceso. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={() => setShowDeleteModal(null)}
                className="px-6 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={() => handleDelete(showDeleteModal)}
                className="px-6 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

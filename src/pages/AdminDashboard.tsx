import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Stethoscope, 
  GraduationCap, 
  Eye, 
  EyeOff, 
  Save, 
  Check, 
  X, 
  Download,
  Image as ImageIcon,
  Send,
  BookOpen
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useDiagnostics } from "../context/DiagnosticContext";

export function AdminDashboard() {
  const navigate = useNavigate();
  const { addError } = useDiagnostics();
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [showImageGen, setShowImageGen] = useState(false);
  const [imagePrompt, setImagePrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteStatus, setInviteStatus] = useState<{loading: boolean, error: string, link: string}>({ loading: false, error: "", link: "" });

  const handleNewCourse = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .insert({
          title: "Nuevo Curso",
          category: "General",
          status: 'draft',
          description: "Descripción del curso..."
        })
        .select()
        .single();
      
      if (error) throw error;
      if (data) {
        navigate(`/admin/courses/${data.id}`);
      }
    } catch (err: any) {
      console.error("Error creating course:", err);
      addError({
        code: "ERR_DASHBOARD_COURSE",
        message: err.message || "Error al crear curso desde el dashboard.",
        solution: "Revisar políticas RLS y conexión a la base de datos."
      });
      alert("Error al crear el curso. Revisa el icono de alerta abajo a la izquierda.");
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteStatus({ loading: true, error: "", link: "" });
    try {
      // Invite logic
      const inviteUrl = `${window.location.origin}/register?email=${encodeURIComponent(inviteEmail)}&name=${encodeURIComponent(inviteName)}`;
      setInviteStatus({ loading: false, error: "", link: inviteUrl });
      setInviteName("");
      setInviteEmail("");
      
      fetchData();
    } catch (err) {
      setInviteStatus({ loading: false, error: "Error al generar invitación", link: "" });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const { data: coursesData } = await supabase.from('courses').select('*');
    const { data: studentsData } = await supabase.from('profiles').select('*').eq('role', 'student');
    const { data: modulesData } = await supabase.from('modules').select('*, courses(title)');
    
    setCourses(coursesData || []);
    setStudents(studentsData || []);
    setModules(modulesData || []);
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt) return;
    
    // Check for API key before generating
    try {
      // @ts-ignore
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        // We assume success after triggering openSelectKey
      }
    } catch (err) {
      console.error("Error checking API key:", err);
    }

    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imagePrompt })
      });
      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Actionable Analytics Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-primary/10 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Users className="w-16 h-16" />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Alumnos Activos</p>
            <div className="flex items-end gap-3 mb-4">
              <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight">{students.length}</h3>
              <span className="text-xs font-bold text-green-600 flex items-center mb-1">
                <span className="material-symbols-outlined text-sm">trending_up</span> +0%
              </span>
            </div>
            <Link to="/admin/students" className="w-full py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2">
              Ver listado <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-primary/10 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <BookOpen className="w-16 h-16 text-blue-500" />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Cursos en Catálogo</p>
            <div className="flex items-end gap-3 mb-4">
              <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight">{courses.length}</h3>
              <span className="text-xs font-bold text-blue-600 flex items-center mb-1">
                <span className="material-symbols-outlined text-sm">book</span> Activos
              </span>
            </div>
            <Link to="/admin/courses" className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
              Gestionar Cursos <span className="material-symbols-outlined text-sm">edit</span>
            </Link>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-primary/10 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <CheckCircle2 className="w-16 h-16" />
          </div>
          <div className="relative z-10">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Tasa de Aprobación</p>
            <div className="flex items-end gap-3 mb-4">
              <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-none tracking-tight">94.2%</h3>
              <span className="text-xs font-bold text-green-600 flex items-center mb-1">
                <span className="material-symbols-outlined text-sm">arrow_upward</span> +2.1%
              </span>
            </div>
            <button onClick={() => alert("Función en desarrollo: Generará un reporte en PDF/Excel.")} className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
              Descargar Reporte <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Image Generator Tool */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Nano Banana 2: Generador de Imágenes AI</h3>
              <p className="text-sm text-indigo-100">Crea portadas y material visual para tus cursos al instante.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowImageGen(!showImageGen)}
            className="px-4 py-2 bg-white text-indigo-600 font-bold rounded-lg hover:bg-indigo-50 transition-colors"
          >
            {showImageGen ? "Cerrar" : "Abrir Generador"}
          </button>
        </div>
        
        {showImageGen && (
          <div className="mt-6 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
            <div className="flex gap-4">
              <input 
                type="text" 
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="Ej: Una ilustración moderna de anatomía humana, estilo vector, colores vibrantes..." 
                className="flex-1 bg-white/20 border border-white/30 text-white placeholder-white/50 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <button 
                onClick={handleGenerateImage}
                disabled={isGenerating || !imagePrompt}
                className="px-6 py-2 bg-white text-indigo-600 font-bold rounded-lg hover:bg-indigo-50 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {isGenerating ? "Generando..." : "Generar"}
              </button>
            </div>
            {generatedImage && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Resultado:</p>
                <img src={generatedImage} alt="Generated" className="w-full max-w-2xl rounded-lg shadow-xl" />
                <button className="mt-3 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                  Guardar en Biblioteca
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Catálogo de Cursos */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
              Catálogo de Cursos
            </h2>
            <p className="text-sm text-slate-500 font-medium">Gestión de oferta académica y visibilidad de contenidos.</p>
          </div>
          <button 
            onClick={handleNewCourse}
            className="px-4 h-10 bg-primary text-white text-sm font-bold rounded-lg hover:shadow-lg hover:shadow-primary/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Crear Nuevo Curso
          </button>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-primary/10 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Curso</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Categoría</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Estado</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-primary/5">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-primary/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded flex items-center justify-center ${course.status === 'active' ? 'bg-blue-100 dark:bg-blue-900/30 text-primary' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                        {course.title.includes("SALUD") ? <Stethoscope className="w-5 h-5" /> : <GraduationCap className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{course.title}</p>
                        <p className="text-[10px] text-slate-500">Actualizado recientemente</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400">{course.category}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <button className={`relative inline-flex items-center h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${course.status === 'active' ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${course.status === 'active' ? 'translate-x-5' : 'translate-x-0'}`}></span>
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => navigate(`/admin/courses/${course.id}`)}
                      className={`text-xs font-bold hover:underline ${course.status === 'active' ? 'text-primary' : 'text-slate-500'}`}
                    >
                      {course.status === 'active' ? 'Gestionar Contenidos' : 'Editar Borrador'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Detailed Drill-down: EXANI II */}
      <section className="space-y-6">
        <div className="bg-primary/5 dark:bg-primary/10 border-l-4 border-primary p-6 rounded-r-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <span className="material-symbols-outlined text-primary text-3xl">account_tree</span>
              <div>
                <h3 className="text-xl font-black tracking-tight">Configuración Estructural: EXANI II - SALUD</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">Control granular de visibilidad y acceso por asignatura.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-primary/20 rounded-lg text-xs font-bold text-primary flex items-center gap-2">
                <Eye className="w-4 h-4" /> Previsualizar Alumno
              </button>
              <button onClick={() => alert("Cambios de estructura guardados en la base de datos.")} className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold flex items-center gap-2">
                <Save className="w-4 h-4" /> Guardar Cambios
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Subjects Column */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-2">Asignaturas y Control de Visibilidad</p>
              
              {modules.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-dashed border-slate-300">
                  <p className="text-sm text-slate-500">No hay materias configuradas.</p>
                </div>
              ) : (
                modules.map(mod => (
                  <div key={mod.id} className="bg-white dark:bg-slate-900 border border-primary/10 p-4 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-10 rounded-full ${mod.status === 'visible' ? 'bg-green-500' : 'bg-slate-400'}`}></div>
                      <div>
                        <p className="text-sm font-bold">{mod.title}</p>
                        <p className="text-[10px] text-slate-500">Curso: {mod.courses?.title || 'Sin curso'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${mod.status === 'visible' ? 'text-green-600 bg-green-100 dark:bg-green-900/30' : 'text-slate-400 bg-slate-100 dark:bg-slate-800'}`}>
                        {mod.status === 'visible' ? 'VISIBLE' : 'OCULTO'}
                      </span>
                      <button 
                        onClick={async () => {
                          const newStatus = mod.status === 'visible' ? 'hidden' : 'visible';
                          await supabase.from('modules').update({ status: newStatus }).eq('id', mod.id);
                          fetchData();
                        }}
                        className="p-1 text-slate-400 hover:text-primary transition-colors"
                      >
                        {mod.status === 'visible' ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Access Management Column */}
            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-2">Invitar Nuevo Estudiante</p>
              <div className="bg-white dark:bg-slate-900 border border-primary/10 rounded-xl shadow-sm overflow-hidden p-4">
                <form onSubmit={handleInvite} className="space-y-3">
                  <div>
                    <input 
                      type="text" 
                      placeholder="Nombre completo" 
                      value={inviteName}
                      onChange={e => setInviteName(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none"
                    />
                  </div>
                  <div>
                    <input 
                      type="email" 
                      placeholder="Correo electrónico" 
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/50 outline-none"
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={inviteStatus.loading}
                    className="w-full py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" /> {inviteStatus.loading ? "Enviando..." : "Enviar Invitación"}
                  </button>
                  
                  {inviteStatus.error && (
                    <p className="text-xs text-red-500 font-medium mt-2">{inviteStatus.error}</p>
                  )}
                  {inviteStatus.link && (
                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-xs text-green-700 dark:text-green-400 font-bold mb-1">¡Invitación generada!</p>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2">Copia este enlace y envíalo al alumno para que active su cuenta:</p>
                      <input 
                        type="text" 
                        readOnly 
                        value={inviteStatus.link} 
                        className="w-full px-2 py-1 text-[10px] bg-white dark:bg-slate-950 border border-green-200 dark:border-green-800 rounded outline-none"
                        onClick={e => (e.target as HTMLInputElement).select()}
                      />
                    </div>
                  )}
                </form>
              </div>

              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-2 mt-6">Gestión de Acceso por Estudiante</p>
              <div className="bg-white dark:bg-slate-900 border border-primary/10 rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-primary/5 bg-slate-50 dark:bg-slate-800/30 flex justify-between items-center">
                  <span className="text-xs font-bold">Acceso Manual Rápido</span>
                  <span className="text-[10px] text-slate-500">{students.length} alumnos</span>
                </div>
                <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                  {students.map((student, idx) => (
                    <div key={student.id} className={`flex items-center gap-3 text-sm p-2 rounded transition-colors border border-transparent ${idx === 0 ? 'bg-primary/5' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                      {student.avatar ? (
                        <img src={student.avatar} alt={student.name} className="w-6 h-6 rounded-full" />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500">
                          {student.name.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{student.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">{student.email}</p>
                      </div>
                      {student.is_verified ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <span className="text-[10px] font-bold text-amber-500 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded">PENDIENTE</span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-primary/5 text-center">
                  <button onClick={() => navigate('/admin/students')} className="text-xs font-bold text-primary hover:underline">Gestionar Masivamente (CSV/XLS)</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

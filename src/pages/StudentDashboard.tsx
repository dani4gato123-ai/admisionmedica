import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Play, 
  Check, 
  Clock, 
  Target, 
  Flame, 
  Layers, 
  Lock, 
  Filter,
  MoreHorizontal
} from "lucide-react";

import { supabase } from "../lib/supabase";

export function StudentDashboard() {
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();
        
        setUser(profile);

        // Fetch enrolled courses
        const { data: enrollments } = await supabase
          .from('enrollments')
          .select('*, courses(*)')
          .eq('user_id', authUser.id);
        
        setEnrolledCourses(enrollments?.map(e => e.courses) || []);
      }
      setIsLoading(false);
    };

    fetchUserData();
  }, []);

  if (isLoading) return <div className="h-screen flex items-center justify-center">Cargando dashboard...</div>;

  const mainCourse = enrolledCourses[0];

  return (
    <div className="space-y-8">
      {/* Action & Progress Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Next Unit Card (Primary Focus) */}
        {mainCourse ? (
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-9xl text-primary">biotech</span>
            </div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full mb-6">
                <span className="material-symbols-outlined text-sm">bolt</span>
                SIGUIENTE PASO
              </div>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-2 leading-tight">{mainCourse.title}</h3>
              <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-md leading-relaxed">
                Continúa con tu formación médica. Tienes lecciones pendientes por completar.
              </p>
            </div>
            <div className="flex items-center gap-4 relative z-10">
              <button 
                onClick={() => navigate(`/student/course/${mainCourse.id}/learn`)}
                className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary/20"
              >
                <span>Continuar Curso</span>
                <Play className="w-5 h-5 fill-current" />
              </button>
              <button onClick={() => navigate("/student/courses")} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium px-4">
                Ver mis cursos
              </button>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-center">
            <Layers className="w-16 h-16 text-slate-300 mb-4" />
            <h3 className="text-xl font-bold mb-2">No estás inscrito en ningún curso</h3>
            <p className="text-slate-500 mb-6">Explora el catálogo para comenzar tu formación.</p>
            <button 
              onClick={() => navigate("/student/courses")}
              className="px-6 py-2 bg-primary text-white font-bold rounded-lg shadow-md"
            >
              Ver Catálogo
            </button>
          </div>
        )}

        {/* Circular Progress Tracker */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-44 h-44 mb-6">
            <div className="w-full h-full rounded-full flex items-center justify-center" style={{ background: "conic-gradient(#0d48a0 68%, #e2e8f0 0)" }}>
              <div className="bg-white dark:bg-slate-900 rounded-full w-[88%] h-[88%] flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-slate-900 dark:text-white">68%</span>
                <span className="text-xs text-slate-500 font-bold tracking-widest uppercase">Global</span>
              </div>
            </div>
          </div>
          <h4 className="text-lg font-bold mb-1">¡Buen ritmo, {user?.name?.split(' ')[0] || 'Carlos'}!</h4>
          <p className="text-sm text-slate-500">Has completado gran parte de tus objetivos de esta semana.</p>
        </div>
      </div>

      {/* Daily Progress Timeline */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Tu Progreso Diario</h3>
            <p className="text-sm text-slate-500">Seguimiento de micro-hábitos de estudio</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => alert("Función en desarrollo: Filtrar progreso por materia o fecha.")} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-8 relative">
            {/* Vertical Line */}
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700"></div>
            
            {/* Timeline Item 1 */}
            <div className="relative pl-12">
              <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-green-500 border-4 border-white dark:border-slate-900 flex items-center justify-center shadow-sm">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white leading-tight">Bioquímica: Metabolismo de Lípidos</h4>
                  <p className="text-sm text-slate-500 mt-1">Sesión de 12 min completada con 95% de acierto.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">08:30 AM</span>
              </div>
            </div>

            {/* Timeline Item 2 */}
            <div className="relative pl-12">
              <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-green-500 border-4 border-white dark:border-slate-900 flex items-center justify-center shadow-sm">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white leading-tight">Flashcards: Anatomía del Cráneo</h4>
                  <p className="text-sm text-slate-500 mt-1">Repaso espaciado de 20 tarjetas finalizado.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">10:15 AM</span>
              </div>
            </div>

            {/* Timeline Item 3 (Current) */}
            <div className="relative pl-12">
              <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-primary border-4 border-primary/20 flex items-center justify-center shadow-lg shadow-primary/20">
                <MoreHorizontal className="w-5 h-5 text-white" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-primary leading-tight">Fisiología: Transporte Celular</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">Próxima sesión recomendada (5 min).</p>
                </div>
                <span className="text-xs font-bold text-primary">AHORA</span>
              </div>
            </div>

            {/* Timeline Item 4 (Future) */}
            <div className="relative pl-12 opacity-50">
              <div className="absolute left-0 top-1 w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 border-4 border-white dark:border-slate-900 flex items-center justify-center">
                <Lock className="w-5 h-5 text-slate-400" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white leading-tight">Simulacro: Preguntas de Admisión</h4>
                  <p className="text-sm text-slate-500 mt-1">Desbloqueado tras completar Fisiología.</p>
                </div>
                <span className="text-xs font-bold text-slate-400">TARDE</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Habits Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Racha actual</p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black">14 Días</span>
            <Flame className="w-6 h-6 text-orange-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Micro-unidades</p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black">128</span>
            <Layers className="w-6 h-6 text-blue-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tiempo Total</p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black">42.5h</span>
            <Clock className="w-6 h-6 text-green-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Precisión</p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black">89%</span>
            <Target className="w-6 h-6 text-purple-500" />
          </div>
        </div>
      </div>
    </div>
  );
}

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
  
  const [stats, setStats] = useState({
    streak: 0,
    units: 0,
    time: "0h",
    precision: 0
  });
  const [timeline, setTimeline] = useState<any[]>([]);
  const [globalProgress, setGlobalProgress] = useState(0);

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
        
        const courses = enrollments?.map(e => e.courses) || [];
        setEnrolledCourses(courses);

        // Fetch progress
        const { data: progressData } = await supabase
          .from('progress')
          .select('*, lessons(title)')
          .eq('user_id', authUser.id)
          .order('updated_at', { ascending: false });

        if (progressData) {
          const completedCount = progressData.filter(p => p.status === 'completed').length;
          const avgScore = progressData.length > 0 ? progressData.reduce((acc, curr) => acc + (curr.score || 0), 0) / progressData.length : 0;
          
          // Calculate Streak (Simplified: Count consecutive days with activity)
          const distinctDays = new Set(progressData.map(p => new Date(p.updated_at).toDateString()));
          
          setStats({
            streak: distinctDays.size,
            units: completedCount,
            time: `${(completedCount * 0.5).toFixed(1)}h`, // Estimation based on 30min per unit
            precision: Math.round(avgScore)
          });

          setTimeline(progressData.slice(0, 4).map(p => ({
            title: (p.lessons as any)?.title || "Lección completada",
            desc: p.status === 'completed' ? `Completada con ${p.score}% de acierto.` : "Intento realizado.",
            time: new Date(p.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isCurrent: false,
            isFuture: false,
            isCompleted: p.status === 'completed'
          })));

          // Global Progress Estimation
          const totalLessonsExpected = courses.length * 50; // Arbitrary base for now
          setGlobalProgress(Math.min(100, Math.round((completedCount / totalLessonsExpected) * 100)) || 0);
        }
      }
      setIsLoading(false);
    };

    fetchUserData();
  }, []);

  if (isLoading) return <div className="h-screen flex items-center justify-center">Cargando dashboard real...</div>;

  const mainCourse = enrolledCourses[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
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
            <div className="w-full h-full rounded-full flex items-center justify-center" style={{ background: `conic-gradient(#0d48a0 ${globalProgress}%, #e2e8f0 0)` }}>
              <div className="bg-white dark:bg-slate-900 rounded-full w-[88%] h-[88%] flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-slate-900 dark:text-white">{globalProgress}%</span>
                <span className="text-xs text-slate-500 font-bold tracking-widest uppercase">Global</span>
              </div>
            </div>
          </div>
          <h4 className="text-lg font-bold mb-1">¡Buen ritmo, {user?.name?.split(' ')[0] || 'Estudiante'}!</h4>
          <p className="text-sm text-slate-500">Has completado {stats.units} micro-unidades de aprendizaje.</p>
        </div>
      </div>

      {/* Daily Progress Timeline */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Actividad Reciente</h3>
            <p className="text-sm text-slate-500">Tus últimos pasos en la plataforma</p>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-8 relative">
            {timeline.length > 0 ? (
              <>
                <div className="absolute left-[19px] top-2 bottom-2 w-px bg-slate-200 dark:bg-slate-700"></div>
                {timeline.map((item, idx) => (
                  <div key={idx} className="relative pl-12">
                    <div className={`absolute left-0 top-1 w-10 h-10 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center shadow-sm ${item.isCompleted ? 'bg-green-500' : 'bg-primary'}`}>
                      {item.isCompleted ? <Check className="w-5 h-5 text-white" /> : <Play className="w-4 h-4 text-white fill-current" />}
                    </div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white leading-tight">{item.title}</h4>
                        <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-400">{item.time}</span>
                    </div>
                  </div>
                ))}
              </>
            ) : (
                <div className="text-center py-10 opacity-50">
                   <Clock className="w-12 h-12 mx-auto mb-2 text-slate-300" />
                   <p className="font-bold">No hay actividad reciente aún.</p>
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Habits Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatItem label="Racha actual" value={`${stats.streak} Días`} icon={<Flame className="w-6 h-6 text-orange-500" />} />
        <StatItem label="Micro-unidades" value={stats.units.toString()} icon={<Layers className="w-6 h-6 text-blue-500" />} />
        <StatItem label="Tiempo Total" value={stats.time} icon={<Clock className="w-6 h-6 text-green-500" />} />
        <StatItem label="Precisión" value={`${stats.precision}%`} icon={<Target className="w-6 h-6 text-purple-500" />} />
      </div>
    </div>
  );
}

function StatItem({ label, value, icon }: { label: string, value: string, icon: any }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800 transition-all hover:scale-[1.02] shadow-sm">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{label}</p>
      <div className="flex items-center gap-2">
        <span className="text-2xl font-black">{value}</span>
        {icon}
      </div>
    </div>
  );
}

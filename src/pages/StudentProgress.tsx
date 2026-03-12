import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Trophy, Download, Medal, Clock, PlayCircle, FileText, HelpCircle, Award, Sparkles } from "lucide-react";
import { jsPDF } from "jspdf";
import { supabase } from "../lib/supabase";

export function StudentProgress() {
  const [progress, setProgress] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [modules, setModules] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        setUserId(authUser.id);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();
        setUserProfile(profile);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (userId) {
      fetchData();
    }
  }, [userId]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch progress
      const { data: progressData } = await supabase
        .from('progress')
        .select('*')
        .eq('user_id', userId);
      setProgress(progressData || []);

      // 2. Fetch certificates
      const { data: certData } = await supabase
        .from('certificates')
        .select(`
          *,
          courses (title)
        `)
        .eq('user_id', userId);
      
      // Map course title for cleaner consumption
      setCertificates(certData?.map(c => ({
        ...c,
        course_title: (c.courses as any)?.title
      })) || []);

      // 3. Fetch courses, modules, and lessons
      const { data: coursesData } = await supabase
        .from('courses')
        .select('*')
        .eq('status', 'active');
      setCourses(coursesData || []);

      if (coursesData) {
        const { data: modulesData } = await supabase
          .from('modules')
          .select('*')
          .in('course_id', coursesData.map(c => c.id));
        setModules(modulesData || []);

        if (modulesData) {
          const { data: lessonsData } = await supabase
            .from('lessons')
            .select('*')
            .in('module_id', modulesData.map(m => m.id));
          setLessons(lessonsData || []);
        }
      }
    } catch (error) {
      console.error("Error fetching progress details:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateCertificate = async (courseId: number) => {
    if (!userId) return;
    try {
      const certificate_id = `CERT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const { data, error } = await supabase
        .from('certificates')
        .insert({
          user_id: userId,
          course_id: courseId,
          certificate_id: certificate_id
        })
        .select(`
          *,
          courses (title)
        `)
        .single();
      
      if (data) {
        setCertificates([...certificates, {
          ...data,
          course_title: (data.courses as any)?.title
        }]);
      }
    } catch (e) {
      console.error("Error generating certificate", e);
    }
  };

  const handleDownloadCertificate = (cert: any) => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4"
    });

    // Background
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(0, 0, 297, 210, "F");

    // Border
    doc.setDrawColor(15, 23, 42); // slate-900
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 273, 186);

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(40);
    doc.setTextColor(15, 23, 42);
    doc.text("CERTIFICADO DE FINALIZACIÓN", 148.5, 50, { align: "center" });

    // Subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(16);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text("Este certificado se otorga a", 148.5, 70, { align: "center" });

    // Student Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(32);
    doc.setTextColor(15, 23, 42);
    doc.text(userProfile?.name || "Estudiante", 148.5, 90, { align: "center" });

    // Course text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(16);
    doc.setTextColor(100, 116, 139);
    doc.text("por haber completado exitosamente el curso", 148.5, 110, { align: "center" });

    // Course Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(79, 70, 229); // indigo-600 (primary)
    doc.text(cert.course_title, 148.5, 130, { align: "center" });

    // Date and ID
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    doc.text(`Fecha de Emisión: ${new Date(cert.issued_at).toLocaleDateString()}`, 148.5, 160, { align: "center" });
    doc.text(`ID de Certificado: ${cert.certificate_id}`, 148.5, 170, { align: "center" });

    // Signatures
    doc.setDrawColor(100, 116, 139);
    doc.line(50, 180, 120, 180);
    doc.text("Director Académico", 85, 188, { align: "center" });

    doc.line(177, 180, 247, 180);
    doc.text("Instructor Principal", 212, 188, { align: "center" });

    doc.save(`Certificado_${cert.course_title.replace(/\s+/g, '_')}.pdf`);
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle className="w-5 h-5 text-blue-500" />;
      case 'pdf': return <FileText className="w-5 h-5 text-red-500" />;
      case 'quiz': return <HelpCircle className="w-5 h-5 text-purple-500" />;
      default: return <Circle className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Mi Progreso</h2>
          <p className="text-sm text-slate-500 font-medium">Seguimiento detallado de tu aprendizaje y certificaciones.</p>
        </div>
      </div>

      {/* Certificates Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> Mis Certificados
          </h3>
          <button 
            onClick={() => handleGenerateCertificate(1)}
            className="px-4 py-2 bg-amber-100 text-amber-700 hover:bg-amber-200 text-sm font-bold rounded-lg transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Generar Certificado de Prueba
          </button>
        </div>
        
        {certificates.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center">
            <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Aún no tienes certificados. Completa un curso o genera uno de prueba.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map(cert => (
              <div key={cert.id} className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute -right-6 -top-6 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <Medal className="w-32 h-32 text-amber-500" />
                </div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <Medal className="w-8 h-8 text-amber-500" />
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/50 px-2 py-1 rounded">
                      ID: {cert.certificate_id}
                    </span>
                  </div>
                  <h4 className="font-black text-lg text-slate-900 dark:text-white mb-1">{cert.course_title}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                    Emitido: {new Date(cert.issued_at).toLocaleDateString()}
                  </p>
                  <Link 
                    to={`/student/certificates/${cert.certificate_id}`}
                    className="w-full py-2 bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 text-sm font-bold rounded-lg hover:bg-amber-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 border border-amber-200 dark:border-amber-800/50 shadow-sm"
                  >
                    <Award className="w-4 h-4" /> Ver Certificado
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Course Progress Details */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold">Detalle por Curso</h3>
        
        {courses.filter(c => c.status === 'active').map(course => {
          const courseModules = modules.filter(m => m.course_id === course.id);
          const courseLessons = lessons.filter(l => courseModules.some(m => m.id === l.module_id));
          
          const completedLessons = courseLessons.filter(l => 
            progress.some(p => p.lesson_id === l.id && p.status === 'completed')
          );
          
          const progressPercentage = courseLessons.length > 0 
            ? Math.round((completedLessons.length / courseLessons.length) * 100) 
            : 0;

          const isCourseCompleted = courseLessons.length > 0 && completedLessons.length === courseLessons.length;

          return (
            <div key={course.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white">{course.title}</h4>
                    <p className="text-sm text-slate-500">{course.category}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-2xl font-black text-primary">{progressPercentage}%</span>
                      <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Completado</p>
                    </div>
                    {isCourseCompleted && !certificates.find(c => c.course_id === course.id) && (
                      <button 
                        onClick={() => handleGenerateCertificate(course.id)}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2 shadow-md shadow-amber-500/20"
                      >
                        <Trophy className="w-4 h-4" /> Reclamar Certificado
                      </button>
                    )}
                  </div>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${progressPercentage === 100 ? 'bg-green-500' : 'bg-primary'}`} 
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {courseModules.map(module => {
                  const moduleLessons = lessons.filter(l => l.module_id === module.id);
                  
                  return (
                    <div key={module.id} className="p-6">
                      <h5 className="font-bold text-slate-800 dark:text-slate-200 mb-4">{module.title}</h5>
                      <div className="space-y-3">
                        {moduleLessons.map(lesson => {
                          const lessonProgress = progress.find(p => p.lesson_id === lesson.id);
                          const isCompleted = lessonProgress?.status === 'completed';
                          
                          return (
                            <div key={lesson.id} className={`flex items-center justify-between p-3 rounded-lg border ${isCompleted ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
                              <div className="flex items-center gap-3">
                                {isCompleted ? (
                                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                                ) : (
                                  getLessonIcon(lesson.type)
                                )}
                                <div>
                                  <p className={`text-sm font-medium ${isCompleted ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
                                    {lesson.title}
                                  </p>
                                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">{lesson.type}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                {lesson.type === 'quiz' && lessonProgress?.score !== null && lessonProgress?.score !== undefined && (
                                  <div className="text-right">
                                    <span className={`text-sm font-bold ${lessonProgress.score >= 80 ? 'text-green-600' : 'text-amber-600'}`}>
                                      {lessonProgress.score}%
                                    </span>
                                    <p className="text-[10px] text-slate-500">Calificación</p>
                                  </div>
                                )}
                                {isCompleted && lessonProgress?.updated_at && (
                                  <div className="hidden sm:flex items-center gap-1 text-xs text-slate-400">
                                    <Clock className="w-3 h-3" />
                                    {new Date(lessonProgress.updated_at).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

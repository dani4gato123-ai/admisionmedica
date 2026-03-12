import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useSearchParams } from "react-router-dom";
import { 
  PlayCircle, 
  CheckCircle2, 
  FileText, 
  MessageSquare, 
  ChevronLeft, 
  Menu,
  X,
  Download,
  Send,
  Lock,
  Check,
  Circle
} from "lucide-react";
import MuxPlayer from "@mux/mux-player-react";
import { supabase } from "../lib/supabase";

export function VirtualClassroom() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const lessonId = searchParams.get("lessonId");
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'resources' | 'qa' | 'quiz'>('overview');
  const [comment, setComment] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  
  const [course, setCourse] = useState<any>(null);
  const [modules, setModules] = useState<any[]>([]);
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<any[]>([]);
  const [courseComments, setCourseComments] = useState<any[]>([]);
  const [lessonResources, setLessonResources] = useState<any[]>([]);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId, lessonId, currentLesson?.id]);

  const fetchCourseData = async () => {
    setLoading(true);
    try {
      // Fetch course
      const { data: courseData } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
      setCourse(courseData);

      // Fetch modules, blocks and lessons
      const { data: modulesData } = await supabase
        .from('modules')
        .select(`
          *,
          blocks (
            *,
            lessons (*)
          )
        `)
        .eq('course_id', courseId)
        .order('id', { ascending: true });
      
      setModules(modulesData || []);

      // Set current lesson ID
      const targetLessonId = lessonId || (modulesData && modulesData[0]?.blocks?.[0]?.lessons?.[0]?.id);

      if (targetLessonId) {
        // Fetch current lesson
        const { data: lessonData } = await supabase
          .from('lessons')
          .select('*')
          .eq('id', targetLessonId)
          .single();
        setCurrentLesson(lessonData);

        // Fetch user context (Progress, Comments, Resources)
        const { data: { user } } = await supabase.auth.getUser();
        
        // 1. Progress
        if (user) {
          const { data: progressData } = await supabase
            .from('progress')
            .select('*')
            .eq('user_id', user.id);
          setProgress(progressData || []);
          
          const isDone = progressData?.some(p => p.lesson_id === targetLessonId && p.status === 'completed');
          setIsCompleted(!!isDone);
        }

        // 2. Comments (QA)
        const { data: commentsData } = await supabase
          .from('comments')
          .select('*, profiles(name, role)')
          .eq('lesson_id', targetLessonId)
          .order('created_at', { ascending: true });
        setCourseComments(commentsData || []);

        // 3. Resources
        const { data: resourcesData } = await supabase
          .from('lesson_resources')
          .select('*')
          .eq('lesson_id', targetLessonId);
        setLessonResources(resourcesData || []);
      }
    } catch (error) {
      console.error("Error fetching course data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim() || !currentLesson) return;
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('comments')
        .insert({
          lesson_id: currentLesson.id,
          user_id: user.id,
          content: comment,
          is_instructor: false
        });

      if (!error) {
        setComment("");
        fetchCourseData(); // Refresh comments
      }
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleCompleteLesson = async () => {
    if (!currentLesson) return;
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      const { error } = await supabase
        .from('progress')
        .upsert({
          user_id: user.id,
          lesson_id: currentLesson.id,
          status: 'completed'
        });

      if (!error) {
        setIsCompleted(true);
        // Refresh progress
        const { data: progressData } = await supabase
          .from('progress')
          .select('*')
          .eq('user_id', user.id);
        setProgress(progressData || []);
      }
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center">Cargando aula virtual...</div>;
  if (!course || !currentLesson) return <div className="h-screen flex items-center justify-center text-red-500 text-xl font-bold">Curso o lección no encontrada.</div>;

  const allLessons = modules.flatMap(m => m.blocks || []).flatMap(b => b.lessons || []);
  const courseProgress = allLessons.length > 0 
    ? Math.round((progress.filter(p => p.status === 'completed').length / allLessons.length) * 100)
    : 0;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <Link to="/student/courses" className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-full transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div className="hidden sm:block">
              <h1 className="font-bold text-slate-900 text-lg line-clamp-1">{course.title}</h1>
              <p className="text-xs text-slate-500 font-medium">Lección actual: {currentLesson.title}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 mr-4">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-900">{courseProgress}% Completado</p>
                <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${courseProgress}%` }}></div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2"
            >
              <Menu className="w-5 h-5" />
              <span className="hidden sm:inline text-sm font-bold">Temario</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
            
            {/* Video Player Area */}
            {currentLesson.type === 'video' ? (
              <div className="bg-black rounded-2xl overflow-hidden shadow-lg aspect-video relative flex items-center justify-center mb-8 group">
                {currentLesson.mux_playback_id ? (
                  <MuxPlayer
                    playbackId={currentLesson.mux_playback_id}
                    metadata={{
                      video_id: currentLesson.id,
                      video_title: currentLesson.title,
                    }}
                    className="w-full h-full"
                    primaryColor="#0070f3"
                    secondaryColor="#000000"
                  />
                ) : (
                  <video 
                    className="w-full h-full object-cover"
                    controls 
                    poster="https://images.unsplash.com/photo-1576091160550-2173ff9e5ee5?auto=format&fit=crop&q=80&w=1920"
                  >
                    <source src={currentLesson.content_url} type="video/mp4" />
                    Tu navegador no soporta la reproducción de videos.
                  </video>
                )}
              </div>
            ) : currentLesson.type === 'pdf' ? (
              <div className="bg-slate-100 rounded-2xl overflow-hidden shadow-lg aspect-[3/4] max-h-[600px] relative flex flex-col items-center justify-center mb-8 border-2 border-dashed border-slate-300">
                <FileText className="w-16 h-16 text-slate-400 mb-4" />
                <p className="text-slate-600 font-bold mb-4">Documento PDF</p>
                <a 
                  href={currentLesson.content_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-6 py-2 bg-primary text-white rounded-lg font-bold"
                >
                  Abrir PDF en nueva pestaña
                </a>
              </div>
            ) : null}

            {/* Lesson Header & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">{currentLesson.title}</h2>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                  <span className="flex items-center gap-1 font-bold uppercase text-xs px-2 py-0.5 bg-slate-100 rounded">
                    {currentLesson.type}
                  </span>
                </div>
              </div>
              <button 
                onClick={handleCompleteLesson}
                disabled={isCompleted}
                className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-sm ${
                  isCompleted 
                    ? 'bg-green-100 text-green-700 cursor-default' 
                    : 'bg-primary text-white hover:bg-primary/90 hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                {isCompleted ? (
                  <><CheckCircle2 className="w-5 h-5" /> Completada</>
                ) : (
                  <><Circle className="w-5 h-5" /> Marcar como completada</>
                )}
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200 mb-6">
              <div className="flex gap-6">
                <button 
                  onClick={() => setActiveTab('overview')}
                  className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'overview' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Descripción
                </button>
                <button 
                  onClick={() => setActiveTab('resources')}
                  className={`pb-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'resources' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Recursos <span className="bg-slate-100 text-slate-600 py-0.5 px-2 rounded-full text-xs">{lessonResources.length}</span>
                </button>
                <button 
                  onClick={() => setActiveTab('qa')}
                  className={`pb-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'qa' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                  Consultas (Q&A) <span className="bg-slate-100 text-slate-600 py-0.5 px-2 rounded-full text-xs">{courseComments.length}</span>
                </button>
                {currentLesson.type === 'quiz' && (
                  <button 
                    onClick={() => setActiveTab('quiz')}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'quiz' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                  >
                    Evaluación
                  </button>
                )}
              </div>
            </div>

            {/* Tab Content */}
            <div className="pb-20">
              {activeTab === 'overview' && (
                <div className="prose prose-slate max-w-none dark:prose-invert">
                  {currentLesson.type === 'text' ? (
                    <div 
                      className="text-slate-600 dark:text-slate-300 leading-relaxed ql-editor !p-0"
                      dangerouslySetInnerHTML={{ __html: currentLesson.content_text || "" }}
                    />
                  ) : (
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
                      {currentLesson.content_text || "Sin descripción disponible."}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'quiz' && currentLesson.type === 'quiz' && (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-2xl mx-auto shadow-sm">
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Evaluación de la Lección</h3>
                  <p className="text-slate-600 mb-6">
                    Pon a prueba tus conocimientos sobre esta lección. El examen cuenta con límite de tiempo y sistema anti-trampas.
                  </p>
                  <button 
                    onClick={() => navigate(`/student/course/${course.id}/lesson/${currentLesson.id}/quiz`)}
                    className="px-8 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors shadow-md hover:shadow-lg hover:-translate-y-0.5"
                  >
                    Comenzar Evaluación
                  </button>
                </div>
              )}

              {activeTab === 'resources' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lessonResources.length > 0 ? (
                    lessonResources.map((res: any) => (
                      <div key={res.id} className="bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between group hover:border-primary/30 transition-colors shadow-sm">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="truncate">
                            <p className="font-bold text-slate-900 text-sm truncate">{res.title}</p>
                            <p className="text-xs text-slate-500 text-uppercase">{res.type}</p>
                          </div>
                        </div>
                        <a 
                          href={res.file_url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors shrink-0"
                        >
                          <Download className="w-5 h-5" />
                        </a>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-10 text-center opacity-50">
                      <p className="font-bold">No hay recursos adicionales para esta lección.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'qa' && (
                <div className="space-y-6">
                  {/* Add comment */}
                  <div className="flex gap-4 items-start bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 shrink-0">
                      TÚ
                    </div>
                    <div className="flex-1 relative">
                      <textarea 
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Escribe tu duda aquí. El profesor u otros alumnos te responderán..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pr-12 text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none min-h-[80px]"
                      ></textarea>
                      <button 
                        disabled={!comment.trim()}
                        onClick={handleAddComment}
                        className="absolute bottom-3 right-3 p-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Comments list */}
                  <div className="space-y-4">
                    {courseComments.length > 0 ? (
                      courseComments.map((c: any) => (
                        <div key={c.id} className={`p-4 rounded-xl border ${c.is_instructor ? 'bg-blue-50/50 border-blue-100 shadow-sm' : 'bg-white border-slate-200'}`}>
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${c.is_instructor ? 'bg-primary text-white' : 'bg-slate-200 text-slate-600'}`}>
                              {c.profiles?.name?.charAt(0) || "U"}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900">{c.profiles?.name || "Usuario"}</span>
                                {c.is_instructor && <span className="bg-primary text-white text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Profesor</span>}
                              </div>
                              <span className="text-xs text-slate-500">{new Date(c.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-700 pl-11">{c.content}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 opacity-50">
                        <p className="font-bold">No hay preguntas aún. ¡Sé el primero en preguntar!</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Sidebar Curriculum */}
      {isSidebarOpen && (
        <aside className="w-80 bg-white border-l border-slate-200 flex flex-col shrink-0 h-full shadow-xl z-20 absolute right-0 sm:relative sm:shadow-none transition-all">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <h3 className="font-bold text-slate-900">Temario del Curso</h3>
            <button onClick={() => setIsSidebarOpen(false)} className="sm:hidden p-1 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {modules.map(module => (
              <div key={module.id}>
                <h4 className="font-black text-slate-900 mb-3 px-2 text-sm uppercase tracking-wider">{module.title}</h4>
                <div className="space-y-4">
                  {(module.blocks || []).map((block: any) => (
                    <div key={block.id} className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-400 px-3 uppercase mb-1">{block.title}</p>
                      {(block.lessons || []).map((lesson: any) => {
                        const isCurrent = lesson.id === currentLesson.id;
                        const isDone = progress.some(p => p.lesson_id === lesson.id && p.status === 'completed');
                        return (
                          <button 
                            key={lesson.id}
                            onClick={() => navigate(`/student/course/${course.id}/learn?lessonId=${lesson.id}`)}
                            className={`w-full text-left p-3 rounded-xl flex items-start gap-3 transition-colors ${
                              isCurrent 
                                ? 'bg-primary/10 border border-primary/20' 
                                : 'hover:bg-slate-50 border border-transparent'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              {isDone ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              ) : lesson.type === 'video' ? (
                                <PlayCircle className={`w-5 h-5 ${isCurrent ? 'text-primary' : 'text-slate-400'}`} />
                              ) : (
                                <FileText className={`w-5 h-5 ${isCurrent ? 'text-primary' : 'text-slate-400'}`} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium line-clamp-2 ${isCurrent ? 'text-primary font-bold' : 'text-slate-700'}`}>
                                {lesson.title}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase">{lesson.type}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  Timer, 
  Grid, 
  Bookmark, 
  ChevronLeft, 
  ChevronRight, 
  Lock, 
  Cloud,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { supabase } from "../lib/supabase";

export function ExamViewer() {
  const navigate = useNavigate();
  const { lessonId } = useParams(); // lesson id
  const [lesson, setLesson] = useState<any>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes
  const [warnings, setWarnings] = useState(0);
  
  const [userId, setUserId] = useState<string | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);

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
        setCurrentUserProfile(profile);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: lessonData, error: lessonError } = await supabase
          .from('lessons')
          .select('*')
          .eq('id', lessonId)
          .single();
        
        if (lessonError) throw lessonError;

        const { data: questionsData, error: qError } = await supabase
          .from('questions')
          .select('*')
          .eq('lesson_id', lessonId);
        
        if (qError) throw qError;

        const config = lessonData.config || { timeLimit: 30, randomize: true, passingScore: 70 };
        let finalQuestions = questionsData || [];
        
        if (config.randomize) {
          finalQuestions = [...finalQuestions].sort(() => Math.random() - 0.5);
        }

        setLesson({ ...lessonData, questions: finalQuestions, config });
        setTimeLeft(config.timeLimit * 60);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    // Anti-cheat: Tab visibility
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarnings(w => {
          const newWarnings = w + 1;
          alert(`¡Advertencia del sistema anti-trampas! Has salido de la pestaña del examen. Advertencia ${newWarnings} de 3.`);
          if (newWarnings >= 3) {
            handleFinish(); // Auto-finish on 3rd warning
          }
          return newWarnings;
        });
      }
    };

    // Anti-cheat: Prevent copy/paste/context menu
    const handleContextMenu = (e: Event) => e.preventDefault();
    const handleCopyPaste = (e: Event) => e.preventDefault();

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopyPaste);
      document.removeEventListener("paste", handleCopyPaste);
    };
  }, [lessonId]);

  if (!lesson) return <div className="p-8 text-center bg-slate-50 min-h-screen flex items-center justify-center font-bold text-slate-400">Cargando examen...</div>;

  const currentQuestion = lesson.questions[currentQuestionIdx];
  const totalQuestions = lesson.questions.length;

  const handleOptionSelect = (optIdx: number) => {
    setAnswers({ ...answers, [currentQuestionIdx]: optIdx });
  };

  const handleFinish = async () => {
    let correctCount = 0;
    lesson.questions.forEach((q: any, idx: number) => {
      if (answers[idx] === q.correct_option) {
        correctCount++;
      }
    });
    
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const passed = score >= (lesson.config?.passingScore || 70);

    if (!userId) {
      alert("Debes iniciar sesión para guardar tu progreso.");
      navigate("/login");
      return;
    }

    try {
      const { error } = await supabase
        .from('progress')
        .upsert({
          user_id: userId,
          lesson_id: lesson.id,
          status: passed ? "completed" : "failed",
          score: score
        });

      if (error) throw error;
      
      alert(passed ? `¡Felicidades! Aprobaste con ${score}%` : `No alcanzaste el puntaje mínimo. Obtuviste ${score}%. Sigue intentándolo.`);
      navigate(`/student/course/${lesson.course_id || ''}/learn?lessonId=${lesson.id}`);
    } catch (e) {
      console.error("Failed to save progress", e);
      navigate("/student/progress");
    }
  };

  return (
    <div 
      className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100 min-h-screen flex flex-col select-none"
      onCopy={(e) => e.preventDefault()}
      onPaste={(e) => e.preventDefault()}
    >
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 w-full bg-white dark:bg-slate-900 border-b border-primary/10 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="text-primary">
            <span className="material-symbols-outlined text-3xl">medical_services</span>
          </div>
          <div>
            <h2 className="text-slate-900 dark:text-white text-lg font-bold leading-tight tracking-tight">Admisión Médica</h2>
            <p className="text-primary text-xs font-semibold uppercase tracking-wider">EXANI II - SALUD</p>
          </div>
        </div>
        <div className="flex items-center gap-8">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs text-slate-500 font-medium">TIEMPO RESTANTE</span>
            <div className={`flex items-center gap-2 ${timeLeft < 300 ? 'text-red-600 animate-pulse' : 'text-slate-700 dark:text-slate-300'}`}>
              <Timer className="w-5 h-5" />
              <span className="text-xl font-bold tabular-nums">
                {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
          <button 
            onClick={handleFinish}
            className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-bold text-sm transition-colors shadow-md"
          >
            Finalizar Intento
          </button>
          <div className="h-10 w-10 rounded-full border-2 border-primary/20 bg-cover bg-center overflow-hidden">
            <img src={currentUserProfile?.avatar || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=100&h=100&fit=crop"} alt="Student" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 w-full">
        {/* Left Sidebar: Question Navigation */}
        <aside className="lg:col-span-3 space-y-6 order-2 lg:order-1">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-primary/10 shadow-sm">
            <div className="mb-4">
              <h3 className="text-slate-900 dark:text-white font-bold flex items-center gap-2">
                <Grid className="w-5 h-5 text-primary" />
                Mapa de Preguntas
              </h3>
              <p className="text-xs text-slate-500 mt-1">Navega rápidamente entre secciones</p>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {/* Mocking 15 questions for UI */}
              {lesson.questions.map((_: any, idx: number) => {
                const isCurrent = idx === currentQuestionIdx;
                const isAnswered = answers[idx] !== undefined;
                
                let btnClass = "aspect-square flex items-center justify-center rounded text-sm font-bold transition-all ";
                if (isCurrent) {
                  btnClass += "border-2 border-primary text-primary ring-2 ring-primary/20 scale-110";
                } else if (isAnswered) {
                  btnClass += "bg-primary text-white";
                } else {
                  btnClass += "bg-slate-100 dark:bg-slate-800 text-slate-400 font-medium hover:bg-slate-200 dark:hover:bg-slate-700";
                }

                return (
                  <button 
                    key={idx}
                    onClick={() => setCurrentQuestionIdx(idx)}
                    className={btnClass}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Progreso total</span>
                <span className="text-sm font-bold text-primary">{Math.round((Object.keys(answers).length / totalQuestions) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="bg-primary h-full transition-all" style={{ width: `${(Object.keys(answers).length / totalQuestions) * 100}%` }}></div>
              </div>
            </div>
          </div>

          {/* Legend Card */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-primary/10 shadow-sm">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Simbología</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs">
                <div className="w-3 h-3 bg-primary rounded"></div>
                <span>Completada</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <div className="w-3 h-3 border-2 border-primary rounded"></div>
                <span>Actual</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <div className="w-3 h-3 bg-amber-400 rounded"></div>
                <span>Para revisión</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area: Question Card */}
        <section className="lg:col-span-9 space-y-6 order-1 lg:order-2">
          {/* Warning Alert */}
          {timeLeft < 30 && (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-600 p-4 flex items-center gap-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div className="flex-1">
                <p className="text-red-800 dark:text-red-200 font-bold text-sm">¡Atención! Menos de 30 segundos restantes.</p>
                <p className="text-red-700/80 dark:text-red-300/80 text-xs">Asegúrate de guardar tus respuestas antes de que el tiempo expire.</p>
              </div>
              <div className="hidden sm:block text-red-600 font-mono text-lg font-black tracking-tighter">
                00:{timeLeft.toString().padStart(2, '0')}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-primary/10 shadow-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <div>
                <span className="text-primary font-bold text-sm uppercase tracking-widest">{lesson.title}</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">Pregunta {currentQuestionIdx + 1} de {totalQuestions}</h3>
              </div>
              <button className="flex items-center gap-2 text-slate-500 hover:text-amber-600 transition-colors font-medium text-sm border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg">
                <Bookmark className="w-4 h-4" />
                Marcar para revisar
              </button>
            </div>
            
            <div className="p-8">
              <div className="mb-8">
                <p className="text-lg leading-relaxed text-slate-800 dark:text-slate-200">
                  {currentQuestion.text}
                </p>
              </div>
              <div className="space-y-4">
                {currentQuestion.options.map((opt: string, idx: number) => {
                  const isSelected = answers[currentQuestionIdx] === idx;
                  return (
                    <label 
                      key={idx}
                      className={`group flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-primary bg-primary/5' 
                          : 'border-slate-100 dark:border-slate-800 hover:border-primary/50 bg-slate-50/30 dark:bg-slate-800/20'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="quiz_option" 
                        className="w-5 h-5 text-primary border-slate-300 focus:ring-primary"
                        checked={isSelected}
                        onChange={() => handleOptionSelect(idx)}
                      />
                      <div className="flex-1">
                        <span className="font-bold mr-2 text-primary">{String.fromCharCode(65 + idx)}.</span>
                        <span className={`${isSelected ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-700 dark:text-slate-300'}`}>
                          {opt}
                        </span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-primary" />}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <button 
                onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                disabled={currentQuestionIdx === 0}
                className="flex items-center gap-2 px-6 py-2 rounded-lg border border-slate-300 dark:border-slate-600 font-bold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
              >
                <ChevronLeft className="w-5 h-5" />
                Anterior
              </button>
              <div className="flex gap-4">
                <button 
                  onClick={() => setCurrentQuestionIdx(Math.min(totalQuestions - 1, currentQuestionIdx + 1))}
                  disabled={currentQuestionIdx === totalQuestions - 1}
                  className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary text-white font-bold shadow-md hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  Siguiente
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Context Info */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Lock className="w-4 h-4" /> Sesión Segura
              </span>
              <span className="flex items-center gap-1">
                <Cloud className="w-4 h-4" /> Respuestas guardadas automáticamente
              </span>
            </div>
            <div className="text-right italic">
              Referencia: Netter - Atlas de Anatomía Humana, 7ma Edición.
            </div>
          </div>
        </section>
      </main>

      {/* Visual Tic-Tac Stressor Bar */}
      <div className="fixed bottom-0 left-0 w-full h-1 bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div 
          className="h-full bg-red-600 transition-all duration-1000 ease-linear" 
          style={{ width: `${(timeLeft / 30) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}

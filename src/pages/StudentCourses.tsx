import React, { useState, useEffect } from "react";
import { BookOpen, PlayCircle, CheckCircle2, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";


export function StudentCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: enrollments, error } = await supabase
            .from('enrollments')
            .select('*, courses(*)')
            .eq('user_id', user.id);
          
          if (error) throw error;
          setCourses(enrollments?.map(e => e.courses) || []);
        }
      } catch (error) {
        console.error("Error fetching enrolled courses:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEnrolledCourses();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-primary" />
          Mis Cursos
        </h2>
        <p className="text-sm text-slate-500 font-medium">Explora el contenido disponible para tu preparación.</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Cargando cursos...</div>
      ) : courses.length === 0 ? (
        <div className="text-center py-12 text-slate-500">No hay cursos disponibles en este momento.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <div key={course.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-xl transition-all flex flex-col">
              <div className="h-48 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                {course.image_url ? (
                  <img src={course.image_url} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <BookOpen className="w-12 h-12 opacity-20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex flex-col justify-end p-6">
                  <h3 className="font-bold text-xl text-white line-clamp-2">{course.title}</h3>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-6 flex-1">
                  {course.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                    <Clock className="w-4 h-4" />
                    <span>A tu propio ritmo</span>
                  </div>
                  <Link 
                    to={`/student/course/${course.id}/learn`} 
                    className="px-4 py-2 bg-primary/10 text-primary font-bold rounded-lg hover:bg-primary hover:text-white transition-colors flex items-center gap-2"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Continuar
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

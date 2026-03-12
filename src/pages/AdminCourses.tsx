import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Plus, Search, MoreVertical, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { useDiagnostics } from "../context/DiagnosticContext";

import { supabase } from "../lib/supabase";

export function AdminCourses() {
  const navigate = useNavigate();
  const { addError } = useDiagnostics();
  const [courses, setCourses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState<any>(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    course.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async () => {
    if (showDeleteModal) {
      try {
        const { error } = await supabase
          .from('courses')
          .delete()
          .eq('id', showDeleteModal.id);
        
        if (error) throw error;
        
        setCourses(courses.filter(c => c.id !== showDeleteModal.id));
        setShowDeleteModal(null);
      } catch (err) {
        console.error("Error deleting course:", err);
      }
    }
  };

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
        code: "ERR_COURSE_INSERT",
        message: err.message || "No se pudo insertar el curso en la base de datos.",
        solution: "Verificar conexión y permisos RLS de administrador."
      });
      alert("Error al crear el curso. Revisa el icono de alerta en la esquina inferior izquierda.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            Catálogo de Cursos
          </h2>
          <p className="text-sm text-slate-500 font-medium">Administra los cursos, módulos y lecciones de la plataforma.</p>
        </div>
        <button 
          onClick={handleNewCourse}
          className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Nuevo Curso
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Buscar cursos..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>
          <div className="text-sm font-medium text-slate-500">
            {filteredCourses.length} cursos
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {isLoading ? (
            <div className="col-span-full text-center py-12 text-slate-500">Cargando cursos...</div>
          ) : filteredCourses.length === 0 ? (
            <div className="col-span-full text-center py-12 text-slate-500">No se encontraron cursos.</div>
          ) : (
            filteredCourses.map(course => (
              <div key={course.id} className="group bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden hover:shadow-lg transition-all flex flex-col">
                <div className="h-40 bg-slate-100 dark:bg-slate-900 relative overflow-hidden">
                  {course.image_url ? (
                    <img src={course.image_url} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <BookOpen className="w-12 h-12 opacity-20" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-md ${
                      course.status === 'published' 
                        ? 'bg-green-500/90 text-white' 
                        : 'bg-amber-500/90 text-white'
                    }`}>
                      {course.status === 'published' ? 'PUBLICADO' : 'BORRADOR'}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2 line-clamp-1">{course.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 flex-1">
                    {course.description}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                      ID: {course.id}
                    </span>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => navigate(`/admin/courses/${course.id}`)}
                        className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded transition-colors"
                        title="Administrar Curso"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setShowDeleteModal(course)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">¿Eliminar Curso?</h3>
            <p className="text-slate-500 mb-6">
              Estás a punto de eliminar el curso <strong>{showDeleteModal.title}</strong>. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={() => setShowDeleteModal(null)}
                className="px-6 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleDelete}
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

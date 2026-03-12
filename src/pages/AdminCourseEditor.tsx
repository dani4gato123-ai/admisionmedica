import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  ChevronLeft, Settings, Users, BookOpen, MoreVertical, 
  Plus, GripVertical, Eye, EyeOff, Copy, MoveRight, Trash2, 
  UploadCloud, FileText, Video, CheckSquare, Edit3, Save,
  Search, CheckCircle2, AlertCircle, X, Download, Upload, Shield,
  Sparkles, Clock, Layout, PlayCircle, Image as ImageIcon,
  Loader2, Trash
} from "lucide-react";

// --- Components ---
import { supabase } from "../lib/supabase";

export function AdminCourseEditor() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [accessTab, setAccessTab] = useState<'enrolled'|'new'>('enrolled');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState<{type: 'subject'|'block'|'lesson', s: string, b?: string, l?: string} | null>(null);
  
  // New States for Enhanced Editor
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [lessonQuestions, setLessonQuestions] = useState<any[]>([]);
  const [lessonConfig, setLessonConfig] = useState<any>({
    timeLimit: 30,
    randomize: true,
    passingScore: 70
  });
  const [editorContent, setEditorContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [isImprovingIA, setIsImprovingIA] = useState(false);

  // Access Manager States
  const [enrolledStudents, setEnrolledStudents] = useState<any[]>([]);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);
  const [searchEnrolled, setSearchEnrolled] = useState("");
  const [searchNew, setSearchNew] = useState("");
  const [selectedForEnroll, setSelectedForEnroll] = useState<string[]>([]);

  React.useEffect(() => {
    fetchCourseData();
    fetchEnrollmentData();
  }, [courseId]);

  const fetchEnrollmentData = async () => {
    try {
      // 1. Fetch Enrolled Students with Progress
      const { data: enrollments, error: enrollError } = await supabase
        .from('enrollments')
        .select('*, profiles(*)')
        .eq('course_id', courseId);
      
      if (enrollError) throw enrollError;

      // Fetch progress for these users
      const { data: progressData } = await supabase
        .from('progress')
        .select('*');

      const mappedEnrolled = enrollments.map(e => {
        const userProgress = progressData?.filter(p => p.user_id === e.user_id) || [];
        const avgScore = userProgress.length > 0 ? userProgress.reduce((acc, curr) => acc + (curr.score || 0), 0) / userProgress.length : 0;
        
        return {
          id: e.user_id,
          name: e.profiles.name,
          email: e.profiles.email,
          lastLogin: "Reciente",
          progress: Math.round((userProgress.length / 10) * 100), // Approximation
          average: (avgScore / 10).toFixed(1)
        };
      });
      setEnrolledStudents(mappedEnrolled);

      // 2. Fetch all profiles for search
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student');
      
      if (profilesError) throw profilesError;
      setAllProfiles(profiles || []);

    } catch (err) {
      console.error("Error fetching enrollment data:", err);
    }
  };

  const fetchCourseData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      // 1. Fetch Course
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
      
      if (courseError) throw courseError;

      // 2. Fetch Modules (Subjects)
      const { data: modulesData, error: modulesError } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .order('id', { ascending: true });
      
      if (modulesError) throw modulesError;

      // 3. Fetch Blocks for all modules
      const moduleIds = modulesData.map(m => m.id);
      let blocksData: any[] = [];
      if (moduleIds.length > 0) {
        const { data, error } = await supabase
          .from('blocks')
          .select('*')
          .in('module_id', moduleIds)
          .order('order', { ascending: true });
        if (error) throw error;
        blocksData = data || [];
      }

      // 4. Fetch Lessons for all blocks
      const blockIds = blocksData.map(b => b.id);
      let lessonsData: any[] = [];
      if (blockIds.length > 0) {
        const { data, error } = await supabase
          .from('lessons')
          .select('*')
          .in('block_id', blockIds)
          .order('id', { ascending: true });
        if (error) throw error;
        lessonsData = data || [];
      }

      // Assemble the course object structure expected by the UI
      const assembledCourse = {
        ...courseData,
        imageUrl: courseData.image_url || "https://images.unsplash.com/photo-1559757175-5700dde675bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        subjects: modulesData.map(m => ({
          ...m,
          isVisible: m.status === 'visible',
          blocks: blocksData
            .filter(b => b.module_id === m.id)
            .map(b => ({
              ...b,
              isVisible: b.status === 'visible',
              lessons: lessonsData
                .filter(l => l.block_id === b.id)
                .map(l => ({
                  ...l,
                  isVisible: true,
                  isPublished: l.status !== 'draft',
                  contentType: l.type,
                  hasEvaluation: l.type === 'quiz'
                }))
            }))
        }))
      };

      setCourse(assembledCourse);
    } catch (error) {
      console.error("Error loading course data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadQuestionsTemplate = () => {
    const csvContent = "pregunta,opcion_a,opcion_b,opcion_c,opcion_d,respuesta_correcta,explicacion\n¿Cuál es el hueso más largo del cuerpo humano?,Fémur,Tibia,Húmero,Radio,A,El fémur se encuentra en el muslo y es el hueso más largo y fuerte del cuerpo.\n¿Cuántos huesos tiene el cuerpo humano adulto?,206,208,210,212,A,El esqueleto de un adulto está formado por 206 huesos.";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "plantilla_preguntas.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAIImprove = async () => {
    setIsImprovingIA(true);
    // Simulation of AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const descInput = document.getElementById('courseDescriptionInput') as HTMLTextAreaElement;
    if (descInput) {
      const original = descInput.value;
      const improved = `[Optimizado por IA Nano Banana] ${original}\n\nEste curso ha sido reestructurado para maximizar la retención cognitiva y el éxito en el examen de admisión, utilizando pedagogía médica de vanguardia.`;
      descInput.value = improved;
      triggerSave("IA: Descripción optimizada");
    }
    setIsImprovingIA(false);
  };

  const triggerSave = (msg = "Cambios guardados") => {
    setIsSaving(true);
    setSaveMessage(msg);
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage("");
    }, 2000);
  };

  // --- Handlers ---
  const handleToggleVisibility = async (type: 'subject'|'block'|'lesson', subjectId: string, blockId?: string, lessonId?: string) => {
    try {
      let table = '';
      let id = '';
      let currentStatus = '';

      if (type === 'subject') {
        table = 'modules';
        id = subjectId;
        currentStatus = course.subjects.find(s => s.id === subjectId)?.status;
      } else if (type === 'block' && blockId) {
        table = 'blocks';
        id = blockId;
        currentStatus = course.subjects.find(s => s.id === subjectId)?.blocks.find(b => b.id === blockId)?.status;
      } else if (type === 'lesson' && lessonId) {
        table = 'lessons';
        id = lessonId;
        // Lesson visibility is currently simulated, we'll use 'published'/'draft' for now or add a status if needed
        // For lessons we already have handleTogglePublish. But let's assume visibility is another thing.
        // If the table doesn't have visibility, we skip it for now or add it.
        // Actually, let's just stick to status for now.
      }

      if (table && id) {
        const newStatus = currentStatus === 'visible' ? 'hidden' : 'visible';
        const { error } = await supabase
          .from(table)
          .update({ status: newStatus })
          .eq('id', id);
        
        if (error) throw error;
        
        fetchCourseData();
        triggerSave();
      }
      setOpenDropdown(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePublish = async (subjectId: string, blockId: string, lessonId: string) => {
    try {
      const lesson = course.subjects.find((s: any) => s.id === subjectId)?.blocks.find((b: any) => b.id === blockId)?.lessons.find((l: any) => l.id === lessonId);
      if (lesson) {
        const newStatus = !lesson.isPublished;
        const { error } = await supabase
          .from('lessons')
          .update({ status: newStatus ? 'published' : 'draft' }) // Assuming status field exists, or content_url
          .eq('id', lessonId);
        
        if (error) throw error;

        const newCourse = { ...course };
        const targetLesson = newCourse.subjects.find((s: any) => s.id === subjectId)?.blocks.find((b: any) => b.id === blockId)?.lessons.find((l: any) => l.id === lessonId);
        if (targetLesson) targetLesson.isPublished = newStatus;
        setCourse(newCourse);
        triggerSave(newStatus ? "Lección publicada" : "Lección despublicada");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (type: 'subject'|'block'|'lesson', subjectId: string, blockId?: string, lessonId?: string) => {
    try {
      let table = '';
      let id = '';

      if (type === 'subject') {
        table = 'modules';
        id = subjectId;
      } else if (type === 'block' && blockId) {
        table = 'blocks';
        id = blockId;
      } else if (type === 'lesson' && lessonId) {
        table = 'lessons';
        id = lessonId;
      }

      if (table && id) {
        const { error } = await supabase
          .from(table)
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        
        fetchCourseData();
        triggerSave("Elemento eliminado");
      }
      setOpenDropdown(null);
      setShowDeleteModal(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLesson = async (subjectId: string, blockId: string) => {
    // Optimistic Update
    const tempId = `temp-${Date.now()}`;
    const newCourse = { ...course };
    const targetBlock = newCourse.subjects.find((s: any) => s.id === subjectId)?.blocks.find((b: any) => b.id === blockId);
    
    if (targetBlock) {
      const tempLesson = {
        id: tempId,
        block_id: blockId,
        title: "Nueva Lección (Guardando...)",
        type: "video",
        isPublished: true,
        isVisible: true,
        contentType: "video",
        hasEvaluation: false
      };
      targetBlock.lessons.push(tempLesson);
      setCourse(newCourse);
    }

    try {
      const { data: newLesson, error } = await supabase
        .from('lessons')
        .insert({
          block_id: blockId,
          title: "Nueva Lección",
          type: "video",
          content_url: "",
          config: { timeLimit: 30, randomize: true, passingScore: 70 }
        })
        .select()
        .single();
      
      if (error) throw error;

      fetchCourseData(true); // Silent refresh
      triggerSave("Lección creada");
      setSelectedItem({ ...newLesson, contentType: newLesson.type, isPublished: true, isVisible: true });
      setEditorContent("");
      setLessonQuestions([]);
      setLessonConfig(newLesson.config || { timeLimit: 30, randomize: true, passingScore: 70 });
      setActiveModal('lessonEditor');
    } catch (err) {
      console.error(err);
      fetchCourseData(true); // Rollback on error
    }
  };

  const fetchLessonDetails = async (lesson: any) => {
    setSelectedItem(lesson);
    setEditorContent(lesson.content_text || "");
    setLessonConfig(lesson.config || { timeLimit: 30, randomize: true, passingScore: 70 });
    
    try {
      const { data: questions, error } = await supabase
        .from('questions')
        .select('*')
        .eq('lesson_id', lesson.id);
      
      if (error) throw error;
      setLessonQuestions(questions || []);
    } catch (err) {
      console.error("Error fetching questions:", err);
    }
    
    setActiveModal('lessonEditor');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedItem) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `lessons/${selectedItem.id}/${fileName}`;

      // Progress simulation (since supabase-js doesn't provide upload progress natively out of the box without TUS)
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev === null) return 0;
          if (prev >= 90) return prev;
          return prev + 10;
        });
      }, 500);

      const { data, error } = await supabase.storage
        .from('course-content')
        .upload(filePath, file);

      clearInterval(interval);
      setUploadProgress(100);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('course-content')
        .getPublicUrl(filePath);

      setSelectedItem({ ...selectedItem, content_url: publicUrl });
      triggerSave("Archivo subido con éxito");
    } catch (err) {
      console.error("Upload error:", err);
      alert("Error al subir archivo");
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(null);
      }, 1000);
    }
  };

  const saveLessonDetailed = async () => {
    if (!selectedItem) return;
    setIsSaving(true);

    try {
      // 1. Update Lesson
      const { error: lessonError } = await supabase
        .from('lessons')
        .update({
          title: selectedItem.title,
          content_text: editorContent,
          content_url: selectedItem.content_url,
          mux_playback_id: selectedItem.mux_playback_id,
          type: selectedItem.contentType,
          config: lessonConfig
        })
        .eq('id', selectedItem.id);

      if (lessonError) throw lessonError;

      // 2. Questions are handled separately (added/deleted in real-time or here)
      // Since we already might have many questions, let's just make sure they are synced
      // If we wanted to batch save, we'd do it here. But for now, simple is better.

      triggerSave("Lección guardada correctamente");
      fetchCourseData();
      setActiveModal(null);
    } catch (err) {
      console.error("Error saving lesson:", err);
      alert("Error al guardar la lección");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddQuestion = async () => {
    try {
      const { data, error } = await supabase
        .from('questions')
        .insert({
          lesson_id: selectedItem.id,
          text: "Nueva pregunta",
          options: ["Opción A", "Opción B", "Opción C", "Opción D"],
          correct_option: 0,
          explanation: ""
        })
        .select()
        .single();
      
      if (error) throw error;
      setLessonQuestions([...lessonQuestions, data]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateQuestion = async (id: string, updates: any) => {
    try {
      const { error } = await supabase
        .from('questions')
        .update(updates)
        .eq('id', id);
      
      if (error) throw error;
      setLessonQuestions(lessonQuestions.map(q => q.id === id ? { ...q, ...updates } : q));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    try {
      const { error } = await supabase
        .from('questions')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      setLessonQuestions(lessonQuestions.filter(q => q.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleImportQuestions = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedItem) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').slice(1); // Skip header
      const newQuestions = rows.map(row => {
        const [text, optA, optB, optC, optD, correct, explanation] = row.split(',').map(s => s?.trim());
        if (!text) return null;
        
        const correctIdx = ['A', 'B', 'C', 'D'].indexOf(correct?.toUpperCase() || 'A');
        return {
          lesson_id: selectedItem.id,
          text,
          options: [optA || '', optB || '', optC || '', optD || ''],
          correct_option: correctIdx === -1 ? 0 : correctIdx,
          explanation: explanation || ""
        };
      }).filter(q => q !== null);

      if (newQuestions.length > 0) {
        setIsSaving(true);
        try {
          const { data, error } = await supabase
            .from('questions')
            .insert(newQuestions)
            .select();
          
          if (error) throw error;
          setLessonQuestions([...lessonQuestions, ...(data || [])]);
          triggerSave(`${newQuestions.length} preguntas importadas`);
        } catch (err) {
          console.error(err);
          alert("Error al importar preguntas. Verifica el formato CSV.");
        } finally {
          setIsSaving(false);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // Clear input
  };

  const handleAddSubject = async () => {
    // Optimistic Update
    const tempId = `temp-${Date.now()}`;
    setCourse({
      ...course,
      subjects: [...course.subjects, { id: tempId, title: "Nueva Materia (Guardando...)", blocks: [], isVisible: true, status: 'visible' }]
    });

    try {
      const { error } = await supabase
        .from('modules')
        .insert({
          course_id: courseId,
          title: "Nueva Materia"
        });
      
      if (error) throw error;
      fetchCourseData(true); // Silent refresh
      triggerSave("Materia creada");
    } catch (err) {
      console.error(err);
      fetchCourseData(true); // Rollback
    }
  };

  const handleAddBlock = async (subjectId: string) => {
    // Optimistic Update
    const tempId = `temp-${Date.now()}`;
    const newCourse = { ...course };
    const targetSubject = newCourse.subjects.find((s: any) => s.id === subjectId);
    if (targetSubject) {
      targetSubject.blocks.push({ id: tempId, title: "Nuevo Bloque (Guardando...)", lessons: [], isVisible: true, status: 'visible' });
      setCourse(newCourse);
    }

    try {
      const { error } = await supabase
        .from('blocks')
        .insert({
          module_id: subjectId,
          title: "Nuevo Bloque"
        });
      
      if (error) throw error;
      fetchCourseData(true); // Silent refresh
      triggerSave("Bloque creado");
    } catch (err) {
      console.error(err);
      fetchCourseData(true); // Rollback
    }
  };

  const handleRename = async (type: 'subject'|'block'|'lesson', id: string, currentTitle: string) => {
    const newTitle = prompt("Nuevo nombre:", currentTitle);
    if (!newTitle || newTitle === currentTitle) return;

    try {
      let table = '';
      if (type === 'subject') table = 'modules';
      else if (type === 'block') table = 'blocks';
      else if (type === 'lesson') table = 'lessons';

      if (table) {
        const { error } = await supabase
          .from(table)
          .update({ title: newTitle })
          .eq('id', id);
        
        if (error) throw error;
        fetchCourseData();
        triggerSave("Nombre actualizado");
      }
    } catch (err) {
      console.error(err);
      alert("Error al renombrar");
    }
  };

  const handleDuplicate = async (type: 'subject'|'block'|'lesson', id: string) => {
    setIsSaving(true);
    try {
      if (type === 'subject') {
        const sourceSub = course.subjects.find(s => s.id === id);
        const { data: newSub, error } = await supabase
          .from('modules')
          .insert({
            course_id: courseId,
            title: `${sourceSub.title} (Copia)`
          })
          .select().single();
        if (error) throw error;
        // Deep copy blocks and lessons if needed, but for now simple title copy
      } else if (type === 'block') {
        const sourceBlock = course.subjects.flatMap(s => s.blocks).find(b => b.id === id);
        const { error } = await supabase
          .from('blocks')
          .insert({
            module_id: sourceBlock.module_id,
            title: `${sourceBlock.title} (Copia)`
          });
        if (error) throw error;
      } else if (type === 'lesson') {
        const sourceLesson = course.subjects.flatMap(s => s.blocks).flatMap(b => b.lessons).find(l => l.id === id);
        const { error } = await supabase
          .from('lessons')
          .insert({
            block_id: sourceLesson.block_id,
            title: `${sourceLesson.title} (Copia)`,
            type: sourceLesson.type,
            content_text: sourceLesson.content_text,
            content_url: sourceLesson.content_url,
            config: sourceLesson.config
          });
        if (error) throw error;
      }
      
      fetchCourseData(true);
      triggerSave("Elemento duplicado con éxito");
    } catch (err) {
      console.error(err);
      alert("Error al duplicar");
    } finally {
      setIsSaving(false);
      setOpenDropdown(null);
    }
  };

  const handleGenericAction = (action: string) => {
    if (action === "Renombrar") return; 
    setSaveMessage(action);
    setTimeout(() => setSaveMessage(""), 2000);
    setOpenDropdown(null);
  };

  // --- Render Helpers ---
  const renderDropdown = (type: 'subject'|'block'|'lesson', item: any, ids: {s: string, b?: string, l?: string}) => {
    const isOpen = openDropdown === item.id;
    return (
      <div className="relative">
        <button 
          onClick={() => setOpenDropdown(isOpen ? null : item.id)}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
        {isOpen && (
          <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-20">
            <button onClick={() => handleToggleVisibility(type, ids.s, ids.b, ids.l)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
              {item.isVisible ? <><EyeOff className="w-4 h-4"/> Ocultar</> : <><Eye className="w-4 h-4"/> Mostrar</>}
            </button>
            <button onClick={() => { handleRename(type, item.id, item.title); setOpenDropdown(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
              <Edit3 className="w-4 h-4"/> Renombrar
            </button>
            {type === 'subject' && (
              <button onClick={() => { setActiveModal('accessManager'); setOpenDropdown(null); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                <Shield className="w-4 h-4"/> Administrar Accesos
              </button>
            )}
            <button onClick={() => handleDuplicate(type, item.id)} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
              <Copy className="w-4 h-4"/> Duplicar
            </button>
            <button onClick={() => handleGenericAction("Mover a...")} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
              <MoveRight className="w-4 h-4"/> Mover a...
            </button>
            <div className="h-px bg-slate-200 dark:bg-slate-700 my-1"></div>
            <button onClick={() => { setShowDeleteModal({type, s: ids.s, b: ids.b, l: ids.l}); setOpenDropdown(null); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2">
              <Trash2 className="w-4 h-4"/> Eliminar
            </button>
          </div>
        )}
      </div>
    );
  };

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="font-bold text-slate-500">Cargando curso...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-32">
      {/* Top Navigation & Status */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/admin/courses')} className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-medium text-sm">
          <ChevronLeft className="w-4 h-4" /> Volver a Cursos
        </button>
        <div className="flex items-center gap-4">
          {isSaving && <span className="text-sm font-bold text-slate-400 flex items-center gap-2"><Clock className="w-4 h-4 animate-spin"/> Guardando...</span>}
          {saveMessage && !isSaving && <span className="text-sm font-bold text-green-600 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> {saveMessage}</span>}
          <button onClick={() => setActiveModal('courseManager')} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2 text-sm">
            <Layout className="w-4 h-4" /> Gestor de Cursos
          </button>
        </div>
      </div>

      {/* Course Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center">
        <div className="w-32 h-32 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200">
          <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">{course.title}</h1>
          <p className="text-slate-500 mb-4 max-w-2xl">{course.description}</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setActiveModal('courseDetails')} className="px-4 py-2 bg-primary/10 text-primary font-bold rounded-lg hover:bg-primary/20 transition-colors flex items-center gap-2 text-sm">
              <Settings className="w-4 h-4" /> Editar Detalles
            </button>
            <button onClick={() => setActiveModal('accessManager')} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2 text-sm">
              <Users className="w-4 h-4" /> Administrar Accesos
            </button>
          </div>
        </div>
      </div>

      {/* Course Content Builder */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" /> Contenido del Curso
          </h2>
          <button onClick={handleAddSubject} className="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Añadir Materia
          </button>
        </div>

        {course.subjects.map((subject) => (
          <div key={subject.id} className={`bg-white dark:bg-slate-900 rounded-xl border ${subject.isVisible ? 'border-slate-200 dark:border-slate-800' : 'border-dashed border-slate-300 opacity-75'} shadow-sm transition-all`}>
            {/* Subject Header */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <GripVertical className="w-5 h-5 text-slate-300 cursor-grab" />
                <h3 className="font-bold text-lg flex items-center gap-2">
                  {subject.title}
                  {!subject.isVisible && <EyeOff className="w-4 h-4 text-slate-400" />}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleAddBlock(subject.id)} className="px-3 py-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Bloque
                </button>
                {renderDropdown('subject', subject, {s: subject.id})}
              </div>
            </div>

            {/* Blocks */}
            <div className="p-4 space-y-4">
              {subject.blocks.map((block) => (
                <div key={block.id} className={`border ${block.isVisible ? 'border-slate-200 dark:border-slate-700' : 'border-dashed border-slate-300 opacity-75'} rounded-lg`}>
                  {/* Block Header */}
                  <div className="p-3 bg-slate-50/50 dark:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-4 h-4 text-slate-300 cursor-grab" />
                      <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        {block.title}
                        {!block.isVisible && <EyeOff className="w-3 h-3 text-slate-400" />}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleAddLesson(subject.id, block.id)} className="px-2 py-1 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded transition-colors flex items-center gap-1">
                        <Plus className="w-3 h-3" /> Lección
                      </button>
                      {renderDropdown('block', block, {s: subject.id, b: block.id})}
                    </div>
                  </div>

                  {/* Lessons */}
                  <div className="p-2 space-y-2 bg-white dark:bg-slate-900">
                    {block.lessons.map((lesson) => (
                      <div key={lesson.id} className={`flex items-center justify-between p-3 rounded-lg border ${lesson.isVisible ? 'border-slate-100 dark:border-slate-800' : 'border-dashed border-slate-200'} hover:border-primary/30 transition-colors group`}>
                        <div className="flex items-center gap-3">
                          <GripVertical className="w-4 h-4 text-slate-200 cursor-grab" />
                          <div className="w-8 h-8 rounded bg-primary/10 text-primary flex items-center justify-center">
                            {lesson.contentType === 'video' ? <Video className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                              {lesson.title}
                              {!lesson.isVisible && <EyeOff className="w-3 h-3 text-slate-400" />}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">{lesson.contentType}</span>
                              {lesson.hasEvaluation && <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 rounded flex items-center gap-1"><CheckSquare className="w-3 h-3"/> Eval</span>}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleTogglePublish(subject.id, block.id, lesson.id)}
                            className={`px-3 py-1 text-xs font-bold rounded-full transition-colors ${lesson.isPublished ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                          >
                            {lesson.isPublished ? 'Publicado' : 'Borrador'}
                          </button>
                          <button onClick={() => fetchLessonDetails(lesson)} className="px-3 py-1 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 rounded transition-colors">
                            Editar
                          </button>
                          {renderDropdown('lesson', lesson, {s: subject.id, b: block.id, l: lesson.id})}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* --- MODALS --- */}

      {/* Course Details Modal */}
      {activeModal === 'courseDetails' && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2"><Settings className="w-5 h-5 text-primary"/> Detalles del Curso</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1">Nombre del Curso</label>
                <input 
                  type="text" 
                  id="courseTitleInput"
                  defaultValue={course.title} 
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary/50 outline-none dark:bg-slate-800" 
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 flex items-center justify-between">
                  Descripción
                  <span 
                    onClick={handleAIImprove}
                    className={`text-xs flex items-center gap-1 cursor-pointer transition-colors ${isImprovingIA ? 'text-amber-500 animate-pulse' : 'text-primary hover:text-primary/70'}`}
                  >
                    {isImprovingIA ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3"/>}
                    {isImprovingIA ? 'Procesando con IA...' : 'Mejorar con IA'}
                  </span>
                </label>
                <div className="border border-slate-300 dark:border-slate-700 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700 p-2 flex gap-2">
                    <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded font-bold">B</button>
                    <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded italic">I</button>
                    <button className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded underline">U</button>
                  </div>
                  <textarea 
                    id="courseDescriptionInput"
                    rows={4} 
                    defaultValue={course.description} 
                    className="w-full px-4 py-2 outline-none resize-none dark:bg-slate-900"
                  ></textarea>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Imagen de Portada</label>
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                  <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-primary">Haz clic para subir</p>
                  <p className="text-xs text-slate-500">PNG, JPG hasta 5MB</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
              <button onClick={() => setActiveModal(null)} className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">Cancelar</button>
              <button 
                onClick={async () => {
                  const titleInput = document.getElementById('courseTitleInput') as HTMLInputElement;
                  const descInput = document.getElementById('courseDescriptionInput') as HTMLTextAreaElement;
                  try {
                    const { error } = await supabase
                      .from('courses')
                      .update({ 
                        title: titleInput.value, 
                        description: descInput.value 
                      })
                      .eq('id', courseId);
                    
                    if (error) throw error;
                    
                    setCourse({ ...course, title: titleInput.value, description: descInput.value });
                    triggerSave("Detalles actualizados");
                    setActiveModal(null);
                  } catch (err) {
                    console.error(err);
                  }
                }} 
                className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Access Manager Modal */}
      {activeModal === 'accessManager' && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2"><Users className="w-5 h-5 text-primary"/> Gestión de Accesos</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-2 bg-slate-50 border-b border-slate-200 flex">
              <button 
                onClick={() => setAccessTab('enrolled')}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${accessTab === 'enrolled' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
              >
                Alumnos Inscritos ({enrolledStudents.length})
              </button>
              <button 
                onClick={() => setAccessTab('new')}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${accessTab === 'new' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
              >
                Inscribir Alumnos
              </button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Buscar alumno..." 
                  value={accessTab === 'enrolled' ? searchEnrolled : searchNew}
                  onChange={(e) => accessTab === 'enrolled' ? setSearchEnrolled(e.target.value) : setSearchNew(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" 
                />
              </div>
              
              {accessTab === 'enrolled' ? (
                <div className="space-y-3">
                  {enrolledStudents
                    .filter(s => s.name.toLowerCase().includes(searchEnrolled.toLowerCase()) || s.email.toLowerCase().includes(searchEnrolled.toLowerCase()))
                    .map(student => (
                    <div key={student.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
                      <div>
                        <h4 className="font-bold">{student.name}</h4>
                        <p className="text-xs text-slate-500">{student.email}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-xs text-slate-500 font-bold">Progreso</p>
                          <p className="font-black text-primary">{student.progress}%</p>
                        </div>
                        <button 
                          onClick={async () => {
                            const { error } = await supabase.from('enrollments').delete().eq('user_id', student.id).eq('course_id', courseId);
                            if (!error) {
                              triggerSave("Alumno desvinculado");
                              fetchEnrollmentData();
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-bold bg-red-100 text-red-700 hover:bg-red-200 rounded-lg"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                  {enrolledStudents.length === 0 && <p className="text-center text-slate-400 py-10">No hay alumnos inscritos en este curso.</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {allProfiles
                    .filter(s => !enrolledStudents.some(es => es.id === s.id))
                    .filter(s => s.name.toLowerCase().includes(searchNew.toLowerCase()) || s.email.toLowerCase().includes(searchNew.toLowerCase()))
                    .map(student => (
                    <div key={student.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
                      <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={selectedForEnroll.includes(student.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedForEnroll([...selectedForEnroll, student.id]);
                            else setSelectedForEnroll(selectedForEnroll.filter(id => id !== student.id));
                          }}
                          className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" 
                        />
                        <div>
                          <h4 className="font-bold">{student.name}</h4>
                          <p className="text-xs text-slate-500">{student.email}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="mt-4 flex justify-end">
                    <button 
                      disabled={selectedForEnroll.length === 0}
                      onClick={async () => {
                        const newEnrollments = selectedForEnroll.map(uid => ({
                          user_id: uid,
                          course_id: courseId
                        }));
                        const { error } = await supabase.from('enrollments').insert(newEnrollments);
                        if (!error) {
                          triggerSave("Alumnos inscritos con éxito");
                          setSelectedForEnroll([]);
                          fetchEnrollmentData();
                          setAccessTab('enrolled');
                        }
                      }} 
                      className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50"
                    >
                      Confirmar Inscripción ({selectedForEnroll.length})
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Course Manager Modal */}
      {activeModal === 'courseManager' && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2"><Layout className="w-5 h-5 text-primary"/> Gestor Global de Cursos</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex gap-2">
              <button onClick={() => handleGenericAction("Importar")} className="px-3 py-1.5 text-sm font-bold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-2"><Upload className="w-4 h-4"/> Importar</button>
              <button onClick={() => handleGenericAction("Exportar")} className="px-3 py-1.5 text-sm font-bold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-2"><Download className="w-4 h-4"/> Exportar</button>
              <button onClick={() => handleGenericAction("Backup")} className="px-3 py-1.5 text-sm font-bold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-2"><Save className="w-4 h-4"/> Crear Backup</button>
            </div>
            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border border-primary/20 bg-primary/5 rounded-xl">
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-4 h-4 text-primary" />
                  <div>
                    <h4 className="font-bold">{course.title}</h4>
                    <p className="text-xs text-slate-500">Curso actual</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-primary text-white text-[10px] font-bold rounded">EDITANDO</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Editor Modal */}
      {activeModal === 'lessonEditor' && selectedItem && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2"><Edit3 className="w-5 h-5 text-primary"/> Editar Lección: {selectedItem.title}</h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              
              {/* Content Type Selector */}
              <div>
                <h3 className="text-sm font-bold text-slate-500 mb-3 uppercase tracking-wider">Tipo de Contenido</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { id: 'video', label: 'Video', icon: Video },
                    { id: 'pdf', label: 'PDF', icon: FileText },
                    { id: 'text', label: 'Texto/HTML', icon: Edit3 },
                    { id: 'quiz', label: 'Evaluación', icon: CheckSquare },
                  ].map((type) => (
                    <button 
                      key={type.id}
                      onClick={() => setSelectedItem({ ...selectedItem, contentType: type.id })}
                      className={`p-4 border-2 rounded-xl text-center transition-all ${selectedItem.contentType === type.id ? 'border-primary bg-primary/5' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200'}`}
                    >
                      <type.icon className={`w-6 h-6 mx-auto mb-2 ${selectedItem.contentType === type.id ? 'text-primary' : 'text-slate-400'}`} />
                      <span className={`text-sm font-bold ${selectedItem.contentType === type.id ? 'text-primary' : 'text-slate-600'}`}>{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload Section (Video/PDF) */}
              {(selectedItem.contentType === 'video' || selectedItem.contentType === 'pdf') && (
                <div>
                  <h4 className="font-bold mb-4 flex items-center gap-2 font-display"><UploadCloud className="w-4 h-4"/> Archivo de la Lección</h4>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${isUploading ? 'bg-primary/5 border-primary/30' : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                    {isUploading ? (
                      <div className="space-y-4">
                        <Loader2 className="w-8 h-8 text-primary mx-auto animate-spin" />
                        <div>
                          <p className="text-sm font-bold text-primary">Subiendo archivo... {uploadProgress}%</p>
                          <div className="w-full max-w-xs mx-auto bg-slate-200 dark:bg-slate-700 h-2 rounded-full mt-2 overflow-hidden">
                            <div className="bg-primary h-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          {selectedItem.content_url ? 'Cambiar archivo' : 'Seleccionar archivo'}
                        </p>
                        <p className="text-xs text-slate-500 mb-4">Máximo 2GB. Formatos: MP4, PDF, etc.</p>
                      </>
                    )}
                  </div>
                  {selectedItem.content_url && !isUploading && (
                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/10 border border-green-100 dark:border-green-800 rounded-lg flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-xs font-bold text-green-700 dark:text-green-400 truncate">Sincronizado: {selectedItem.content_url}</span>
                    </div>
                  )}

                  {selectedItem.contentType === 'video' && (
                    <div className="mt-6 p-4 bg-primary/5 rounded-xl border border-primary/20">
                      <div className="flex items-center gap-2 mb-2 text-primary">
                        <PlayCircle className="w-5 h-5" />
                        <h4 className="font-bold">Streaming Premium (Mux)</h4>
                      </div>
                      <p className="text-xs text-slate-500 mb-4">
                        Pega el <strong>Playback ID</strong> de Mux para habilitar el streaming adaptativo.
                      </p>
                      <input 
                        type="text" 
                        value={selectedItem.mux_playback_id || ""}
                        onChange={(e) => setSelectedItem({ ...selectedItem, mux_playback_id: e.target.value })}
                        placeholder="Ej: Playback_ID_aBc123..."
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none text-sm font-mono"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* HTML Editor Section */}
              {selectedItem.contentType === 'text' && (
                <div>
                  <h4 className="font-bold mb-4 flex items-center gap-2"><Edit3 className="w-4 h-4"/> Editor de Texto Enriquecido</h4>
                  <div className="bg-white rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                    {selectedItem.contentType === 'text' && (
                      <ReactQuill 
                        theme="snow" 
                        value={editorContent} 
                        onChange={setEditorContent}
                        className="h-64 dark:text-slate-900"
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-12 italic">* El contenido HTML se renderizará automáticamente en el aula del alumno.</p>
                </div>
              )}

              {/* Evaluation Panel */}
              {selectedItem.contentType === 'quiz' && (
                <div className="space-y-6">
                  <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold flex items-center gap-2"><CheckSquare className="w-4 h-4"/> Configuración del Examen</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-black text-slate-500 mb-1 uppercase tracking-tight">Tiempo (min)</label>
                        <input 
                          type="number" 
                          value={lessonConfig.timeLimit} 
                          onChange={(e) => setLessonConfig({ ...lessonConfig, timeLimit: parseInt(e.target.value) })}
                          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary outline-none dark:bg-slate-900" 
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black text-slate-500 mb-1 uppercase tracking-tight">Puntaje Aprobar (%)</label>
                        <input 
                          type="number" 
                          value={lessonConfig.passingScore} 
                          onChange={(e) => setLessonConfig({ ...lessonConfig, passingScore: parseInt(e.target.value) })}
                          className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary outline-none dark:bg-slate-900" 
                        />
                      </div>
                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={lessonConfig.randomize} 
                            onChange={(e) => setLessonConfig({ ...lessonConfig, randomize: e.target.checked })}
                            className="w-4 h-4 rounded text-primary focus:ring-primary" 
                          />
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Preguntas Aleatorias</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold flex items-center gap-2">Banco de Preguntas ({lessonQuestions.length})</h4>
                      <div className="flex gap-2">
                        <input 
                          type="file" 
                          id="csvImport" 
                          className="hidden" 
                          accept=".csv" 
                          onChange={handleImportQuestions} 
                        />
                        <button 
                          onClick={() => document.getElementById('csvImport')?.click()}
                          className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 flex items-center gap-2 transition-colors"
                        >
                          <Upload className="w-4 h-4" /> Importar CSV
                        </button>
                        <button 
                          onClick={handleAddQuestion}
                          className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 transition-transform active:scale-95"
                        >
                          <Plus className="w-4 h-4" /> Añadir Pregunta
                        </button>
                      </div>
                    </div>
                    </div>

                    <div className="space-y-3">
                      {lessonQuestions.map((q, qidx) => (
                        <div key={q.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm group">
                          <div className="bg-slate-50 dark:bg-slate-800 p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Pregunta #{qidx + 1}</span>
                            <button onClick={() => handleDeleteQuestion(q.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="p-4 space-y-4">
                            <input 
                              type="text" 
                              value={q.text}
                              onChange={(e) => handleUpdateQuestion(q.id, { text: e.target.value })}
                              placeholder="Escribe la pregunta aquí..."
                              className="w-full bg-transparent font-bold text-slate-800 dark:text-slate-200 border-none focus:ring-0 p-0 text-lg placeholder:text-slate-300"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {(q.options || ["", "", "", ""]).map((opt: string, oidx: number) => (
                                <div key={oidx} className={`flex items-center gap-2 p-2 rounded-lg border ${q.correct_option === oidx ? 'border-green-200 bg-green-50 dark:bg-green-900/20' : 'border-slate-100 dark:border-slate-800'}`}>
                                  <input 
                                    type="radio" 
                                    name={`correct_${q.id}`} 
                                    checked={q.correct_option === oidx}
                                    onChange={() => handleUpdateQuestion(q.id, { correct_option: oidx })}
                                    className="w-4 h-4 text-green-600 focus:ring-green-500" 
                                  />
                                  <input 
                                    type="text" 
                                    value={opt}
                                    onChange={(e) => {
                                      const newOpts = [...q.options];
                                      newOpts[oidx] = e.target.value;
                                      handleUpdateQuestion(q.id, { options: newOpts });
                                    }}
                                    className="flex-1 bg-transparent text-sm border-none focus:ring-0 p-0 dark:text-slate-300"
                                    placeholder={`Opción ${String.fromCharCode(65 + oidx)}`}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                      {lessonQuestions.length === 0 && (
                        <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20">
                          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-slate-500 font-medium">No hay preguntas registradas. Comienza añadiendo una.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 z-30">
              <button 
                onClick={() => setActiveModal(null)} 
                className="px-4 py-2 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                disabled={isSaving}
              >
                Cancelar
              </button>
              <button 
                onClick={saveLessonDetailed} 
                className="px-8 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 flex items-center gap-2 transition-all active:scale-95 shadow-md shadow-primary/20"
                disabled={isSaving || isUploading}
              >
                {isSaving ? <><Loader2 className="w-4 h-4 animate-spin"/> Guardando...</> : <><Save className="w-4 h-4"/> Guardar Lección</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">¿Eliminar Elemento?</h3>
            <p className="text-slate-500 mb-6">
              Estás a punto de eliminar este elemento y todo su contenido. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={() => setShowDeleteModal(null)}
                className="px-6 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={() => handleDelete(showDeleteModal.type, showDeleteModal.s, showDeleteModal.b, showDeleteModal.l)}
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

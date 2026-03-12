import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Download, Share2, ChevronLeft, Award } from "lucide-react";
import { Logo } from "../components/Logo";

export function CertificateViewer() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock data
  const certificate = {
    id: id || "CERT-2026-8942",
    studentName: "Dr. Daniel Gato",
    courseName: "Anatomía Humana Avanzada",
    issueDate: "11 de Marzo de 2026",
    instructor: "Dra. Elena Martínez",
    hours: "40 horas lectivas"
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-full transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-slate-900 text-lg">Visor de Certificado</h1>
        </div>
        <div className="flex gap-3">
          <button className="hidden sm:flex px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-50 transition-colors items-center gap-2 shadow-sm">
            <Share2 className="w-4 h-4" /> Compartir
          </button>
          <button className="px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm">
            <Download className="w-4 h-4" /> <span className="hidden sm:inline">Descargar PDF</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
        
        {/* Certificate Container (A4 Landscape Aspect Ratio approx 1.414) */}
        <div className="w-full max-w-5xl bg-white aspect-[1.414/1] relative shadow-2xl overflow-hidden border-[12px] border-slate-900 mx-auto flex flex-col items-center justify-center p-6 sm:p-12 md:p-16 text-center">
          
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 w-32 h-32 sm:w-64 sm:h-64 bg-primary/5 rounded-br-full -z-10"></div>
          <div className="absolute bottom-0 right-0 w-32 h-32 sm:w-64 sm:h-64 bg-primary/5 rounded-tl-full -z-10"></div>
          
          <div className="absolute top-8 left-8 sm:top-12 sm:left-12 opacity-10">
            <Award className="w-24 h-24 sm:w-40 sm:h-40 text-primary" />
          </div>

          {/* Content */}
          <div className="z-10 flex flex-col items-center w-full h-full justify-between">
            <div className="mb-4 sm:mb-8">
              <Logo className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-2 sm:mb-4" showText={false} />
              <h2 className="text-primary font-black tracking-widest uppercase text-xs sm:text-sm mb-1">
                Admisión Médica
              </h2>
            </div>

            <div className="space-y-4 sm:space-y-6 flex-1 flex flex-col justify-center w-full">
              <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight uppercase">
                Certificado de Finalización
              </h1>
              
              <p className="text-sm sm:text-lg md:text-xl text-slate-500 font-medium">
                Se otorga el presente diploma a:
              </p>
              
              <p className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-primary border-b-2 border-slate-200 pb-2 sm:pb-4 inline-block px-4 sm:px-12 mx-auto">
                {certificate.studentName}
              </p>
              
              <p className="text-xs sm:text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed px-4">
                Por haber completado satisfactoriamente los requisitos académicos y evaluaciones del curso <strong className="text-slate-900">{certificate.courseName}</strong> con una duración total de {certificate.hours}.
              </p>
            </div>

            <div className="w-full flex justify-between items-end mt-8 sm:mt-12 pt-4 sm:pt-8 border-t border-slate-100">
              <div className="text-left">
                <p className="font-bold text-slate-900 text-xs sm:text-base md:text-lg">{certificate.issueDate}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-bold">Fecha de Emisión</p>
              </div>
              
              <div className="text-center hidden sm:block">
                <div className="w-32 sm:w-48 h-8 sm:h-12 border-b border-slate-900 mb-2 flex items-end justify-center">
                  <span className="font-['Brush_Script_MT',cursive] text-xl sm:text-3xl text-slate-800 opacity-80">E. Martínez</span>
                </div>
                <p className="font-bold text-slate-900 text-xs sm:text-base">{certificate.instructor}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-bold">Instructor Principal</p>
              </div>
              
              <div className="text-right">
                <p className="font-mono font-bold text-slate-900 text-xs sm:text-base md:text-lg">{certificate.id}</p>
                <p className="text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-bold">ID de Credencial</p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

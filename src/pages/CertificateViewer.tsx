import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Download, Share2, ChevronLeft, Award, Loader2 } from "lucide-react";
import { Logo } from "../components/Logo";
import { supabase } from "../lib/supabase";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export function CertificateViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const certificateRef = useRef<HTMLDivElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [certificateData, setCertificateData] = useState<any>(null);

  useEffect(() => {
    fetchCertificate();
  }, [id]);

  const fetchCertificate = async () => {
    try {
      setLoading(true);
      // Fetch certificate by its unique code (id parameter)
      const { data, error } = await supabase
        .from('certificates')
        .select(`
          *,
          courses (title),
          profiles:user_id (name)
        `)
        .eq('certificate_id', id)
        .single();

      if (error) throw error;
      setCertificateData(data);
    } catch (err) {
      console.error("Error fetching certificate:", err);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = async () => {
    if (!certificateRef.current) return;
    
    try {
      setDownloading(true);
      const element = certificateRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 297; // A4 landscape width
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`Certificado-${certificateData?.courses?.title || 'Curso'}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Error al generar el PDF. Por favor intenta de nuevo.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!certificateData) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
        <Award className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Certificado no encontrado</h2>
        <p className="text-slate-500 mb-6">El código de certificado proporcionado no es válido o ha expirado.</p>
        <button onClick={() => navigate('/student/progress')} className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90">
          Volver a Mis Cursos
        </button>
      </div>
    );
  }

  const issueDate = new Date(certificateData.issued_at).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-full transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-slate-900 text-lg">Visor de Certificado</h1>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={generatePDF}
            disabled={downloading}
            className="px-6 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50 active:scale-95"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{downloading ? 'Generando...' : 'Descargar PDF'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
        
        {/* Certificate Container */}
        <div 
          ref={certificateRef}
          className="w-full max-w-[1000px] bg-white aspect-[1.414/1] relative shadow-2xl overflow-hidden border-[16px] border-slate-900 mx-auto flex flex-col items-center justify-center p-8 sm:p-16 md:p-20 text-center"
        >
          
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-br-full -z-10"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary/5 rounded-tl-full -z-10"></div>
          
          <div className="absolute top-12 left-12 opacity-[0.03]">
            <Award className="w-64 h-64 text-primary" />
          </div>

          {/* Content */}
          <div className="z-10 flex flex-col items-center w-full h-full justify-between">
            <div className="mb-6">
              <Logo className="w-16 h-16 mx-auto mb-4" showText={false} />
              <h2 className="text-primary font-black tracking-[0.2em] uppercase text-sm mb-1">
                Admisión Médica
              </h2>
            </div>

            <div className="space-y-6 flex-1 flex flex-col justify-center w-full">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight uppercase leading-tight">
                Certificado de Finalización
              </h1>
              
              <div className="py-2">
                <p className="text-base sm:text-xl text-slate-500 font-medium mb-4 italic">
                  Se otorga el presente diploma a:
                </p>
                <p className="text-3xl sm:text-5xl md:text-6xl font-bold text-primary border-b-4 border-slate-100 pb-4 inline-block px-12 mx-auto">
                  {certificateData.profiles?.name}
                </p>
              </div>
              
              <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed px-4">
                Por haber completado satisfactoriamente los requisitos académicos y evaluaciones del curso <strong className="text-slate-900 text-xl font-black block mt-2">{certificateData.courses?.title}</strong>
              </p>
            </div>

            <div className="w-full flex justify-between items-end mt-12 pt-10 border-t-2 border-slate-50">
              <div className="text-left">
                <p className="font-black text-slate-900 text-lg">{issueDate}</p>
                <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-widest font-black">Fecha de Emisión</p>
              </div>
              
              <div className="text-center">
                <div className="w-48 h-14 border-b-2 border-slate-200 mb-2 flex items-end justify-center">
                  <span className="font-['Brush_Script_MT',cursive] text-4xl text-slate-400/50 -rotate-3 select-none">Firma Autorizada</span>
                </div>
                <p className="font-black text-slate-900 text-sm">Dirección Académica</p>
                <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-widest font-black">Admisión Médica</p>
              </div>
              
              <div className="text-right">
                <p className="font-mono font-black text-slate-900 text-lg uppercase">{certificateData.certificate_id}</p>
                <p className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-widest font-black">Código de Verificación</p>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

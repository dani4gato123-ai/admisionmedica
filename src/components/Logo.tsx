import React, { useState } from 'react';

export function Logo({ className = "w-10 h-10", showText = true }: { className?: string, showText?: boolean }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <div className={`flex items-center justify-center ${className}`}>
        {/* Usamos el nuevo logo oficial */}
        <img 
          src={imgError ? "https://cdn-icons-png.flaticon.com/512/2966/2966327.png" : "/logo.png"} 
          alt="Admisión Médica" 
          className="w-full h-full object-contain drop-shadow-sm"
          onError={() => setImgError(true)}
        />
      </div>
      {showText && (
        <span className="font-black text-2xl tracking-tight text-slate-900 dark:text-white uppercase">
          Admisión <span className="text-primary">Médica</span>
        </span>
      )}
    </div>
  );
}

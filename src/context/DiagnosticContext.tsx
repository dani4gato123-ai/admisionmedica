import React, { createContext, useContext, useState, useCallback } from 'react';

export interface DiagnosticErrorData {
  code: string;
  message: string;
  solution?: string;
  timestamp: string;
}

interface DiagnosticContextType {
  errors: DiagnosticErrorData[];
  addError: (error: Omit<DiagnosticErrorData, 'timestamp'>) => void;
  clearErrors: () => void;
}

const DiagnosticContext = createContext<DiagnosticContextType | undefined>(undefined);

export function DiagnosticProvider({ children }: { children: React.ReactNode }) {
  const [errors, setErrors] = useState<DiagnosticErrorData[]>([]);

  const addError = useCallback((error: Omit<DiagnosticErrorData, 'timestamp'>) => {
    setErrors((prev) => [
      ...prev,
      { ...error, timestamp: new Date().toISOString() }
    ]);
    console.error(`[DIAGNOSTIC ERROR ${error.code}]: ${error.message}`);
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  return (
    <DiagnosticContext.Provider value={{ errors, addError, clearErrors }}>
      {children}
    </DiagnosticContext.Provider>
  );
}

export function useDiagnostics() {
  const context = useContext(DiagnosticContext);
  if (context === undefined) {
    throw new Error('useDiagnostics must be used within a DiagnosticProvider');
  }
  return context;
}

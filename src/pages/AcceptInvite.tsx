import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Logo } from "../components/Logo";

export function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to registration since admin flow now uses /register
    // and token-based invites are better handled via standard registration or Supabase invite emails.
    const timer = setTimeout(() => {
      navigate("/register" + window.location.search);
    }, 2000);
    return () => clearTimeout(timer);
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-4 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl text-center max-w-sm w-full border border-slate-200 dark:border-slate-800">
        <Logo className="w-16 h-16 mx-auto mb-4" showText={false} />
        <h2 className="text-xl font-bold mb-2">Redirigiendo...</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Por favor espera un momento mientras te llevamos a la página de registro para activar tu cuenta.
        </p>
        <div className="mt-6 flex justify-center">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { User, Mail, Shield, Camera, Save, CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabase";

export function StudentProfile() {
  const [user, setUser] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (authUser) {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .single();
          
          if (error) throw error;
          
          setUser(profile);
          setName(profile.name || "");
          setAvatar(profile.avatar_url || "");
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: name,
          avatar_url: avatar
        })
        .eq('id', user.id);

      if (error) throw error;

      setUser({ ...user, name, avatar_url: avatar });
      setIsEditing(false);
      setSuccessMsg("Perfil actualizado correctamente.");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Error al actualizar perfil.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setLoading(true);
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatar(publicUrl);
      
      // Direct update to profile
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;
      setUser({ ...user, avatar_url: publicUrl });
      setSuccessMsg("Imagen subida correctamente.");
    } catch (err) {
      console.error(err);
      alert("Error al subir imagen. Asegúrate que el bucket 'avatars' sea público.");
    } finally {
      setLoading(false);
    }
  };

  const handleBananize = () => {
    setLoading(true);
    // Simulation of IA Nano Banana process
    setSuccessMsg("IA Nano Banana está procesando tu imagen...");
    setTimeout(() => {
      const bananaAvatar = "https://images.unsplash.com/photo-1528825831115-b581a1ef10f7?w=200&h=200&fit=crop"; 
      setAvatar(bananaAvatar);
      setUser({ ...user, avatar_url: bananaAvatar });
      setSuccessMsg("¡Imagen bananizada con IA Nano Banana!");
      setLoading(false);
    }, 2000);
  };

  const handleChangePassword = async () => {
    const newPass = prompt("Ingresa tu nueva contraseña:");
    if (!newPass || newPass.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPass });
      if (error) throw error;
      setSuccessMsg("Contraseña cambiada con éxito.");
    } catch (err) {
      console.error(err);
      alert("Error al cambiar contraseña.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="p-8 text-center text-slate-500 font-bold">Cargando perfil...</div>;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-primary" />
            Mi Perfil
          </h2>
          <p className="text-sm text-slate-500 font-medium">Gestiona tu información personal y apariencia con IA.</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={handleChangePassword}
             className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-200 text-sm transition-all"
           >
             Cambiar Contraseña
           </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-3 text-sm font-bold border border-green-200 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-8 flex flex-col items-center text-center">
              <div className="relative group mb-6">
                <div className="w-32 h-32 rounded-full border-4 border-slate-100 dark:border-slate-800 overflow-hidden bg-slate-100 relative shadow-inner">
                  <img 
                    src={avatar || user.avatar_url || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop"} 
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                  />
                  {loading && (
                    <div className="absolute inset-0 bg-white/50 dark:bg-black/50 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-lg border-2 border-white dark:border-slate-900 cursor-pointer hover:scale-110 transition-transform">
                  <Camera className="w-4 h-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                </label>
              </div>

              <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">{user.name}</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">{user.email}</p>
              
              <div className="w-full pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <button 
                  onClick={handleBananize}
                  className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-500 text-yellow-950 font-black rounded-xl transition-all flex items-center justify-center gap-2 text-xs shadow-md shadow-yellow-200 dark:shadow-none"
                >
                  <span className="material-symbols-outlined text-lg">workspace_premium</span>
                  CONVERTIR CON IA NANO BANANA
                </button>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Transformación Premium por IA</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 dark:text-white">Información Personal</h3>
              {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-primary font-bold text-sm hover:underline"
                >
                  Editar
                </button>
              ) : (
                <div className="flex gap-4">
                  <button onClick={() => setIsEditing(false)} className="text-slate-500 font-bold text-sm">Cancelar</button>
                  <button onClick={handleSave} className="text-primary font-bold text-sm">Guardar</button>
                </div>
              )}
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Nombre Completo</label>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
                    />
                  ) : (
                    <div className="text-slate-900 dark:text-white font-bold">{user.name}</div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Rol de Usuario</label>
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span className="text-slate-900 dark:text-white font-bold capitalize">{user.role}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Estado de Cuenta</label>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span className="text-sm font-bold text-green-600">Activo</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Última Conexión</label>
                  <div className="text-slate-500 text-sm font-medium">Hoy, hace unos minutos</div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">E-mail corporativo / Personal</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{user.email}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

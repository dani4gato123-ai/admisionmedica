import { Outlet, Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  BarChart3, 
  Settings, 
  HelpCircle,
  LogOut,
  Bell,
  Search,
  ClipboardList,
  User
} from "lucide-react";
import { Logo } from "./Logo";
import { supabase } from "../lib/supabase";
import { useState, useEffect } from "react";


export function AdminLayout() {
  const location = useLocation();
  const [user, setUser] = useState<any>({ name: "Admin", avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=100&h=100&fit=crop" });

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (profile) setUser(profile);
      }
    };
    fetchUser();
  }, []);

  const navItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Catálogo de Cursos", path: "/admin/courses", icon: BookOpen },
    { name: "Gestión de Alumnos", path: "/admin/students", icon: Users },
    { name: "Analíticas", path: "/admin/analytics", icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <aside className="w-64 border-r border-primary/10 bg-white dark:bg-slate-900 flex flex-col">
        <div className="p-6">
          <Logo className="w-10 h-10" />
        </div>
        <nav className="flex-1 px-4 space-y-1 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? "text-primary bg-primary/10"
                    : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
          <div className="pt-4 pb-2">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Soporte y Config</p>
          </div>
          <Link to="/admin/settings" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors">
            <Settings className="w-5 h-5" /> Configuración
          </Link>
          <Link to="/admin/support" className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors">
            <HelpCircle className="w-5 h-5" /> Soporte
          </Link>
        </nav>
        <div className="p-4 border-t border-primary/10">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <img src={user.avatar} alt="Admin" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500">Super Admin</p>
            </div>
            <Link to="/">
              <LogOut className="w-4 h-4 text-slate-400 hover:text-slate-600" />
            </Link>
          </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-16 border-b border-primary/10 bg-white dark:bg-slate-900 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold tracking-tight">Admin Dashboard</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">SERVER ONLINE</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input type="text" placeholder="Buscar alumnos, cursos o reportes..." className="w-80 h-9 pl-10 pr-4 text-xs bg-slate-100 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
            <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </button>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export function StudentLayout() {
  const location = useLocation();
  const [user, setUser] = useState<any>({ name: "Estudiante", avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop" });

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", authUser.id)
          .single();
        if (profile) setUser(profile);
      }
    };
    fetchUser();
  }, []);

  const navItems = [
    { name: "Dashboard", path: "/student", icon: LayoutDashboard },
    { name: "Cursos", path: "/student/courses", icon: BookOpen },
    { name: "Mi Progreso", path: "/student/progress", icon: BarChart3 },
    { name: "Tareas", path: "/student/tasks", icon: ClipboardList },
    { name: "Perfil", path: "/student/profile", icon: User },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="p-6">
          <Logo className="w-10 h-10" />
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 mt-auto">
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/10 mb-4">
            <p className="text-xs font-semibold text-primary mb-1">PRÓXIMO EXAMEN</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white mb-2">Simulacro Nacional</p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="material-symbols-outlined text-sm">calendar_today</span>
              <span>En 12 días</span>
            </div>
          </div>
          <Link to="/" className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700">
            <LogOut className="w-4 h-4" /> Cerrar Sesión
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight">Micro-Habit Architecture</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input type="text" placeholder="Buscar temas..." className="pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-primary/20" />
            </div>
            <button className="p-2 text-slate-500 hover:text-primary transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-full bg-slate-200 overflow-hidden">
              <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>
        <div className="p-8 max-w-6xl mx-auto space-y-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

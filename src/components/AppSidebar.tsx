import { 
  BarChart3, 
  Megaphone, 
  Target, 
  Image as ImageIcon, 
  Sparkles, 
  Settings, 
  LogOut 
} from "lucide-react";
import { NavLink } from "./NavLink";
import { useAuth } from "@/contexts/AuthContext";

export function AppSidebar() {
  const { user, role, signOut } = useAuth();

  const navItems = [
    { title: "Dashboard Geral", url: "/", icon: BarChart3 },
    { title: "Campanhas", url: "/campanhas", icon: Megaphone },
    { title: "Conjuntos de Anúncios", url: "/conjuntos", icon: Target },
    { title: "Anúncios", url: "/anuncios", icon: BarChart3 },
    { title: "Criativos", url: "/criativos", icon: ImageIcon },
    { title: "Insights IA", url: "/insights", icon: Sparkles },
  ];

  if (role === "admin") {
    navItems.push({ title: "Configurações", url: "/configuracoes", icon: Settings });
  }

  return (
    <aside className="flex flex-col w-[260px] min-h-screen bg-sidebar border-r border-sidebar-border shadow-md">
      {/* Branding */}
      <div className="flex items-center gap-3 px-6 h-16 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center glow-primary">
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <span className="text-sm font-bold text-foreground tracking-tight uppercase">AIB Digital</span>
      </div>

      <div className="px-6 py-4">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">ADS Intelligence</h3>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            end={item.url === "/"}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors group"
            activeClassName="bg-sidebar-accent text-primary font-medium"
          >
            <item.icon className="w-4 h-4 opacity-70 group-hover:opacity-100" />
            <span>{item.title}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Info & Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm text-primary font-bold">
              {user?.email?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">{role === 'admin' ? 'Administrador' : 'Leitor'}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user?.email || "usuario@aibdigital.com"}</p>
            </div>
          </div>
          <button 
            onClick={signOut}
            className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
            title="Sair do sistema"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

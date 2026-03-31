import { Bot, Terminal, GitBranch, Activity, Settings, Search, Plus, Zap } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const navItems = [
  { i18nKey: "sidebar.dashboard", url: "/", icon: Activity },
  { i18nKey: "sidebar.agents", url: "/agents", icon: Bot },
  { i18nKey: "sidebar.workflows", url: "/workflows", icon: GitBranch },
  { i18nKey: "sidebar.terminal", url: "/terminal", icon: Terminal },
  { i18nKey: "sidebar.settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <aside className="flex flex-col w-[240px] min-h-screen bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-sidebar-border">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
          <Zap className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="text-sm font-semibold text-foreground tracking-tight">AIB Agents OS</span>
      </div>

      {/* Search */}
      <div className="px-3 py-3">
        <button className="flex items-center gap-2 w-full px-3 py-1.5 rounded-md bg-secondary text-muted-foreground text-xs hover:bg-muted transition-colors">
          <Search className="w-3.5 h-3.5" />
          <span>{t("sidebar.search")}</span>
          <kbd className="ml-auto text-[10px] bg-background px-1.5 py-0.5 rounded">⌘K</kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            end={item.url === "/"}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
            activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
          >
            <item.icon className="w-4 h-4" />
            <span>{t(item.i18nKey)}</span>
          </NavLink>
        ))}
      </nav>

      {/* Quick Actions */}
      <div className="px-3 pb-3 space-y-1">
        <button className="flex items-center gap-2.5 w-full px-3 py-1.5 rounded-md text-sm text-primary hover:bg-sidebar-accent transition-colors">
          <Plus className="w-4 h-4" />
          <span>{t("sidebar.new_agent")}</span>
        </button>
      </div>

      {/* User */}
      <div className="px-3 py-3 border-t border-sidebar-border">
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary font-medium">A</div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-foreground truncate">Admin</p>
            <p className="text-[10px] text-muted-foreground truncate">admin@aib.dev</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

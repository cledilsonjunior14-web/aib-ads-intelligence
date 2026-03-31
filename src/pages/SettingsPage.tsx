import { useState } from "react";
import { motion } from "framer-motion";
import { Key, Globe, Bell, Users, Shield, ChevronLeft } from "lucide-react";
import ApiKeysSettings from "@/components/settings/ApiKeysSettings";
import IntegrationsSettings from "@/components/settings/IntegrationsSettings";
import NotificationsSettings from "@/components/settings/NotificationsSettings";
import TeamSettings from "@/components/settings/TeamSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";

const sections = [
  { id: "api-keys", icon: Key, title: "API Keys", description: "Gerencie chaves de API" },
  { id: "integrations", icon: Globe, title: "Integrações", description: "Conecte serviços externos" },
  { id: "notifications", icon: Bell, title: "Notificações", description: "Configure alertas" },
  { id: "team", icon: Users, title: "Time", description: "Membros e permissões" },
  { id: "security", icon: Shield, title: "Segurança", description: "Auth e controle de acesso" },
];

const sectionComponents: Record<string, React.ComponentType> = {
  "api-keys": ApiKeysSettings,
  integrations: IntegrationsSettings,
  notifications: NotificationsSettings,
  team: TeamSettings,
  security: SecuritySettings,
};

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const ActiveComponent = activeSection ? sectionComponents[activeSection] : null;

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="max-w-3xl mx-auto">
        {activeSection ? (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            <button
              onClick={() => setActiveSection(null)}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </button>
            {ActiveComponent && <ActiveComponent />}
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div>
              <h1 className="text-xl font-semibold text-foreground">Settings</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Configure seu workspace</p>
            </div>

            <div className="space-y-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className="flex items-center gap-4 w-full p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-all text-left group"
                >
                  <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <section.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-foreground">{section.title}</h3>
                    <p className="text-xs text-muted-foreground">{section.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

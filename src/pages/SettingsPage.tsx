import { motion } from "framer-motion";
import { Key, Globe, Bell, Users, Shield } from "lucide-react";

const sections = [
  { icon: Key, title: "API Keys", description: "Manage Claude, OpenAI, and webhook keys" },
  { icon: Globe, title: "Integrations", description: "Connect n8n, Chatwoot, WhatsApp, and more" },
  { icon: Bell, title: "Notifications", description: "Configure alerts and execution notifications" },
  { icon: Users, title: "Team", description: "Manage team members and permissions" },
  { icon: Shield, title: "Security", description: "Auth settings and access control" },
];

export default function SettingsPage() {
  return (
    <div className="flex-1 p-6 overflow-auto">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Configure your workspace</p>
        </div>

        <div className="space-y-2">
          {sections.map((section) => (
            <button
              key={section.title}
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
    </div>
  );
}

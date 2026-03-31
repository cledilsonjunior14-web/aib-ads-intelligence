import { motion } from "framer-motion";
import { useSettingsStore } from "@/stores/settingsStore";
import { toast } from "sonner";
import { Bell, Mail, Smartphone, MessageSquare } from "lucide-react";

export default function NotificationsSettings() {
  const { notifications, toggleNotification } = useSettingsStore();

  const handleToggle = (id: string, channel: "email" | "push" | "slack") => {
    toggleNotification(id, channel);
    toast.success("Preferência atualizada");
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-muted"
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-foreground transition-transform ${
          checked ? "translate-x-4" : "translate-x-1"
        }`}
      />
    </button>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Notificações</h2>
        <p className="text-sm text-muted-foreground">Configure como você recebe alertas e notificações</p>
      </div>

      {/* Channel headers */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="grid grid-cols-[1fr_80px_80px_80px] gap-4 px-4 py-2.5 border-b border-border bg-muted/30">
          <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" /> Evento
          </span>
          <span className="text-xs font-medium text-muted-foreground text-center flex items-center justify-center gap-1">
            <Mail className="w-3 h-3" /> Email
          </span>
          <span className="text-xs font-medium text-muted-foreground text-center flex items-center justify-center gap-1">
            <Smartphone className="w-3 h-3" /> Push
          </span>
          <span className="text-xs font-medium text-muted-foreground text-center flex items-center justify-center gap-1">
            <MessageSquare className="w-3 h-3" /> Slack
          </span>
        </div>

        <div className="divide-y divide-border">
          {notifications.map((notif) => (
            <div key={notif.id} className="grid grid-cols-[1fr_80px_80px_80px] gap-4 px-4 py-3 hover:bg-muted/20 transition-colors">
              <div>
                <p className="text-sm text-foreground">{notif.label}</p>
                <p className="text-xs text-muted-foreground">{notif.description}</p>
              </div>
              <div className="flex items-center justify-center">
                <Toggle checked={notif.email} onChange={() => handleToggle(notif.id, "email")} />
              </div>
              <div className="flex items-center justify-center">
                <Toggle checked={notif.push} onChange={() => handleToggle(notif.id, "push")} />
              </div>
              <div className="flex items-center justify-center">
                <Toggle checked={notif.slack} onChange={() => handleToggle(notif.id, "slack")} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

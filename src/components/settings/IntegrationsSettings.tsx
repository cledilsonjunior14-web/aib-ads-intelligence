import { useState } from "react";
import { motion } from "framer-motion";
import { useSettingsStore } from "@/stores/settingsStore";
import { toast } from "sonner";
import { ExternalLink, Check, X, Link2 } from "lucide-react";

export default function IntegrationsSettings() {
  const { integrations, toggleIntegration, updateWebhookUrl } = useSettingsStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [webhookDraft, setWebhookDraft] = useState("");

  const handleToggle = (id: string, name: string, connected: boolean) => {
    toggleIntegration(id);
    toast.success(connected ? `${name} desconectado` : `${name} conectado com sucesso`);
  };

  const saveWebhook = (id: string) => {
    updateWebhookUrl(id, webhookDraft);
    setEditingId(null);
    toast.success("Webhook URL salva");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Integrações</h2>
        <p className="text-sm text-muted-foreground">Conecte serviços externos ao AIB Agents OS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {integrations.map((integration) => (
          <div
            key={integration.id}
            className={`bg-card border rounded-lg p-4 transition-all ${
              integration.connected ? "border-primary/40" : "border-border hover:border-primary/20"
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{integration.icon}</span>
                <div>
                  <h3 className="text-sm font-medium text-foreground">{integration.name}</h3>
                  <p className="text-xs text-muted-foreground">{integration.description}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(integration.id, integration.name, integration.connected)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  integration.connected ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-foreground transition-transform ${
                    integration.connected ? "translate-x-4" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between">
              <span className={`inline-flex items-center gap-1.5 text-xs ${
                integration.connected ? "text-terminal-green" : "text-muted-foreground"
              }`}>
                {integration.connected ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                {integration.connected ? "Conectado" : "Desconectado"}
              </span>

              {integration.connected && (
                <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
                  <ExternalLink className="w-3 h-3" /> Configurar
                </button>
              )}
            </div>

            {/* Webhook URL */}
            {integration.connected && (integration.name === "Webhooks" || integration.name === "n8n" || integration.name === "Chatwoot") && (
              <div className="mt-3 pt-3 border-t border-border">
                <label className="block text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Link2 className="w-3 h-3" /> Webhook URL
                </label>
                {editingId === integration.id ? (
                  <div className="flex gap-2">
                    <input
                      value={webhookDraft}
                      onChange={(e) => setWebhookDraft(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-2 py-1 bg-input border border-border rounded text-xs font-mono text-foreground outline-none focus:ring-1 focus:ring-ring"
                      autoFocus
                    />
                    <button onClick={() => saveWebhook(integration.id)} className="px-2 py-1 bg-primary text-primary-foreground rounded text-xs hover:opacity-90">
                      Salvar
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setEditingId(integration.id); setWebhookDraft(integration.webhookUrl || ""); }}
                    className="w-full text-left px-2 py-1 bg-muted rounded text-xs font-mono text-muted-foreground hover:text-foreground transition-colors truncate"
                  >
                    {integration.webhookUrl || "Clique para adicionar URL..."}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

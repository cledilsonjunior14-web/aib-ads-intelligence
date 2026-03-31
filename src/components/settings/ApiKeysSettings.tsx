import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Eye, EyeOff, Copy, Key } from "lucide-react";
import { useSettingsStore } from "@/stores/settingsStore";
import { toast } from "sonner";

export default function ApiKeysSettings() {
  const { apiKeys, addApiKey, removeApiKey } = useSettingsStore();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [service, setService] = useState("openrouter");
  const [key, setKey] = useState("");
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());

  const handleAdd = () => {
    if (!name.trim() || !key.trim()) {
      toast.error("Preencha todos os campos");
      return;
    }
    addApiKey({ name, service, key });
    setName("");
    setService("openrouter");
    setKey("");
    setShowForm(false);
    toast.success("API Key adicionada com sucesso");
  };

  const toggleVisibility = (id: string) => {
    setVisibleKeys((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    toast.success("Key copiada para o clipboard");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">API Keys</h2>
          <p className="text-sm text-muted-foreground">Gerencie suas chaves de API para Claude, OpenAI e outros serviços</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Adicionar Key
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-card border border-border rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5">Nome</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Claude Production"
                className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5">Serviço</label>
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="openrouter">OpenRouter (Free LLMs)</option>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="openai">OpenAI</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1.5">API Key</label>
            <input
              value={key}
              onChange={(e) => setKey(e.target.value)}
              type="password"
              placeholder="sk-..."
              className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground font-mono placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              Cancelar
            </button>
            <button onClick={handleAdd} className="px-4 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
              Salvar
            </button>
          </div>
        </motion.div>
      )}

      {/* Keys List */}
      <div className="space-y-2">
        {apiKeys.map((apiKey) => (
          <div key={apiKey.id} className="flex items-center gap-4 bg-card border border-border rounded-lg p-4 group hover:border-primary/30 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Key className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{apiKey.name}</p>
              <p className="text-xs text-muted-foreground">{apiKey.service}</p>
            </div>
            <code className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
              {visibleKeys.has(apiKey.id) ? apiKey.key : `sk-••••••••••••${apiKey.key.length > 4 ? apiKey.key.slice(-4) : ''}`}
            </code>
            <span className="text-xs text-muted-foreground">
              {apiKey.lastUsed ? `Usado ${apiKey.lastUsed}` : "Nunca usado"}
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => toggleVisibility(apiKey.id)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                {visibleKeys.has(apiKey.id) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => copyKey(apiKey.key)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => { removeApiKey(apiKey.id); toast.success("Key removida"); }} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {apiKeys.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Nenhuma API key cadastrada. Clique em "Adicionar Key" para começar.
          </div>
        )}
      </div>
    </motion.div>
  );
}

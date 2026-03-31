import { create } from "zustand";

export interface ApiKey {
  id: string;
  name: string;
  service: string;
  key: string;
  createdAt: string;
  lastUsed: string | null;
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  connected: boolean;
  webhookUrl?: string;
  status: "connected" | "disconnected" | "error";
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "operator" | "viewer";
  avatar: string;
  lastActive: string;
}

export interface NotificationPref {
  id: string;
  label: string;
  description: string;
  email: boolean;
  push: boolean;
  slack: boolean;
}

interface SettingsStore {
  apiKeys: ApiKey[];
  addApiKey: (key: Omit<ApiKey, "id" | "createdAt" | "lastUsed">) => void;
  removeApiKey: (id: string) => void;

  integrations: Integration[];
  toggleIntegration: (id: string) => void;
  updateWebhookUrl: (id: string, url: string) => void;

  teamMembers: TeamMember[];
  addTeamMember: (member: Omit<TeamMember, "id" | "lastActive">) => void;
  removeTeamMember: (id: string) => void;
  updateMemberRole: (id: string, role: TeamMember["role"]) => void;

  notifications: NotificationPref[];
  toggleNotification: (id: string, channel: "email" | "push" | "slack") => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  apiKeys: [
    { id: "1", name: "Claude API", service: "anthropic", key: "sk-ant-***...7f2a", createdAt: "2024-01-15", lastUsed: "2m ago" },
    { id: "2", name: "OpenAI", service: "openai", key: "sk-proj-***...9b1c", createdAt: "2024-02-01", lastUsed: "1h ago" },
  ],
  addApiKey: (key) =>
    set((s) => ({
      apiKeys: [...s.apiKeys, { ...key, id: crypto.randomUUID(), createdAt: new Date().toISOString().split("T")[0], lastUsed: null }],
    })),
  removeApiKey: (id) => set((s) => ({ apiKeys: s.apiKeys.filter((k) => k.id !== id) })),

  integrations: [
    { id: "1", name: "n8n", description: "Workflow automation engine", icon: "🔄", connected: true, webhookUrl: "https://n8n.example.com/webhook/abc", status: "connected" },
    { id: "2", name: "Chatwoot", description: "Customer messaging platform", icon: "💬", connected: false, webhookUrl: "", status: "disconnected" },
    { id: "3", name: "WhatsApp API", description: "Business messaging via WhatsApp", icon: "📱", connected: false, webhookUrl: "", status: "disconnected" },
    { id: "4", name: "OpenAI API", description: "GPT models and embeddings", icon: "🧠", connected: true, webhookUrl: "", status: "connected" },
    { id: "5", name: "Claude API", description: "Anthropic Claude models", icon: "🤖", connected: true, webhookUrl: "", status: "connected" },
    { id: "6", name: "Webhooks", description: "Custom HTTP webhooks", icon: "🔗", connected: false, webhookUrl: "", status: "disconnected" },
    { id: "7", name: "Slack", description: "Team notifications and alerts", icon: "📢", connected: false, webhookUrl: "", status: "disconnected" },
    { id: "8", name: "GitHub", description: "Repository events and deploys", icon: "🐙", connected: false, webhookUrl: "", status: "disconnected" },
  ],
  toggleIntegration: (id) =>
    set((s) => ({
      integrations: s.integrations.map((i) =>
        i.id === id ? { ...i, connected: !i.connected, status: i.connected ? "disconnected" : "connected" } : i
      ),
    })),
  updateWebhookUrl: (id, url) =>
    set((s) => ({ integrations: s.integrations.map((i) => (i.id === id ? { ...i, webhookUrl: url } : i)) })),

  teamMembers: [
    { id: "1", name: "Admin User", email: "admin@aib.dev", role: "admin", avatar: "A", lastActive: "Online" },
    { id: "2", name: "João Operador", email: "joao@aib.dev", role: "operator", avatar: "J", lastActive: "5m ago" },
    { id: "3", name: "Maria Viewer", email: "maria@aib.dev", role: "viewer", avatar: "M", lastActive: "2h ago" },
  ],
  addTeamMember: (member) =>
    set((s) => ({ teamMembers: [...s.teamMembers, { ...member, id: crypto.randomUUID(), lastActive: "Never" }] })),
  removeTeamMember: (id) => set((s) => ({ teamMembers: s.teamMembers.filter((m) => m.id !== id) })),
  updateMemberRole: (id, role) =>
    set((s) => ({ teamMembers: s.teamMembers.map((m) => (m.id === id ? { ...m, role } : m)) })),

  notifications: [
    { id: "1", label: "Execution Complete", description: "When an agent finishes a task", email: true, push: true, slack: false },
    { id: "2", label: "Execution Failed", description: "When an agent encounters an error", email: true, push: true, slack: true },
    { id: "3", label: "New Team Member", description: "When someone joins the workspace", email: true, push: false, slack: false },
    { id: "4", label: "Workflow Triggered", description: "When a workflow starts automatically", email: false, push: true, slack: false },
    { id: "5", label: "Security Alert", description: "Unusual login or access attempts", email: true, push: true, slack: true },
  ],
  toggleNotification: (id, channel) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, [channel]: !n[channel] } : n)),
    })),
}));

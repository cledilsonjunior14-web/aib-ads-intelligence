import { useState } from "react";
import { motion } from "framer-motion";
import { useSettingsStore, TeamMember } from "@/stores/settingsStore";
import { toast } from "sonner";
import { Plus, Trash2, UserPlus, Crown, Shield, Eye } from "lucide-react";

const roleConfig: Record<TeamMember["role"], { label: string; icon: React.ElementType; color: string }> = {
  admin: { label: "Admin", icon: Crown, color: "text-terminal-yellow" },
  operator: { label: "Operador", icon: Shield, color: "text-terminal-blue" },
  viewer: { label: "Viewer", icon: Eye, color: "text-muted-foreground" },
};

export default function TeamSettings() {
  const { teamMembers, addTeamMember, removeTeamMember, updateMemberRole } = useSettingsStore();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("operator");

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim()) {
      toast.error("Preencha nome e email");
      return;
    }
    addTeamMember({
      name: inviteName,
      email: inviteEmail,
      role: inviteRole,
      avatar: inviteName[0].toUpperCase(),
    });
    setInviteName("");
    setInviteEmail("");
    setInviteRole("operator");
    setShowInvite(false);
    toast.success(`Convite enviado para ${inviteEmail}`);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Time</h2>
          <p className="text-sm text-muted-foreground">Gerencie membros e permissões do workspace</p>
        </div>
        <button
          onClick={() => setShowInvite(!showInvite)}
          className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <UserPlus className="w-4 h-4" />
          Convidar
        </button>
      </div>

      {/* Invite Form */}
      {showInvite && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-card border border-border rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5">Nome</label>
              <input
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Nome completo"
                className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5">Email</label>
              <input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                type="email"
                placeholder="email@example.com"
                className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5">Papel</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TeamMember["role"])}
                className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm text-foreground outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="admin">Admin</option>
                <option value="operator">Operador</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowInvite(false)} className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              Cancelar
            </button>
            <button onClick={handleInvite} className="px-4 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
              Enviar Convite
            </button>
          </div>
        </motion.div>
      )}

      {/* Members List */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="divide-y divide-border">
          {teamMembers.map((member) => {
            const role = roleConfig[member.role];
            const RoleIcon = role.icon;
            return (
              <div key={member.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/20 transition-colors group">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm text-primary font-medium">
                  {member.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                </div>
                <span className="text-xs text-muted-foreground">{member.lastActive}</span>
                <select
                  value={member.role}
                  onChange={(e) => {
                    updateMemberRole(member.id, e.target.value as TeamMember["role"]);
                    toast.success("Papel atualizado");
                  }}
                  className="px-2 py-1 bg-muted border border-border rounded text-xs text-foreground outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="admin">Admin</option>
                  <option value="operator">Operador</option>
                  <option value="viewer">Viewer</option>
                </select>
                <span className={`flex items-center gap-1 text-xs ${role.color}`}>
                  <RoleIcon className="w-3 h-3" />
                  {role.label}
                </span>
                {member.role !== "admin" && (
                  <button
                    onClick={() => { removeTeamMember(member.id); toast.success("Membro removido"); }}
                    className="p-1.5 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

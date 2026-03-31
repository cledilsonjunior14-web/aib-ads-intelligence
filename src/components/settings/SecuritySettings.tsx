import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Shield, Lock, Fingerprint, Clock, AlertTriangle } from "lucide-react";

export default function SecuritySettings() {
  const [twoFA, setTwoFA] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [ipWhitelist, setIpWhitelist] = useState("");
  const [auditLog, setAuditLog] = useState(true);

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

  const sessions = [
    { id: "1", device: "Chrome • macOS", ip: "192.168.1.100", location: "São Paulo, BR", lastActive: "Agora", current: true },
    { id: "2", device: "Firefox • Ubuntu", ip: "10.0.0.45", location: "São Paulo, BR", lastActive: "2h atrás", current: false },
    { id: "3", device: "Mobile Safari • iOS", ip: "177.36.42.11", location: "Rio de Janeiro, BR", lastActive: "1d atrás", current: false },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Segurança</h2>
        <p className="text-sm text-muted-foreground">Configurações de autenticação e controle de acesso</p>
      </div>

      {/* Security Options */}
      <div className="space-y-3">
        {/* 2FA */}
        <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Fingerprint className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Autenticação em 2 fatores (2FA)</p>
              <p className="text-xs text-muted-foreground">Adicione uma camada extra de segurança à sua conta</p>
            </div>
          </div>
          <Toggle checked={twoFA} onChange={() => { setTwoFA(!twoFA); toast.success(twoFA ? "2FA desativado" : "2FA ativado"); }} />
        </div>

        {/* Session Timeout */}
        <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <Clock className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Timeout de Sessão</p>
              <p className="text-xs text-muted-foreground">Tempo máximo de inatividade antes do logout automático</p>
            </div>
          </div>
          <select
            value={sessionTimeout}
            onChange={(e) => { setSessionTimeout(e.target.value); toast.success("Timeout atualizado"); }}
            className="px-3 py-1.5 bg-input border border-border rounded-md text-sm text-foreground outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="15">15 minutos</option>
            <option value="30">30 minutos</option>
            <option value="60">1 hora</option>
            <option value="480">8 horas</option>
            <option value="0">Nunca</option>
          </select>
        </div>

        {/* Audit Log */}
        <div className="bg-card border border-border rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <Shield className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Audit Log</p>
              <p className="text-xs text-muted-foreground">Registrar todas as ações de usuários para auditoria</p>
            </div>
          </div>
          <Toggle checked={auditLog} onChange={() => { setAuditLog(!auditLog); toast.success("Audit log " + (!auditLog ? "ativado" : "desativado")); }} />
        </div>

        {/* IP Whitelist */}
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
              <Lock className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">IP Whitelist</p>
              <p className="text-xs text-muted-foreground">Restrinja o acesso a IPs específicos (um por linha)</p>
            </div>
          </div>
          <textarea
            value={ipWhitelist}
            onChange={(e) => setIpWhitelist(e.target.value)}
            placeholder={"192.168.1.0/24\n10.0.0.0/8"}
            rows={3}
            className="w-full px-3 py-2 bg-input border border-border rounded-md text-sm font-mono text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-ring resize-none"
          />
          <button
            onClick={() => toast.success("IP whitelist salvo")}
            className="mt-2 px-4 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Salvar
          </button>
        </div>
      </div>

      {/* Active Sessions */}
      <div>
        <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-warning" /> Sessões Ativas
        </h3>
        <div className="bg-card border border-border rounded-lg overflow-hidden divide-y divide-border">
          {sessions.map((session) => (
            <div key={session.id} className="flex items-center gap-4 px-4 py-3 hover:bg-muted/20 transition-colors">
              <div className="flex-1">
                <p className="text-sm text-foreground">
                  {session.device}
                  {session.current && (
                    <span className="ml-2 text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded">Atual</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">{session.ip} • {session.location}</p>
              </div>
              <span className="text-xs text-muted-foreground">{session.lastActive}</span>
              {!session.current && (
                <button
                  onClick={() => toast.success("Sessão encerrada")}
                  className="text-xs text-destructive hover:underline"
                >
                  Encerrar
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, Users, Building2, Shield, Trash2, Edit2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Configuracoes() {
  const { role, user } = useAuth();
  
  const [clients, setClients] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Forms states
  const [newClientName, setNewClientName] = useState("");
  const [newClientMetaId, setNewClientMetaId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsLoading(true);
    const [clientsRes, profilesRes] = await Promise.all([
      supabase.from("clients").select("*").order("name"),
      supabase.from("profiles").select("*, clients(name)").order("created_at")
    ]);
    
    if (clientsRes.data) setClients(clientsRes.data);
    if (profilesRes.data) setProfiles(profilesRes.data);
    setIsLoading(false);
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!newClientName || !newClientMetaId) return;
    
    setIsSubmitting(true);
    const { error } = await supabase.from("clients").insert([
      { name: newClientName, meta_account_id: newClientMetaId }
    ]);

    if (error) {
      toast.error("Erro ao criar cliente", { description: error.message });
    } else {
      toast.success("Cliente criado com sucesso");
      setNewClientName("");
      setNewClientMetaId("");
      fetchData();
    }
    setIsSubmitting(false);
  }

  async function handleDeleteClient(id: string) {
    if (!confirm("Tem certeza que deseja excluir esse cliente? Isso apagará todas as campanhas associadas.")) return;
    
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) {
      toast.error("Erro ao excluir", { description: error.message });
    } else {
      toast.success("Cliente excluído");
      fetchData();
    }
  }

  async function handleUpdateProfileRole(profileId: string, newRole: string) {
    const { error } = await supabase.from("profiles").update({ role: newRole }).eq("id", profileId);
    if (error) {
      toast.error("Erro ao atualizar função", { description: error.message });
    } else {
      toast.success(`Perfil atualizado para ${newRole}`);
      fetchData();
    }
  }

  async function handleUpdateProfileClient(profileId: string, newClientId: string | null) {
    const { error } = await supabase.from("profiles").update({ client_id: newClientId === "NONE" ? null : newClientId }).eq("id", profileId);
    if (error) {
      toast.error("Erro ao vincular cliente", { description: error.message });
    } else {
      toast.success("Acesso ao cliente atualizado");
      fetchData();
    }
  }

  if (role !== "admin") {
    return <div className="p-8">Acesso Negado. Reservado para Super Admins.</div>;
  }

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            Configurações Super Admin
          </h1>
          <p className="text-sm text-muted-foreground">Gerencie acessos, clientes e contas conectadas.</p>
        </div>
      </div>

      <Tabs defaultValue="clientes" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md bg-muted/50 p-1 rounded-lg">
          <TabsTrigger value="clientes" className="rounded-md">Clientes</TabsTrigger>
          <TabsTrigger value="usuarios" className="rounded-md">Usuários</TabsTrigger>
          <TabsTrigger value="contas" className="rounded-md">Contas Meta</TabsTrigger>
        </TabsList>

        {/* Tab: Clientes */}
        <TabsContent value="clientes" className="mt-6 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Novo Cliente
              </CardTitle>
              <CardDescription>Cadastre um novo cliente para importar dados do Meta Ads.</CardDescription>
            </CardHeader>
            <form onSubmit={handleCreateClient}>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="client-name">Nome do Cliente</Label>
                    <Input 
                      id="client-name" 
                      placeholder="Ex: AIB Academia" 
                      value={newClientName}
                      onChange={e => setNewClientName(e.target.value)}
                      className="bg-input border-border" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="meta-id">ID da Conta no Meta Ads</Label>
                    <Input 
                      id="meta-id" 
                      placeholder="Ex: act_1234567890" 
                      value={newClientMetaId}
                      onChange={e => setNewClientMetaId(e.target.value)}
                      className="bg-input border-border" 
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isSubmitting || !newClientName || !newClientMetaId}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                  Cadastrar Cliente
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card className="bg-card border-border border-0 shadow-none bg-transparent">
            {isLoading ? (
              <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : (
              <div className="rounded-md border border-border bg-card overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow className="border-border">
                      <TableHead>Cliente</TableHead>
                      <TableHead>Meta Account ID</TableHead>
                      <TableHead>Data Cadastro</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {clients.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center h-24 text-muted-foreground">Nenhum cliente cadastrado.</TableCell></TableRow>
                    ) : (
                      clients.map(client => (
                        <TableRow key={client.id} className="border-border">
                          <TableCell className="font-medium">{client.name}</TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">{client.meta_account_id}</TableCell>
                          <TableCell className="text-muted-foreground">{new Date(client.created_at).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDeleteClient(client.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Tab: Usuários */}
        <TabsContent value="usuarios" className="mt-6 space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                Gestão de Acessos
              </CardTitle>
              <CardDescription>
                Selecione se um usuário é Admin (acesso total) ou Informe a qual Cliente ele tem acesso.
                Para convidar novos, oriente-os a cadastrarem-se na tela de Login. 
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : (
                <div className="rounded-md border border-border overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/30">
                      <TableRow className="border-border">
                        <TableHead>Usuário</TableHead>
                        <TableHead>Função</TableHead>
                        <TableHead>Acesso Restrito ao Cliente</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profiles.map(profile => (
                        <TableRow key={profile.id} className="border-border">
                          <TableCell>
                            <div className="font-medium">{profile.email}</div>
                            <div className="text-xs text-muted-foreground">{profile.full_name || 'Sem nome'}</div>
                          </TableCell>
                          <TableCell>
                            <select 
                              className="bg-input border border-border rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-primary w-[140px]"
                              value={profile.role}
                              onChange={(e) => handleUpdateProfileRole(profile.id, e.target.value)}
                              disabled={profile.id === user?.id} // Don't let admin demote themselves directly easily here to avoid lockout
                            >
                              <option value="admin">Administrador</option>
                              <option value="viewer">Leitor</option>
                            </select>
                            {profile.id === user?.id && <span className="ml-2 text-xs text-primary font-medium">(Você)</span>}
                          </TableCell>
                          <TableCell>
                            <select 
                              className="bg-input border border-border rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-primary w-full max-w-[200px]"
                              value={profile.client_id || "NONE"}
                              onChange={(e) => handleUpdateProfileClient(profile.id, e.target.value)}
                              disabled={profile.role === 'admin'}
                            >
                              <option value="NONE">Acesso Total / Nenhum</option>
                              {clients.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                              ))}
                            </select>
                            {profile.role === 'admin' && <Badge variant="secondary" className="ml-2 text-[10px]">Livre</Badge>}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Contas Meta */}
        <TabsContent value="contas" className="mt-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-primary" />
                Contas Meta Conectadas
              </CardTitle>
              <CardDescription>
                Resumo de todas as contas do Meta Ads ativas que devem ser populadas pelas rotinas do n8n (Edge Functions / Webhooks).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {clients.map(client => (
                  <div key={client.id} className="p-4 rounded-lg border border-border bg-input/50 flex flex-col gap-1">
                    <div className="font-medium text-sm text-foreground">{client.name}</div>
                    <div className="font-mono text-xs text-muted-foreground bg-black/40 px-2 py-1 rounded inline-block w-fit mt-1">
                      {client.meta_account_id}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}

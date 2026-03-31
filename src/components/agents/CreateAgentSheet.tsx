import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Terminal, Save } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import { useUiStore } from "@/stores/uiStore";
import { useAgentStore } from "@/stores/agentStore";

const formSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres"),
  role: z.string().min(2, "A função deve constar e ser explícita"),
  prompt: z.string().min(10, "O System Prompt deve ser bem descritivo (mínimo de 10 caracteres)"),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateAgentSheet() {
  const { t } = useTranslation();
  const { isCreateAgentOpen, setCreateAgentOpen, editingAgentId, setEditingAgentId } = useUiStore();
  const { agents, addAgent, updateAgent } = useAgentStore();
  
  const editingAgent = agents.find((a) => a.id === editingAgentId);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      role: "",
      prompt: "You are an expert AI assistant designed to solve complex challenges.\n\n# Rules\n1. Always think step-by-step.\n2. Output well-formatted JSON responses.\n3. Remain strictly objective.",
    },
  });

  useEffect(() => {
    if (editingAgent && isCreateAgentOpen) {
      form.reset({
        name: editingAgent.name,
        role: editingAgent.role,
        prompt: editingAgent.prompt,
      });
    } else if (!isCreateAgentOpen) {
      setTimeout(() => form.reset(), 200);
    }
  }, [editingAgent, isCreateAgentOpen, form]);

  const onSubmit = (values: FormValues) => {
    if (editingAgent) {
      updateAgent(editingAgent.id, {
        name: values.name,
        role: values.role,
        prompt: values.prompt,
      });
      toast.success("Agent Atualizado", {
        description: `As diretrizes de [${values.name}] foram reconfiguradas com sucesso.`
      });
    } else {
      addAgent({
        name: values.name,
        role: values.role,
        prompt: values.prompt,
      });
      toast.success("Agent Initialized", {
        description: `O agente [${values.name}] foi imerso no ecossistema com sucesso.`
      });
    }
    
    setEditingAgentId(null);
    setCreateAgentOpen(false);
  };

  return (
    <Sheet open={isCreateAgentOpen} onOpenChange={setCreateAgentOpen}>
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl bg-background border-l border-sidebar-border shadow-2xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 font-mono">
            <Terminal className="w-5 h-5 text-primary" />
            {editingAgent ? "[ Edit_Agent_Config ]" : "[ New_Workspace_Agent ]"}
          </SheetTitle>
          <SheetDescription>
            Configure a infraestrutura de um novo Agente autônomo.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agent Name (ID)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Code Reviewer" {...field} className="bg-muted/50 font-mono text-sm border-sidebar-border" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role (Função Primária)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Senior Developer" {...field} className="bg-muted/50 font-mono text-sm border-sidebar-border" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem className="flex-1 flex flex-col">
                  <FormLabel className="flex justify-between items-center mb-1">
                    <span>System Prompt (Configuration)</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">Markdown Supported</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter system prompt instructions..." 
                      className="min-h-[300px] md:min-h-[400px] bg-[#0d1117] text-[#c9d1d9] border-[#30363d] focus-visible:ring-primary/50 font-mono text-[13px] leading-relaxed p-4 rounded-md resize-y"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <SheetFooter className="pt-6 border-t border-sidebar-border mt-auto">
              <Button type="button" variant="outline" onClick={() => { setCreateAgentOpen(false); setEditingAgentId(null); }} className="font-mono text-xs">
                Cancel()
              </Button>
              <Button type="submit" className="gap-2 font-mono text-xs bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
                <Save className="w-4 h-4" />
                {editingAgent ? "Update_Agent()" : "Build_Agent()"}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { GitBranch, Save } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { useUiStore } from "@/stores/uiStore";
import { useWorkflowStore } from "@/stores/workflowStore";

const formSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres"),
  description: z.string().min(5, "Adicione uma descrição do fluxo"),
  trigger: z.enum(["Webhook", "Event", "Cron"]),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateWorkflowSheet() {
  const { t } = useTranslation();
  const { isCreateWorkflowOpen, setCreateWorkflowOpen } = useUiStore();
  const addWorkflow = useWorkflowStore((state) => state.addWorkflow);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      trigger: "Event",
    },
  });

  const onSubmit = (values: FormValues) => {
    addWorkflow({
      name: values.name,
      description: values.description,
      trigger: values.trigger,
    });
    
    toast.success("Workflow Criado", {
      description: `A automação [${values.name}] está pronta no sistema.`
    });
    
    setCreateWorkflowOpen(false);
    form.reset();
  };

  return (
    <Sheet open={isCreateWorkflowOpen} onOpenChange={setCreateWorkflowOpen}>
      <SheetContent className="w-full sm:max-w-xl bg-background border-l border-border shadow-2xl overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-primary" />
            Novo Workflow Automático
          </SheetTitle>
          <SheetDescription>
            Configure o gatilho e as diretrizes do seu novo fluxo de trabalho.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Fluxo</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Qualificação de Leads" {...field} className="bg-muted/50 text-sm" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Caminho/Descrição</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Webhook → Analisar Mídia → Disparar Email" {...field} className="bg-muted/50 text-sm" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="trigger"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gatilho (Trigger)</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="flex h-10 w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="Event">Event (Ação Interna)</option>
                      <option value="Webhook">Webhook (API Externa)</option>
                      <option value="Cron">Cron (Agendamento de Tempo)</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <SheetFooter className="pt-6 border-t border-border mt-auto">
              <Button type="button" variant="outline" onClick={() => setCreateWorkflowOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="gap-2 bg-primary text-primary-foreground">
                <Save className="w-4 h-4" />
                Criar Workflow
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}

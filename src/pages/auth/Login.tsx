import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { BarChart3, Lock, Mail, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = z.object({
  email: z.string().email("Insira um e-mail válido"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false); // Dev helper
  const navigate = useNavigate();
  const { user } = useAuth();

  // Redirect if already logged in
  if (user) {
    navigate("/");
    return null;
  }

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setIsLoading(true);
    try {
      if (isSignUp) {
        // DEV HELPER: Sign up and create admin profile
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
        });

        if (signUpError) throw signUpError;
        
        if (authData.user) {
          // Force inject 'admin' role in profiles table since they are the first user
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: authData.user.id,
            email: authData.user.email,
            role: 'admin',
          });
          
          if (profileError && profileError.code !== '23505') {
            console.warn("Profile issue:", profileError);
          }
        }
        
        toast.success("Conta Criada!", { description: "Seu usuário Admin Principal foi gerado." });
        // It should auto-login after signup, check if session is available
        if (authData.session) navigate("/");
      } else {
        // NORMAL LOGIN
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });

        if (error) throw error;
        
        toast.success("Login bem-sucedido!", { description: "Bem-vindo ao AIB Ads Intelligence." });
        navigate("/");
      }
    } catch (error: any) {
      toast.error(isSignUp ? "Erro ao Criar" : "Erro no Login", { description: error.message || "E-mail ou senha incorretos." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative background blocks */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 glow-primary">
            <BarChart3 className="w-8 h-8 text-primary" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-foreground tracking-tight">
          AIB Ads Intelligence
        </h2>
        <p className="mt-2 text-center text-sm text-secondary-foreground">
          Entre para acessar os painéis de performance
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-card py-8 px-4 shadow-2xl shadow-black/40 sm:rounded-xl sm:px-10 border border-border">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary-foreground">E-mail Corporativo</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Input 
                          placeholder="voce@aibdigital.com" 
                          className="pl-10 bg-input border-border focus-visible:ring-primary" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                      <FormLabel className="text-secondary-foreground">Senha</FormLabel>
                    </div>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <Input 
                          type="password"
                          placeholder="••••••••" 
                          className="pl-10 bg-input border-border focus-visible:ring-primary" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex flex-col gap-3 pt-2">
                <Button 
                  type="submit" 
                  onClick={() => setIsSignUp(false)}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11" 
                  disabled={isLoading}
                >
                  {isLoading && !isSignUp ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Entrar no Sistema
                </Button>

                {/* DEV HELPER BUTTON */}
                <Button 
                  type="submit" 
                  variant="outline"
                  onClick={() => setIsSignUp(true)}
                  className="w-full border-primary/20 hover:bg-primary/5 text-muted-foreground font-medium h-11" 
                  disabled={isLoading}
                >
                  {isLoading && isSignUp ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="mr-2 h-4 w-4 text-primary" />
                  )}
                  {"(Dev Helpers) Criar meu Admin"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

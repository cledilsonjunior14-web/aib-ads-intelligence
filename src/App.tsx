import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/AppLayout";

import Login from "@/pages/auth/Login";
import DashboardGeral from "@/pages/dashboard/DashboardGeral";
import Campanhas from "@/pages/dashboard/Campanhas";
import Conjuntos from "@/pages/dashboard/Conjuntos";
import Anuncios from "@/pages/dashboard/Anuncios";
import Criativos from "@/pages/dashboard/Criativos";
import InsightsIA from "@/pages/dashboard/InsightsIA";
import Configuracoes from "@/pages/dashboard/Configuracoes";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes Wrapper */}
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/" element={<DashboardGeral />} />
                  <Route path="/campanhas" element={<Campanhas />} />
                  <Route path="/conjuntos" element={<Conjuntos />} />
                  <Route path="/anuncios" element={<Anuncios />} />
                  <Route path="/criativos" element={<Criativos />} />
                  <Route path="/insights" element={<InsightsIA />} />
                </Route>
              </Route>

              {/* Admin Only Routes Wrapper */}
              <Route element={<ProtectedRoute requireAdmin />}>
                <Route element={<AppLayout />}>
                  <Route path="/configuracoes" element={<Configuracoes />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;

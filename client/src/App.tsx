import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import DataAnalysis from "./pages/DataAnalysis";
import RecordManagement from "./pages/RecordManagement";
import VirtualAssistant from "./pages/VirtualAssistant";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, BarChart3, Database, MessageSquare, Eye, LogOut } from "lucide-react";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(true);

  const navItems = [
    { label: "Visão Geral", path: "/", icon: Eye },
    { label: "Análise de Dados", path: "/analysis", icon: BarChart3 },
    { label: "Gestão de Registros", path: "/records", icon: Database },
    { label: "Assistente Virtual", path: "/assistant", icon: MessageSquare },
  ];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className={`fixed left-0 top-0 h-screen bg-blue-950 border-r-2 border-cyan-400 transition-all duration-300 z-50 ${isOpen ? "w-64" : "w-20"}`}>
      {/* Logo/Header */}
      <div className="border-b-2 border-cyan-400 p-4 flex items-center justify-between">
        {isOpen && (
          <div>
            <h1 className="text-cyan-400 font-bold text-lg">DASHBOARD</h1>
            <p className="text-xs text-gray-400">Industrial</p>
          </div>
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-cyan-400 hover:text-cyan-300 transition"
        >
          {isOpen ? "←" : "→"}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-none border-2 transition-all ${
                isActive
                  ? "bg-cyan-400 text-blue-900 border-cyan-400"
                  : "bg-blue-900 text-cyan-400 border-cyan-400 hover:bg-cyan-400 hover:text-blue-900"
              }`}
            >
              <Icon size={20} />
              {isOpen && <span className="font-bold text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="absolute bottom-0 left-0 right-0 border-t-2 border-cyan-400 p-4 space-y-2">
        {isOpen && (
          <div className="text-xs text-gray-400 truncate">
            <p className="font-bold text-cyan-400 truncate">{user?.name || "Usuário"}</p>
            <p className="truncate">{user?.email || ""}</p>
          </div>
        )}
        <Button
          onClick={handleLogout}
          className="w-full bg-red-900 text-red-300 border-2 border-red-400 hover:bg-red-400 hover:text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <LogOut size={16} />
          {isOpen && "Sair"}
        </Button>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-cyan-400" size={48} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-blue-950 flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold text-cyan-400 mb-4">Dashboard Industrial</h1>
          <p className="text-gray-300 mb-8">
            Monitore, analise e gerencie seus dados industriais com precisão técnica e assistência inteligente.
          </p>
          <a href={getLoginUrl()}>
            <Button className="bg-cyan-400 text-blue-900 hover:bg-cyan-300 font-bold px-8 py-3">
              Entrar com Manus
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <div className="ml-20 w-full">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/analysis" component={DataAnalysis} />
          <Route path="/records" component={RecordManagement} />
          <Route path="/assistant" component={VirtualAssistant} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

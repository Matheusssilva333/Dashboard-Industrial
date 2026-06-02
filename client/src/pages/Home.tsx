import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, Zap, DollarSign, Target, BarChart3 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useState } from "react";
import { motion } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [selectedChart, setSelectedChart] = useState("timeline");

  // Queries para dados
  const kpisQuery = trpc.analytics.kpis.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const timelineQuery = trpc.analytics.timeline.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const setoresQuery = trpc.analytics.porSetor.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const categoriasQuery = trpc.analytics.porCategoria.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-cyan-500" size={48} />
          <span className="text-cyan-500 font-mono text-sm animate-pulse">CARREGANDO SISTEMA...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.1),transparent_70%)]" />
        <div className="text-center max-w-lg relative z-10 glass-panel p-12 rounded-3xl border-cyan-500/20">
          <div className="mb-8 flex justify-center">
             <div className="w-20 h-20 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/30">
                <BarChart3 className="w-10 h-10 text-cyan-400" />
             </div>
          </div>
          <h1 className="text-5xl font-extrabold text-white mb-6 tracking-tight">
            Industrial <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Cloud</span>
          </h1>
          <p className="text-slate-400 mb-10 text-lg leading-relaxed">
            A próxima geração de monitoramento industrial. Performance, eficiência e dados em tempo real.
          </p>
          <a href={getLoginUrl()}>
            <Button className="btn-technical text-lg px-10 py-6">
              Acessar Terminal
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">
            VISÃO <span className="text-cyan-500">GERAL</span>
          </h1>
          <p className="text-slate-400">Bem-vindo, {user?.name || "Operador"}. Monitorando 14 ativos em tempo real.</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 p-1 rounded-lg border border-white/5">
           <div className="px-3 py-1.5 rounded-md bg-cyan-500/10 text-cyan-400 text-xs font-bold uppercase tracking-wider">Turno A</div>
           <div className="px-3 py-1.5 rounded-md text-slate-500 text-xs font-bold uppercase tracking-wider">Turno B</div>
        </div>
      </div>

      {/* KPI Cards */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Produção Total */}
        <motion.div variants={item} className="kpi-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Zap className="w-12 h-12 text-cyan-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="kpi-label">Produção Total</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
               <Zap size={14} className="text-cyan-400" />
            </div>
          </div>
          <div className="kpi-value mt-2">
            {kpisQuery.isLoading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              `${kpisQuery.data?.producaoTotal || 0}`
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <TrendingUp className="text-emerald-500" size={14} />
            <span className="text-[10px] font-bold text-emerald-500 tracking-wider">+12.5% vs ONT</span>
          </div>
        </motion.div>

        {/* Eficiência Média */}
        <motion.div variants={item} className="kpi-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Target className="w-12 h-12 text-emerald-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="kpi-label">Eficiência Média</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
               <Target size={14} className="text-emerald-400" />
            </div>
          </div>
          <div className="kpi-value mt-2">
            {kpisQuery.isLoading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              `${kpisQuery.data?.eficienciaMedia || 0}%`
            )}
          </div>
          <div className="w-full bg-white/5 h-1 rounded-full mt-4 overflow-hidden">
             <div 
               className="h-full bg-emerald-500 rounded-full" 
               style={{ width: `${kpisQuery.data?.eficienciaMedia || 0}%` }} 
             />
          </div>
        </motion.div>

        {/* Receita Total */}
        <motion.div variants={item} className="kpi-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <DollarSign className="w-12 h-12 text-amber-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="kpi-label">Receita Estimada</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
               <DollarSign size={14} className="text-amber-400" />
            </div>
          </div>
          <div className="kpi-value mt-2">
            {kpisQuery.isLoading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              `R$ ${(kpisQuery.data?.receitaTotal || 0).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`
            )}
          </div>
          <div className="text-[10px] text-slate-500 font-bold uppercase mt-2">PROJEÇÃO MENSAL</div>
        </motion.div>

        {/* Metas Cumpridas */}
        <motion.div variants={item} className="kpi-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <BarChart3 className="w-12 h-12 text-blue-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="kpi-label">Metas Atingidas</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
               <BarChart3 size={14} className="text-blue-400" />
            </div>
          </div>
          <div className="kpi-value mt-2">
            {kpisQuery.isLoading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              `${kpisQuery.data?.metaCumprida || 0}`
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Ativo</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Gráficos Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="technical-frame bg-[#0f172a]/40 border-white/5 rounded-2xl p-6 overflow-visible"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">ANÁLISE ANALÍTICA</h2>
            <p className="text-sm text-slate-400">Processamento de dados históricos e tendências.</p>
          </div>
          <div className="flex p-1 bg-white/5 rounded-xl border border-white/10 self-start">
            <button
              onClick={() => setSelectedChart("timeline")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                selectedChart === "timeline"
                  ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Timeline
            </button>
            <button
              onClick={() => setSelectedChart("setores")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                selectedChart === "setores"
                  ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Setores
            </button>
            <button
              onClick={() => setSelectedChart("categorias")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                selectedChart === "categorias"
                  ? "bg-cyan-500 text-black shadow-lg shadow-cyan-500/20"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Categorias
            </button>
          </div>
        </div>

        <div className="relative">
          {/* Gráfico de Linha/Área - Timeline */}
          {selectedChart === "timeline" && (
            <div className="animate-in fade-in duration-500">
              {timelineQuery.isLoading ? (
                <div className="flex items-center justify-center h-80">
                  <Loader2 className="animate-spin text-cyan-500" size={48} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <AreaChart data={timelineQuery.data || []}>
                    <defs>
                      <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="periodo" 
                      stroke="#475569" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#020617",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        boxShadow: "0 10px 15px -3px rgba(0,0,0,0.5)"
                      }}
                      itemStyle={{ color: "#06b6d4" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="producao"
                      stroke="#06b6d4"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorProd)"
                      name="Produção"
                    />
                    <Line
                      type="monotone"
                      dataKey="eficiencia"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={false}
                      name="Eficiência (%)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          {/* Gráfico de Barras - Setores */}
          {selectedChart === "setores" && (
            <div className="animate-in fade-in duration-500">
              {setoresQuery.isLoading ? (
                <div className="flex items-center justify-center h-80">
                  <Loader2 className="animate-spin text-cyan-500" size={48} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={setoresQuery.data || []} barGap={8}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="setor" 
                      stroke="#475569" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      dy={10}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={false}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#020617",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                      }}
                    />
                    <Bar dataKey="producao" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Produção" />
                    <Bar dataKey="eficiencia" fill="#10b981" radius={[4, 4, 0, 0]} name="Eficiência (%)" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          )}

          {/* Gráfico de Pizza - Categorias */}
          {selectedChart === "categorias" && (
            <div className="animate-in fade-in duration-500">
              {categoriasQuery.isLoading ? (
                <div className="flex items-center justify-center h-80">
                  <Loader2 className="animate-spin text-cyan-500" size={48} />
                </div>
              ) : (
                <div className="flex flex-col md:flex-row items-center justify-around h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoriasQuery.data || []}
                        dataKey="producao"
                        nameKey="categoria"
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={5}
                        stroke="none"
                      >
                        {(categoriasQuery.data || []).map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={["#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][index % 5]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#020617",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap md:flex-col gap-4 px-8">
                     {(categoriasQuery.data || []).map((entry, index) => (
                       <div key={entry.categoria} className="flex items-center gap-3">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: ["#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][index % 5] }} 
                          />
                          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{entry.categoria}</span>
                          <span className="text-xs font-mono text-cyan-500">{entry.producao}</span>
                       </div>
                     ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}


import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, ChevronRight, Filter, Search, BarChart3, Database, Calendar } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { motion } from "framer-motion";

export default function DataAnalysis() {
  const { isAuthenticated } = useAuth();
  const [page, setPage] = useState(0);
  const [filterSetor, setFilterSetor] = useState("");
  const [filterCategoria, setFilterCategoria] = useState("");
  const limit = 10;

  const registrosQuery = trpc.registros.list.useQuery(
    { limit, offset: page * limit },
    { enabled: isAuthenticated }
  );

  const setoresQuery = trpc.analytics.porSetor.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const categoriasQuery = trpc.analytics.porCategoria.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const registros = registrosQuery.data || [];

  // Filtrar registros
  const registrosFiltrados = registros.filter((r) => {
    if (filterSetor && r.setor !== filterSetor) return false;
    if (filterCategoria && r.categoria !== filterCategoria) return false;
    return true;
  }).slice(0, limit);

  const setores = Array.from(new Set((setoresQuery.data || []).map((s) => s.setor)));
  const categorias = Array.from(new Set((categoriasQuery.data || []).map((c) => c.categoria)));

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">
            ANÁLISE DE <span className="text-cyan-500">DADOS</span>
          </h1>
          <p className="text-slate-400">Motor de consulta avançada e filtragem de logs industriais.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl">
           <Search size={16} className="text-cyan-400" />
           <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Indexador Ativo</span>
        </div>
      </div>

      {/* Filtros Container */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="technical-frame bg-[#0f172a]/40 border-white/5 rounded-2xl p-6"
      >
        <div className="flex items-center gap-3 mb-6">
           <Filter size={18} className="text-cyan-500" />
           <h2 className="text-sm font-bold text-white uppercase tracking-widest">Parâmetros de Filtragem</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Domínio de Setor</label>
            <select
              value={filterSetor}
              onChange={(e) => {
                setFilterSetor(e.target.value);
                setPage(0);
              }}
              className="w-full bg-white/5 border border-white/10 text-white h-11 px-4 rounded-xl focus:outline-none focus:border-cyan-500/50 transition-all appearance-none text-sm"
            >
              <option value="" className="bg-[#020617]">Todos os Setores</option>
              {setores.map((setor) => (
                <option key={setor} value={setor} className="bg-[#020617]">
                  {setor}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Classificação</label>
            <select
              value={filterCategoria}
              onChange={(e) => {
                setFilterCategoria(e.target.value);
                setPage(0);
              }}
              className="w-full bg-white/5 border border-white/10 text-white h-11 px-4 rounded-xl focus:outline-none focus:border-cyan-500/50 transition-all appearance-none text-sm"
            >
              <option value="" className="bg-[#020617]">Todas as Categorias</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria} className="bg-[#020617]">
                  {categoria}
                </option>
              ))}
            </select>
          </div>
          <div className="hidden lg:block lg:col-span-2">
             <div className="h-full flex items-end pb-1 px-4">
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                   <div className="h-full bg-cyan-500 w-1/3 animate-pulse shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
                </div>
             </div>
          </div>
        </div>
      </motion.div>

      {/* Main Table Area */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="technical-frame bg-[#0f172a]/40 border-white/5 rounded-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <BarChart3 size={20} className="text-emerald-400" />
             </div>
             <h2 className="text-xl font-bold text-white uppercase tracking-tight">Logs de Processamento</h2>
          </div>
        </div>

        {registrosQuery.isLoading ? (
          <div className="flex items-center justify-center h-80">
            <Loader2 className="animate-spin text-cyan-500" size={48} />
          </div>
        ) : registrosFiltrados.length === 0 ? (
          <div className="text-center py-20">
            <Database className="w-12 h-12 text-slate-600 mx-auto mb-4 opacity-20" />
            <p className="text-slate-500 font-medium">Nenhum dado corresponde aos filtros aplicados.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/[0.02] border-b border-white/5">
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Domínio</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ativo</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vazão/Prod</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Eficiência</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Volume Fin.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {registrosFiltrados.map((registro) => (
                    <tr key={registro.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-2 text-sm text-white font-mono">
                            <Calendar size={14} className="text-slate-500" />
                            {new Date(registro.periodo).toLocaleDateString("pt-BR")}
                         </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-400 uppercase">
                            {registro.setor}
                         </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-300">{registro.categoria}</td>
                      <td className="px-6 py-4">
                         <div className="flex flex-col">
                            <span className="text-sm font-bold text-white font-mono">{registro.producao}</span>
                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">unidades/h</span>
                         </div>
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex flex-col items-center gap-1.5">
                            <span className={`text-sm font-bold font-mono ${registro.eficiencia > 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                               {registro.eficiencia}%
                            </span>
                            <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                               <div 
                                 className={`h-full rounded-full ${registro.eficiencia > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                                 style={{ width: `${registro.eficiencia}%` }} 
                               />
                            </div>
                         </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                         <span className="text-sm font-bold text-cyan-500 font-mono">
                            R$ {parseFloat(registro.receita.toString()).toLocaleString("pt-BR")}
                         </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-6 bg-white/[0.02] border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nível de Página</span>
                 <div className="h-6 w-8 flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20 rounded text-cyan-500 font-mono text-xs">
                    {page + 1}
                 </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="btn-technical-outline p-0 h-10 w-10 flex items-center justify-center border-white/10 text-white disabled:opacity-20"
                >
                  <ChevronLeft size={20} />
                </Button>
                <Button
                  onClick={() => setPage(page + 1)}
                  disabled={registrosFiltrados.length < limit}
                  className="btn-technical-outline p-0 h-10 w-10 flex items-center justify-center border-white/10 text-white disabled:opacity-20"
                >
                  <ChevronRight size={20} />
                </Button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}


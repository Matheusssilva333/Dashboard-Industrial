import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Plus, Trash2, Edit2, Database, Calendar, Factory, Layers, Activity, TrendingUp, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function RecordManagement() {
  const { isAuthenticated } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    producao: "",
    setor: "Manufatura",
    categoria: "Produto A",
    periodo: new Date().toISOString().split("T")[0],
    eficiencia: "",
    receita: "",
    meta: "",
    descricao: "",
  });

  const registrosQuery = trpc.registros.list.useQuery(
    { limit: 100, offset: 0 },
    { enabled: isAuthenticated }
  );

  const createMutation = trpc.registros.create.useMutation({
    onSuccess: () => {
      toast.success("Registro criado com sucesso!");
      registrosQuery.refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error("Erro ao criar registro: " + error.message);
    },
  });

  const updateMutation = trpc.registros.update.useMutation({
    onSuccess: () => {
      toast.success("Registro atualizado com sucesso!");
      registrosQuery.refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error("Erro ao atualizar registro: " + error.message);
    },
  });

  const deleteMutation = trpc.registros.delete.useMutation({
    onSuccess: () => {
      toast.success("Registro deletado com sucesso!");
      registrosQuery.refetch();
    },
    onError: (error) => {
      toast.error("Erro ao deletar registro: " + error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      producao: "",
      setor: "Manufatura",
      categoria: "Produto A",
      periodo: new Date().toISOString().split("T")[0],
      eficiencia: "",
      receita: "",
      meta: "",
      descricao: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.producao || !formData.receita) {
      toast.error("Preencha os campos obrigatórios: Produção e Receita");
      return;
    }

    const data = {
      producao: parseFloat(formData.producao),
      setor: formData.setor,
      categoria: formData.categoria,
      periodo: formData.periodo,
      eficiencia: formData.eficiencia ? parseFloat(formData.eficiencia) : 0,
      receita: parseFloat(formData.receita),
      meta: formData.meta ? parseFloat(formData.meta) : 0,
      descricao: formData.descricao,
    };

    if (editingId) {
      await updateMutation.mutateAsync({ id: editingId, ...data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (registro: any) => {
    setFormData({
      producao: registro.producao.toString(),
      setor: registro.setor,
      categoria: registro.categoria,
      periodo: new Date(registro.periodo).toISOString().split("T")[0],
      eficiencia: registro.eficiencia.toString(),
      receita: registro.receita.toString(),
      meta: registro.meta.toString(),
      descricao: registro.descricao || "",
    });
    setEditingId(registro.id);
    setShowForm(true);
  };

  const registros = registrosQuery.data || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">
            GESTÃO DE <span className="text-cyan-500">REGISTROS</span>
          </h1>
          <p className="text-slate-400">Administração de fluxos de dados e ativos industriais.</p>
        </div>
        <Button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          className={`btn-technical flex items-center gap-2 h-12 px-8 ${showForm ? "from-red-600 to-red-800" : ""}`}
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          {showForm ? "Fechar Formulário" : "Novo Registro"}
        </Button>
      </div>

      {/* Formulário */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="technical-frame bg-[#0f172a]/40 border-cyan-500/20 p-8 rounded-2xl">
              <div className="flex items-center gap-3 mb-8">
                 <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                    <Database size={20} className="text-cyan-400" />
                 </div>
                 <h2 className="text-2xl font-bold text-white uppercase tracking-tight">
                    {editingId ? "Editar Ativo" : "Novo Ativo Industrial"}
                 </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {/* Produção */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Activity size={14} className="text-cyan-500" /> Produção Nominal *
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.producao}
                      onChange={(e) =>
                        setFormData({ ...formData, producao: e.target.value })
                      }
                      className="bg-white/5 border-white/10 text-white h-12 focus:border-cyan-500/50 transition-all font-mono"
                      placeholder="0.00"
                      required
                    />
                  </div>

                  {/* Setor */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Factory size={14} className="text-cyan-500" /> Setor Operacional
                    </label>
                    <select
                      value={formData.setor}
                      onChange={(e) =>
                        setFormData({ ...formData, setor: e.target.value })
                      }
                      className="w-full bg-white/5 border border-white/10 text-white h-12 px-4 rounded-md focus:outline-none focus:border-cyan-500/50 transition-all appearance-none"
                    >
                      <option className="bg-[#020617]">Manufatura</option>
                      <option className="bg-[#020617]">Energia</option>
                      <option className="bg-[#020617]">Logística</option>
                      <option className="bg-[#020617]">Outro</option>
                    </select>
                  </div>

                  {/* Categoria */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Layers size={14} className="text-cyan-500" /> Categoria de Ativo
                    </label>
                    <select
                      value={formData.categoria}
                      onChange={(e) =>
                        setFormData({ ...formData, categoria: e.target.value })
                      }
                      className="w-full bg-white/5 border border-white/10 text-white h-12 px-4 rounded-md focus:outline-none focus:border-cyan-500/50 transition-all appearance-none"
                    >
                      <option className="bg-[#020617]">Produto A</option>
                      <option className="bg-[#020617]">Produto B</option>
                      <option className="bg-[#020617]">Energia Solar</option>
                      <option className="bg-[#020617]">Distribuição</option>
                    </select>
                  </div>

                  {/* Período */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Calendar size={14} className="text-cyan-500" /> Data de Referência
                    </label>
                    <Input
                      type="date"
                      value={formData.periodo}
                      onChange={(e) =>
                        setFormData({ ...formData, periodo: e.target.value })
                      }
                      className="bg-white/5 border-white/10 text-white h-12 focus:border-cyan-500/50 transition-all"
                    />
                  </div>

                  {/* Eficiência */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <TrendingUp size={14} className="text-emerald-500" /> Eficiência (%)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.eficiencia}
                      onChange={(e) =>
                        setFormData({ ...formData, eficiencia: e.target.value })
                      }
                      className="bg-white/5 border-white/10 text-white h-12 focus:border-cyan-500/50 transition-all font-mono"
                      placeholder="0.00"
                    />
                  </div>

                  {/* Receita */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <span className="text-cyan-500">$</span> Receita Bruta *
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.receita}
                      onChange={(e) =>
                        setFormData({ ...formData, receita: e.target.value })
                      }
                      className="bg-white/5 border-white/10 text-white h-12 focus:border-cyan-500/50 transition-all font-mono"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Observações Técnicas
                  </label>
                  <textarea
                    value={formData.descricao}
                    onChange={(e) =>
                      setFormData({ ...formData, descricao: e.target.value })
                    }
                    className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-md h-32 focus:outline-none focus:border-cyan-500/50 transition-all resize-none"
                    placeholder="Detalhes adicionais sobre o registro..."
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="btn-technical px-10 h-12"
                  >
                    {createMutation.isPending || updateMutation.isPending ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      "Confirmar Registro"
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={resetForm}
                    className="btn-technical-outline px-10 h-12 border-white/20 text-white hover:bg-white/5"
                  >
                    Descartar
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lista de Registros */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="technical-frame bg-[#0f172a]/40 border-white/5 rounded-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white uppercase tracking-tight">Logs do Sistema</h2>
          <div className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-bold text-cyan-500 uppercase">
             {registros.length} Registros Ativos
          </div>
        </div>

        {registrosQuery.isLoading ? (
          <div className="flex items-center justify-center h-80">
            <Loader2 className="animate-spin text-cyan-500" size={48} />
          </div>
        ) : registros.length === 0 ? (
          <div className="text-center py-20">
            <Database className="w-12 h-12 text-slate-600 mx-auto mb-4 opacity-20" />
            <p className="text-slate-500 font-medium">Nenhum dado processado no momento.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/[0.02] border-b border-white/5">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Timestamp</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Setor</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Categoria</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Produção</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Receita</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Controles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {registros.map((registro) => (
                  <tr key={registro.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                       <div className="flex flex-col">
                          <span className="text-sm text-white font-medium font-mono">
                            {new Date(registro.periodo).toLocaleDateString("pt-BR")}
                          </span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="px-2 py-1 rounded bg-cyan-500/10 text-cyan-400 text-[10px] font-bold uppercase border border-cyan-500/20">
                          {registro.setor}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{registro.categoria}</td>
                    <td className="px-6 py-4 font-mono text-sm text-white">{registro.producao}</td>
                    <td className="px-6 py-4 font-mono text-sm text-cyan-500">
                       R$ {parseFloat(registro.receita.toString()).toLocaleString("pt-BR")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(registro)}
                          className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors border border-blue-500/20"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("Deseja realmente remover este registro do sistema?")) {
                              deleteMutation.mutate({ id: registro.id });
                            }
                          }}
                          className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors border border-red-500/20"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}


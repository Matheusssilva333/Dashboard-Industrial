import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Trash2, Bot, User, Sparkles, MessageSquare, Terminal } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { Streamdown } from "streamdown";
import { motion, AnimatePresence } from "framer-motion";

export default function VirtualAssistant() {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string | any }>>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const chatMutation = trpc.assistant.chat.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.message },
        ]);
      }
      setIsLoading(false);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Desculpe, ocorreu um erro ao processar sua pergunta.",
        },
      ]);
      setIsLoading(false);
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim()) return;

    // Adicionar mensagem do usuário
    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    setIsLoading(true);

    // Enviar para o assistente
    await chatMutation.mutateAsync({
      message: userMessage,
      history: messages,
    });
  };

  const clearChat = () => {
    if (confirm("Tem certeza que deseja limpar o histórico?")) {
      setMessages([]);
    }
  };

  const suggestedQuestions = [
    "Qual foi a produção total este mês?",
    "Quais setores tiveram melhor desempenho?",
    "Qual é a eficiência média atual?",
    "Quantas metas foram cumpridas?",
    "Qual categoria gerou mais receita?",
  ];

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">
            ASSISTENTE <span className="text-cyan-500">INTELIGENTE</span>
          </h1>
          <p className="text-slate-400">Motor de processamento de linguagem natural para análise industrial.</p>
        </div>
        {messages.length > 0 && (
          <Button
            onClick={clearChat}
            className="btn-technical-outline border-red-500/30 text-red-400 hover:bg-red-500/10 h-10 px-4 flex items-center gap-2"
          >
            <Trash2 size={16} /> Limpar Terminal
          </Button>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        {/* Chat Window */}
        <div className="flex-1 flex flex-col technical-frame bg-[#0f172a]/40 border-white/5 rounded-2xl min-h-0">
           {/* Terminal Header */}
           <div className="px-6 py-3 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                 </div>
                 <div className="h-4 w-[1px] bg-white/10 mx-2" />
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Terminal size={12} /> manus_engine_v3.log
                 </span>
              </div>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                 <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest">Online</span>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
              <AnimatePresence initial={false}>
                {messages.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto"
                  >
                    <div className="w-20 h-20 rounded-3xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/30 mb-8 animate-bounce">
                       <Bot size={40} className="text-cyan-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Núcleo de Inteligência</h2>
                    <p className="text-slate-400 mb-8 leading-relaxed">
                      Sincronizado com os dados da planta industrial. Pronto para fornecer insights sobre produção, eficiência e metas financeiras.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                       <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Análise de Ativos</div>
                       <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Projeção Financeira</div>
                       <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Otimização de Fluxo</div>
                    </div>
                  </motion.div>
                ) : (
                  messages.map((message, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: message.role === "user" ? 20 : -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex gap-4 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center border shadow-lg ${
                        message.role === "user" 
                          ? "bg-blue-600 border-blue-400/50 text-white" 
                          : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                      }`}>
                        {message.role === "user" ? <User size={20} /> : <Sparkles size={20} />}
                      </div>
                      <div className={`max-w-[80%] px-5 py-4 rounded-2xl border text-sm leading-relaxed ${
                        message.role === "user"
                          ? "bg-blue-600/90 border-blue-400/30 text-white rounded-tr-none"
                          : "bg-white/5 border-white/10 text-slate-200 rounded-tl-none"
                      }`}>
                        {message.role === "assistant" ? (
                          <div className="prose prose-invert prose-sm max-w-none">
                             <Streamdown>{message.content}</Streamdown>
                          </div>
                        ) : (
                          <p className="font-medium">{message.content}</p>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                    <Loader2 className="animate-spin text-cyan-400" size={20} />
                  </div>
                  <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl rounded-tl-none">
                     <div className="flex gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                     </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
           </div>

           {/* Input Container */}
           <div className="p-6 border-t border-white/5">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                 <div className="relative flex-1">
                    <Input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Consultar motor de inteligência..."
                      className="bg-white/5 border-white/10 text-white h-14 pl-5 pr-12 focus:border-cyan-500/50 transition-all rounded-xl"
                      disabled={isLoading}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600">
                       <MessageSquare size={20} />
                    </div>
                 </div>
                 <Button
                   type="submit"
                   disabled={isLoading || !input.trim()}
                   className="btn-technical h-14 w-14 p-0 flex items-center justify-center shrink-0"
                 >
                   {isLoading ? (
                     <Loader2 className="animate-spin" size={24} />
                   ) : (
                     <Send size={24} />
                   )}
                 </Button>
              </form>
           </div>
        </div>

        {/* Sidebar Suggestions */}
        {messages.length === 0 && (
          <div className="lg:w-80 flex flex-col gap-4">
             <div className="glass-panel p-6 rounded-2xl border-white/5">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                   <Sparkles size={16} className="text-cyan-500" /> Consultas Rápidas
                </h3>
                <div className="space-y-2">
                   {suggestedQuestions.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => setInput(question)}
                      className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all text-xs text-slate-400 hover:text-cyan-400 group"
                    >
                      {question}
                    </button>
                  ))}
                </div>
             </div>
             <div className="glass-panel p-6 rounded-2xl border-white/5 bg-gradient-to-br from-cyan-500/5 to-transparent">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Segurança de Dados</h3>
                <p className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-wider">
                  Todas as consultas são criptografadas e processadas localmente para garantir a integridade da operação industrial.
                </p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}


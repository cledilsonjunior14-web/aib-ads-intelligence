import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Bot, User, Check, CheckCheck, MessageSquareOff, Settings2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { useAgentStore } from "@/stores/agentStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useExecutionStore } from "@/stores/executionStore";
import { useUiStore } from "@/stores/uiStore";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  isProcessing?: boolean;
}

export default function TerminalPage() {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { activeChatAgentId: activeAgentId, setActiveChatAgentId: setActiveAgentId } = useUiStore();
  const [conversations, setConversations] = useState<Record<number, ChatMessage[]>>({});
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { agents, incrementAgentExecution } = useAgentStore();
  const apiKeys = useSettingsStore((state) => state.apiKeys);
  const addExecution = useExecutionStore((state) => state.addExecution);

  const activeAgent = agents.find((a) => a.id === activeAgentId);
  const currentChat = activeAgentId ? (conversations[activeAgentId] || []) : [];

  // Initialize selected agent
  useEffect(() => {
    if (!activeAgentId && agents.length > 0) {
      setActiveAgentId(agents[0].id);
    }
  }, [agents, activeAgentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentChat]);

  const addMessage = (agentId: number, msg: Omit<ChatMessage, "id" | "timestamp">) => {
    const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    setConversations((prev) => ({
      ...prev,
      [agentId]: [
        ...(prev[agentId] || []),
        { id: crypto.randomUUID(), ...msg, timestamp: now },
      ],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing || !activeAgentId || !activeAgent) return;

    const userMessage = input.trim();
    setInput("");
    addMessage(activeAgentId, { role: "user", content: userMessage });
    setIsProcessing(true);

    const openrouterKey = apiKeys.find((k) => k.service === "openrouter")?.key;
    const claudeKey = apiKeys.find((k) => k.service === "anthropic")?.key;

    if (!openrouterKey && !claudeKey) {
      addMessage(activeAgentId, { 
        role: "system", 
        content: "API Key não encontrada (OpenRouter ou Anthropic). Por favor, adicione-a no menu Settings." 
      });
      setIsProcessing(false);
      return;
    }

    const startTime = Date.now();

    try {
      // Show processing bubble
      const processingId = crypto.randomUUID();
      const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      setConversations((prev) => ({
        ...prev,
        [activeAgentId]: [
          ...(prev[activeAgentId] || []),
          { id: processingId, role: "assistant", content: "...", timestamp: now, isProcessing: true },
        ],
      }));

      let text = "No response.";

      if (openrouterKey) {
        const openai = new OpenAI({
          baseURL: "https://openrouter.ai/api/v1",
          apiKey: openrouterKey,
          dangerouslyAllowBrowser: true,
        });

        const completion = await openai.chat.completions.create({
          model: "openrouter/free",
          temperature: 0.5,
          messages: [
            { role: "system", content: activeAgent.prompt },
            { role: "user", content: userMessage }
          ],
        });
        
        text = completion.choices[0]?.message?.content || "No text output.";
      } else if (claudeKey) {
        const anthropic = new Anthropic({
          apiKey: claudeKey,
          dangerouslyAllowBrowser: true,
        });

        const response = await anthropic.messages.create({
          model: "claude-3-haiku-20240307",
          max_tokens: 1024,
          temperature: 0.2,
          system: activeAgent.prompt,
          messages: [{ role: "user", content: userMessage }],
        });

        text = response.content[0].type === "text" ? response.content[0].text : "No response.";
      }
      
      // Replace processing bubble with actual response
      setConversations((prev) => ({
        ...prev,
        [activeAgentId]: prev[activeAgentId].map(msg => 
          msg.id === processingId ? { ...msg, content: text, isProcessing: false } : msg
        ),
      }));

      const durationSecs = ((Date.now() - startTime) / 1000).toFixed(1) + "s";
      incrementAgentExecution(activeAgentId);
      addExecution({
        agent: activeAgent.name,
        command: userMessage,
        status: "success",
        time: "Agora",
        duration: durationSecs,
      });

    } catch (err: any) {
      // Remove processing bubble and show error
      setConversations((prev) => ({
        ...prev,
        [activeAgentId]: prev[activeAgentId].filter(msg => !msg.isProcessing),
      }));
      
      addMessage(activeAgentId, { 
        role: "system", 
        content: `Error: ${err.message || "Unknown error occurred"}` 
      });
      
      addExecution({
        agent: activeAgent.name,
        command: userMessage,
        status: "error",
        time: "Agora",
        duration: "-",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-background">
      {/* Sidebar: Agents (Contacts) */}
      <div className="w-80 border-r border-border bg-sidebar shrink-0 flex flex-col">
        <div className="p-4 border-b border-border bg-sidebar shrink-0 h-14 flex items-center">
          <h2 className="font-semibold text-foreground tracking-tight">Chats Integrados</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1">
          {agents.map((agent) => {
            const isActive = activeAgentId === agent.id;
            const lastMsg = conversations[agent.id]?.slice(-1)[0];
            
            return (
              <button
                key={agent.id}
                onClick={() => setActiveAgentId(agent.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                  isActive ? "bg-primary/10 hover:bg-primary/15" : "hover:bg-muted"
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-primary/20 flex shrink-0 items-center justify-center">
                  <Bot className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="font-medium text-sm text-foreground truncate block">{agent.name}</span>
                    <span className="text-[10px] text-muted-foreground shrink-0 pl-2">
                      {lastMsg?.timestamp || ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {lastMsg?.role === "user" && <CheckCheck className="w-3 h-3 text-muted-foreground" />}
                    <span className={`text-xs truncate block ${isActive ? "text-primary/70" : "text-muted-foreground"}`}>
                      {lastMsg ? lastMsg.content : agent.role}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Chat Area */}
      {activeAgent ? (
        <div className="flex-1 flex flex-col bg-muted/20">
          {/* Header */}
          <div className="h-14 bg-card border-b border-border flex items-center px-4 justify-between shrink-0 shadow-sm z-10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex shrink-0 items-center justify-center cursor-pointer border border-primary/20">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-foreground text-sm leading-tight text-left">
                  {activeAgent.name}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isProcessing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                  {isProcessing ? "Processando requisição..." : "Conectado"}
                </span>
              </div>
            </div>
            <button className="p-2 text-muted-foreground hover:bg-muted hover:text-foreground rounded-md transition-colors">
              <Settings2 className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {currentChat.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <div className="bg-card border border-border rounded-xl p-6 text-center max-w-sm shadow-sm flex flex-col items-center">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                    <Bot className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-medium text-foreground mb-1">Agente Inicializado</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sua conexão segura com <strong>{activeAgent.name}</strong> está pronta. Os parâmetros de sistema já foram injetados.
                  </p>
                </div>
              </div>
            )}
            
            {currentChat.map((msg, index) => {
              const prevMsg = currentChat[index - 1];
              const showTail = prevMsg?.role !== msg.role;
              
              if (msg.role === "system") {
                return (
                  <div key={msg.id} className="flex justify-center my-4">
                    <span className="bg-destructive/10 text-destructive border border-destructive/20 text-xs px-3 py-1.5 rounded-md font-medium text-center shadow-sm">
                      {msg.content}
                    </span>
                  </div>
                );
              }
              
              const isUser = msg.role === "user";
              
              return (
                <div key={msg.id} className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
                  <div 
                    className={`relative max-w-[85%] md:max-w-[70%] px-4 py-2.5 text-sm shadow-sm ${
                      isUser 
                        ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm" 
                        : "bg-card text-card-foreground border border-border rounded-2xl rounded-tl-sm"
                    }`}
                  >
                    {msg.isProcessing ? (
                      <div className="flex gap-1.5 items-center h-5 px-1 opacity-70">
                         <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                         <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                         <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></span>
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </div>
                    )}
                    
                    <div className={`flex items-center justify-end gap-1.5 mt-1.5 -mb-0.5 ${isUser ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                      <span className="text-[10px] leading-none font-medium">{msg.timestamp}</span>
                      {isUser && <CheckCheck className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} className="h-4" />
          </div>

          {/* Chat Input */}
          <div className="bg-card border-t border-border p-4 flex gap-3 items-end shadow-sm z-10 shrink-0">
            <div className="bg-input rounded-xl border border-border flex-1 flex min-h-[44px] focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                disabled={isProcessing}
                placeholder={isProcessing ? "Aguardando processamento do agente..." : "Envie instruções para o seu agente..."}
                className="w-full bg-transparent text-foreground text-sm px-4 py-3 outline-none disabled:opacity-50 placeholder:text-muted-foreground"
                autoFocus
              />
            </div>
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || isProcessing}
              className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all ${
                input.trim() && !isProcessing 
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow" 
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-muted/20 border-l border-border">
          <MessageSquareOff className="w-16 h-16 text-muted-foreground/30 mb-5" />
          <h2 className="text-xl font-semibold text-foreground mb-2">Workspace Integrado</h2>
          <p className="text-sm text-muted-foreground text-center max-w-xs">
            Selecione uma IA no painel lateral para iniciar a interface de transmissão.
          </p>
        </div>
      )}
    </div>
  );
}

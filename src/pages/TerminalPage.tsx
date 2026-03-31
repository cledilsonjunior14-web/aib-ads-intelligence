import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Circle, ChevronRight, Copy, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TerminalLine {
  id: number;
  type: "input" | "output" | "error" | "info" | "success";
  content: string;
  timestamp: string;
}

const initialLines: TerminalLine[] = [
  { id: 1, type: "info", content: "AIB Agents OS Terminal v1.0.0", timestamp: "10:00:00" },
  { id: 2, type: "info", content: "Connected to local bridge • Claude Code ready", timestamp: "10:00:00" },
  { id: 3, type: "input", content: "claude /analyze src/api/routes.ts", timestamp: "10:01:23" },
  { id: 4, type: "output", content: "Analyzing file... Found 3 potential issues:", timestamp: "10:01:25" },
  { id: 5, type: "output", content: "  ⚠ Line 42: Unhandled promise rejection in fetchUsers()", timestamp: "10:01:25" },
  { id: 6, type: "output", content: "  ⚠ Line 87: Missing input validation on POST /users", timestamp: "10:01:25" },
  { id: 7, type: "error", content: "  ✗ Line 123: SQL injection vulnerability in query builder", timestamp: "10:01:25" },
  { id: 8, type: "success", content: "Analysis complete. 2 warnings, 1 critical issue.", timestamp: "10:01:26" },
  { id: 9, type: "input", content: "claude /fix src/api/routes.ts --line 123", timestamp: "10:02:10" },
  { id: 10, type: "output", content: "Fixing SQL injection on line 123...", timestamp: "10:02:11" },
  { id: 11, type: "success", content: "✓ Fixed. Parameterized query applied. File saved.", timestamp: "10:02:14" },
];

const colorMap: Record<TerminalLine["type"], string> = {
  input: "text-terminal-blue",
  output: "text-foreground",
  error: "text-terminal-red",
  info: "text-muted-foreground",
  success: "text-terminal-green",
};

export default function TerminalPage() {
  const { t } = useTranslation();
  const [lines, setLines] = useState<TerminalLine[]>(initialLines);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const now = new Date().toLocaleTimeString("en-US", { hour12: false });
    const newLine: TerminalLine = {
      id: lines.length + 1,
      type: "input",
      content: input,
      timestamp: now,
    };

    setLines((prev) => [...prev, newLine]);

    // Simulate response
    setTimeout(() => {
      setLines((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          type: "output",
          content: `Processing: ${input}`,
          timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
        },
        {
          id: prev.length + 2,
          type: "success",
          content: "✓ Command executed successfully.",
          timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
        },
      ]);
    }, 800);

    setInput("");
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-10 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Circle className="w-2.5 h-2.5 fill-terminal-red text-terminal-red" />
            <Circle className="w-2.5 h-2.5 fill-terminal-yellow text-terminal-yellow" />
            <Circle className="w-2.5 h-2.5 fill-terminal-green text-terminal-green" />
          </div>
          <span className="text-xs text-muted-foreground font-mono ml-2">terminal — bash — 80×24</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="text-muted-foreground hover:text-foreground transition-colors p-1">
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setLines(initialLines.slice(0, 2))}
            className="text-muted-foreground hover:text-foreground transition-colors p-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div
        className="flex-1 bg-terminal-bg p-4 overflow-auto font-mono text-sm cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {lines.map((line) => (
          <motion.div
            key={line.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex items-start gap-2 py-0.5 ${colorMap[line.type]}`}
          >
            <span className="text-muted-foreground text-[10px] min-w-[60px] mt-0.5 select-none">
              {line.timestamp}
            </span>
            {line.type === "input" && <ChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />}
            <span className="whitespace-pre-wrap">{line.content}</span>
          </motion.div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 px-4 py-2 bg-terminal-bg border-t border-border shrink-0">
        <ChevronRight className="w-4 h-4 text-primary shrink-0" />
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("terminal.placeholder")}
          className="flex-1 bg-transparent text-foreground text-sm font-mono outline-none placeholder:text-muted-foreground"
          autoFocus
        />
        <span className="terminal-cursor text-primary text-sm">▊</span>
      </form>
    </div>
  );
}

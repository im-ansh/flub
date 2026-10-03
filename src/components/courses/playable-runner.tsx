"use client";

import { useState, useRef, useEffect } from "react";
import { Play, RotateCcw, Maximize2, Minimize2, Terminal, Code2, Eye, Sparkles, Check, Copy } from "lucide-react";
import type { CoursePlayable } from "@/store/app-store";

interface PlayableRunnerProps {
  playable: CoursePlayable;
  onClose?: () => void;
}

export function PlayableRunner({ playable, onClose }: PlayableRunnerProps) {
  const [code, setCode] = useState(playable.code || "");
  const [activeView, setActiveView] = useState<"split" | "preview" | "code">("split");
  const [logs, setLogs] = useState<string[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCode(playable.code || "");
    setLogs([]);
  }, [playable]);

  const runCode = () => {
    setIsRunning(true);
    setLogs([]);

    if (playable.language === "html" || !playable.language) {
      const fullDoc = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                margin: 0;
                padding: 16px;
                color: #e4e4e7;
                background-color: #09090b;
                box-sizing: border-box;
              }
              button {
                cursor: pointer;
              }
            </style>
          </head>
          <body>
            ${code}
            <script>
              const sendLog = (type, args) => {
                const message = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
                window.parent.postMessage({ type: 'CONSOLE_LOG', level: type, message }, '*');
              };
              console.log = (...args) => sendLog('log', args);
              console.warn = (...args) => sendLog('warn', args);
              console.error = (...args) => sendLog('error', args);
              window.onerror = (msg, url, line) => {
                sendLog('error', [msg + ' (line ' + line + ')']);
                return false;
              };
            </script>
          </body>
        </html>
      `;

      if (iframeRef.current) {
        iframeRef.current.srcdoc = fullDoc;
      }
    } else if (playable.language === "javascript") {
      const scriptDoc = `
        <!DOCTYPE html>
        <html>
          <body>
            <script>
              const sendLog = (type, args) => {
                const message = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
                window.parent.postMessage({ type: 'CONSOLE_LOG', level: type, message }, '*');
              };
              console.log = (...args) => sendLog('log', args);
              console.warn = (...args) => sendLog('warn', args);
              console.error = (...args) => sendLog('error', args);
              try {
                const res = (function() {
                  ${code}
                })();
                if (res !== undefined) console.log(res);
              } catch (err) {
                console.error(String(err));
              }
            </script>
          </body>
        </html>
      `;
      if (iframeRef.current) {
        iframeRef.current.srcdoc = scriptDoc;
      }
    } else if (playable.language === "python") {
      const pyDoc = `
        <!DOCTYPE html>
        <html>
          <script src="https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js"></script>
          <body style="background:#09090b;color:#e4e4e7;font-family:monospace;padding:16px;">
            <div id="status">Loading Python runtime...</div>
            <script>
              async function main() {
                const sendLog = (msg) => {
                  window.parent.postMessage({ type: 'CONSOLE_LOG', level: 'log', message: msg }, '*');
                };
                try {
                  const pyodide = await loadPyodide();
                  document.getElementById('status').innerText = 'Running Python code...';
                  pyodide.setStdout({ batched: (str) => sendLog(str) });
                  pyodide.setStderr({ batched: (str) => sendLog('[ERR] ' + str) });
                  const res = await pyodide.runPythonAsync(${JSON.stringify(code)});
                  if (res !== undefined) sendLog(String(res));
                  document.getElementById('status').style.display = 'none';
                } catch (e) {
                  sendLog('[Error] ' + String(e));
                  document.getElementById('status').innerText = 'Error: ' + String(e);
                }
              }
              main();
            </script>
          </body>
        </html>
      `;
      if (iframeRef.current) {
        iframeRef.current.srcdoc = pyDoc;
      }
    }

    setTimeout(() => setIsRunning(false), 400);
  };

  useEffect(() => {
    runCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleMsg = (e: MessageEvent) => {
      if (e.data?.type === "CONSOLE_LOG") {
        setLogs((prev) => [...prev.slice(-49), e.data.message]);
      }
    };
    window.addEventListener("message", handleMsg);
    return () => window.removeEventListener("message", handleMsg);
  }, []);

  const handleReset = () => {
    setCode(playable.code || "");
    setLogs([]);
    setTimeout(runCode, 50);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col bg-background border border-border rounded-xl overflow-hidden shadow-2xl transition-all ${
        isFullscreen ? "fixed inset-2 z-50 h-[calc(100vh-16px)]" : "w-full h-[620px]"
      }`}
    >
      {/* Top Toolbar */}
      <div className="h-12 bg-card/90 border-b border-border px-4 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Playable Element</span>
          </div>
          <span className="font-semibold text-xs text-foreground truncate max-w-xs">{playable.title}</span>
          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
            {playable.language || "html"}
          </span>
        </div>

        {/* View mode toggle & Actions */}
        <div className="flex items-center gap-2">
          {/* View Toggles */}
          <div className="hidden sm:flex items-center bg-muted/80 rounded-lg p-0.5 border border-border/50/50">
            <button
              onClick={() => setActiveView("split")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                activeView === "split" ? "bg-accent text-white shadow-sm" : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setActiveView("code")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                activeView === "code" ? "bg-accent text-white shadow-sm" : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              <Code2 className="w-3 h-3" /> Code
            </button>
            <button
              onClick={() => setActiveView("preview")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                activeView === "preview" ? "bg-accent text-white shadow-sm" : "text-muted-foreground hover:text-foreground/90"
              }`}
            >
              <Eye className="w-3 h-3" /> Preview
            </button>
          </div>

          {/* Run Button */}
          <button
            onClick={runCode}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Run</span>
          </button>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            title="Reset code"
            className="p-1.5 text-muted-foreground hover:text-foreground/90 hover:bg-muted rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            title="Copy code"
            className="p-1.5 text-muted-foreground hover:text-foreground/90 hover:bg-muted rounded-md transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            className="p-1.5 text-muted-foreground hover:text-foreground/90 hover:bg-muted rounded-md transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Editor & Preview Body */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-background">
        {/* Code Editor Pane */}
        {(activeView === "split" || activeView === "code") && (
          <div className={`flex flex-col border-b md:border-b-0 md:border-r border-border ${
            activeView === "split" ? "w-full md:w-1/2 h-1/2 md:h-full" : "w-full h-full"
          }`}>
            <div className="h-7 bg-card/60 px-3 flex items-center justify-between text-[11px] font-mono text-muted-foreground border-b border-border/80">
              <span className="flex items-center gap-1.5">
                <Code2 className="w-3 h-3 text-emerald-400" /> Editor
              </span>
              <span className="text-[10px] text-muted-foreground">Live Editable</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 w-full bg-background p-4 font-mono text-xs text-foreground/90 leading-relaxed resize-none focus:outline-none focus:ring-0 selection:bg-emerald-500/30 overflow-y-auto"
              spellCheck={false}
              placeholder="Write your interactive code here..."
            />
          </div>
        )}

        {/* Live Preview & Console Pane */}
        {(activeView === "split" || activeView === "preview") && (
          <div className={`flex flex-col ${
            activeView === "split" ? "w-full md:w-1/2 h-1/2 md:h-full" : "w-full h-full"
          }`}>
            {/* Live Interactive Preview */}
            <div className="flex-1 flex flex-col min-h-0 relative bg-card/40">
              <div className="h-7 bg-card/60 px-3 flex items-center justify-between text-[11px] font-mono text-muted-foreground border-b border-border/80 shrink-0">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <Eye className="w-3 h-3" /> Live Sandbox
                </span>
                <span className="text-[10px] text-muted-foreground">Interactive Canvas</span>
              </div>
              <iframe
                ref={iframeRef}
                title="Playable Sandbox"
                sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
                className="w-full flex-1 border-0 bg-card"
              />
            </div>

            {/* Console Output Drawer */}
            <div className="h-32 border-t border-border bg-background flex flex-col shrink-0">
              <div className="h-6 bg-card/80 px-3 flex items-center justify-between text-[10px] font-mono text-muted-foreground shrink-0">
                <span className="flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-amber-400" /> Console Logs ({logs.length})
                </span>
                {logs.length > 0 && (
                  <button onClick={() => setLogs([])} className="hover:text-foreground/90 text-[10px]">
                    Clear
                  </button>
                )}
              </div>
              <div className="flex-1 p-2.5 overflow-y-auto font-mono text-[11px] space-y-1 scrollbar-thin text-foreground/80">
                {logs.length === 0 ? (
                  <div className="text-zinc-600 italic">No output yet. Run your code or interact with the preview.</div>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className="leading-tight flex items-start gap-1">
                      <span className="text-muted-foreground select-none">&gt;</span>
                      <span className={log.includes("[ERR]") || log.includes("[Error]") ? "text-red-400" : "text-foreground/80"}>
                        {log}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

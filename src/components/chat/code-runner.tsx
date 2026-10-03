"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Code2, Loader2, Check } from "lucide-react";
import posthog from 'posthog-js';

interface CodeRunnerProps {
  code: string;
  language: string;
}

export function CodeRunner({ code, language }: CodeRunnerProps) {
  const [output, setOutput] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const runCode = () => {
    setIsRunning(true);
    setOutput(null);
    posthog.capture('code_snippet_executed', { language });

    if (language.toLowerCase() === "javascript" || language.toLowerCase() === "js") {
      const html = `
        <html>
          <body>
            <script>
              const originalLog = console.log;
              const originalError = console.error;
              let output = [];
              
              console.log = (...args) => {
                output.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
              };
              console.error = (...args) => {
                output.push('[ERROR] ' + args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
              };

              window.addEventListener('message', (e) => {
                if (e.data.type === 'EXECUTE') {
                  try {
                    const result = eval(e.data.code);
                    if (result !== undefined && output.length === 0) {
                      output.push(String(result));
                    }
                    window.parent.postMessage({ type: 'RESULT', output: output.join('\\n') || '(no output)' }, '*');
                  } catch (err) {
                    window.parent.postMessage({ type: 'RESULT', output: String(err) }, '*');
                  }
                }
              });
            </script>
          </body>
        </html>
      `;

      if (iframeRef.current) {
        iframeRef.current.srcdoc = html;
        iframeRef.current.onload = () => {
          iframeRef.current?.contentWindow?.postMessage({ type: 'EXECUTE', code }, '*');
        };
      }
    } else if (language.toLowerCase() === "python" || language.toLowerCase() === "py") {
      // Basic pyodide via CDN in iframe
      const html = `
        <html>
          <script src="https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js"></script>
          <body>
            <script>
              async function main() {
                try {
                  let pyodide = await loadPyodide();
                  let output = [];
                  pyodide.setStdout({ batched: (str) => output.push(str) });
                  pyodide.setStderr({ batched: (str) => output.push('[ERROR] ' + str) });
                  
                  window.addEventListener('message', async (e) => {
                    if (e.data.type === 'EXECUTE') {
                      try {
                        let res = await pyodide.runPythonAsync(e.data.code);
                        if (res !== undefined && output.length === 0) output.push(String(res));
                        window.parent.postMessage({ type: 'RESULT', output: output.join('\\n') || '(no output)' }, '*');
                      } catch (err) {
                        window.parent.postMessage({ type: 'RESULT', output: String(err) }, '*');
                      }
                    }
                  });
                  window.parent.postMessage({ type: 'READY' }, '*');
                } catch (err) {
                  window.parent.postMessage({ type: 'RESULT', output: String(err) }, '*');
                }
              }
              main();
            </script>
          </body>
        </html>
      `;
      if (iframeRef.current) {
        iframeRef.current.srcdoc = html;
        // The message listener below handles READY
      }
    } else {
      setIsRunning(false);
      setOutput(`Execution for language '${language}' is not supported yet.`);
    }
  };

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data.type === 'RESULT') {
        setOutput(e.data.output);
        setIsRunning(false);
      } else if (e.data.type === 'READY' && isRunning) {
        iframeRef.current?.contentWindow?.postMessage({ type: 'EXECUTE', code }, '*');
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [code, isRunning]);

  return (
    <div className="mt-2 rounded-lg border border-border bg-[#0a0a0a] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#111] border-b border-border">
        <div className="flex items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">{language} Snippet</span>
        </div>
        <button 
          onClick={runCode}
          disabled={isRunning || (language !== "javascript" && language !== "js" && language !== "python" && language !== "py")}
          className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 rounded text-[10px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
        >
          {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
          Run
        </button>
      </div>
      
      <div className="p-3 overflow-x-auto">
        <pre className="text-xs font-mono text-foreground/80 leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>

      {output !== null && (
        <div className="border-t border-border bg-[#050505] p-3 animate-in fade-in slide-in-from-top-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Output</div>
          <pre className="text-xs font-mono text-emerald-400 whitespace-pre-wrap">{output}</pre>
        </div>
      )}

      {/* Hidden iframe for execution */}
      <iframe ref={iframeRef} sandbox="allow-scripts" className="hidden" />
    </div>
  );
}

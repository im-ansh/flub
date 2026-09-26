"use client";

import React, { useState, useEffect } from "react";
import { X, Play, Copy, Check, Sparkles, Plus, Calculator, Code } from "lucide-react";
import katex from "katex";
import "katex/dist/katex.min.css";

interface LatexModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latexCode: string) => void;
  onSend?: (latexCode: string) => void;
}

const TEMPLATES = [
  { label: "Fraction", code: "\\frac{a}{b}" },
  { label: "Square Root", code: "\\sqrt{x^2 + y^2}" },
  { label: "Definite Integral", code: "\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}" },
  { label: "Summation", code: "\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}" },
  { label: "Limit", code: "\\lim_{x \\to 0} \\frac{\\sin(x)}{x} = 1" },
  { label: "Matrix 2x2", code: "\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}" },
  { label: "Quadratic Formula", code: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}" },
  { label: "Euler's Identity", code: "e^{i\\pi} + 1 = 0" },
  { label: "Partial Derivative", code: "\\frac{\\partial f}{\\partial x} = 2x + 3y" },
  { label: "Binomial", code: "\\binom{n}{k} = \\frac{n!}{k!(n-k)!}" },
];

const SYMBOLS = [
  "\\alpha", "\\beta", "\\gamma", "\\theta", "\\lambda", "\\pi", "\\sigma", "\\omega", "\\Delta",
  "\\le", "\\ge", "\\neq", "\\approx", "\\infty", "\\pm", "\\times", "\\div",
  "\\in", "\\subset", "\\cup", "\\cap", "\\forall", "\\exists", "\\nabla"
];

export function LatexModal({ isOpen, onClose, onInsert, onSend }: LatexModalProps) {
  const [latexInput, setLatexInput] = useState<string>("\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}");
  const [renderedHtml, setRenderedHtml] = useState<string>("");
  const [renderError, setRenderError] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (!latexInput.trim()) {
        setRenderedHtml("");
        setRenderError(null);
        return;
      }
      const html = katex.renderToString(latexInput.trim(), {
        displayMode: displayMode,
        throwOnError: true,
      });
      setRenderedHtml(html);
      setRenderError(null);
    } catch (err: any) {
      setRenderError(err?.message || "Invalid LaTeX syntax");
      try {
        // Fallback with lenient rendering
        const fallback = katex.renderToString(latexInput.trim(), {
          displayMode: displayMode,
          throwOnError: false,
        });
        setRenderedHtml(fallback);
      } catch (e) {
        setRenderedHtml("");
      }
    }
  }, [latexInput, displayMode]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(`$$${latexInput}$$`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInsert = () => {
    onInsert(`$$${latexInput}$$`);
    onClose();
  };

  const handleSendDirect = () => {
    if (onSend) {
      onSend(`$$${latexInput}$$`);
      onClose();
    } else {
      handleInsert();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200 select-none"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="h-14 px-5 border-b border-border flex items-center justify-between bg-muted/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">LaTeX Equation Studio</h3>
              <p className="text-[11px] text-muted-foreground">Type, render, and send mathematical formulas in chat.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Quick template chips */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Templates</span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.label}
                  type="button"
                  onClick={() => setLatexInput(tmpl.code)}
                  className="px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-card hover:bg-accent text-foreground shrink-0 transition-colors shadow-xs"
                >
                  {tmpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Symbol bar */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Quick Symbols</span>
            <div className="flex flex-wrap gap-1">
              {SYMBOLS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setLatexInput((prev) => `${prev} ${sym} `)}
                  className="px-2 py-0.5 rounded text-[11px] font-mono border border-border/70 bg-muted/40 hover:bg-muted text-foreground transition-colors"
                >
                  {sym.replace("\\", "")}
                </button>
              ))}
            </div>
          </div>

          {/* LaTeX Input Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold uppercase tracking-wider text-[10px] text-muted-foreground">LaTeX Source Code</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDisplayMode(!displayMode)}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded border transition-colors ${
                    displayMode ? "bg-primary/10 border-primary/30 text-primary" : "border-border text-muted-foreground"
                  }`}
                >
                  {displayMode ? "Block ($$)" : "Inline ($)"}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <textarea
              value={latexInput}
              onChange={(e) => setLatexInput(e.target.value)}
              placeholder="e.g. \int_0^1 x^2 dx = \frac{1}{3}"
              className="w-full bg-muted/30 border border-border rounded-xl px-3.5 py-2.5 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none h-24"
              autoFocus
            />
          </div>

          {/* Live KaTeX Render Output */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Compiled Output Preview</span>
              {renderError ? (
                <span className="text-[10px] text-amber-500 font-medium truncate max-w-xs">{renderError}</span>
              ) : (
                <span className="text-[10px] text-emerald-500 font-medium flex items-center gap-1">
                  <Check className="w-3 h-3" /> Valid KaTeX
                </span>
              )}
            </div>

            <div className="min-h-24 p-5 rounded-xl border border-border bg-card/90 flex items-center justify-center overflow-x-auto shadow-inner">
              {renderedHtml ? (
                <div 
                  className="katex-display text-lg text-foreground select-text" 
                  dangerouslySetInnerHTML={{ __html: renderedHtml }} 
                />
              ) : (
                <span className="text-xs text-muted-foreground italic">Type LaTeX above to see compiled formula</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="h-16 px-5 border-t border-border flex items-center justify-between bg-muted/20 shrink-0">
          <span className="text-[11px] text-muted-foreground hidden sm:inline">
            Formulas are sent with KaTeX typesetting and render natively for all members.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleInsert}
              className="px-3.5 py-1.5 rounded-lg border border-primary/30 bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors"
            >
              Insert in Message
            </button>
            <button
              type="button"
              onClick={handleSendDirect}
              className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-95 transition-opacity shadow-xs flex items-center gap-1.5"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Send Formula</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

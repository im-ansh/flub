"use client";

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import katex from 'katex';
import { CodeRunner } from '@/components/chat/code-runner';
import { Copy, Check, Calculator, Code as CodeIcon, Eye } from 'lucide-react';

function LatexBlock({ code }: { code: string }) {
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  let renderedHtml = "";
  let hasError = false;
  try {
    renderedHtml = katex.renderToString(code.trim(), {
      displayMode: true,
      throwOnError: false,
    });
  } catch (e) {
    hasError = true;
    renderedHtml = code;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-xl border border-border bg-card/80 overflow-hidden shadow-xs">
      <div className="flex items-center justify-between px-3 py-1.5 bg-muted/40 border-b border-border text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground font-semibold text-[11px]">
          <Calculator className="w-3.5 h-3.5 text-primary" />
          <span>LaTeX Equation</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowRaw(!showRaw)}
            className="p-1 text-muted-foreground hover:text-foreground text-[10px] flex items-center gap-1 hover:bg-muted rounded transition-colors"
          >
            {showRaw ? <Eye className="w-3 h-3" /> : <CodeIcon className="w-3 h-3" />}
            <span>{showRaw ? "Preview" : "Source"}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="p-1 text-muted-foreground hover:text-foreground text-[10px] flex items-center gap-1 hover:bg-muted rounded transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="p-4 overflow-x-auto flex items-center justify-center">
        {showRaw || hasError ? (
          <pre className="font-mono text-xs text-foreground bg-muted/30 p-2 rounded w-full overflow-x-auto">
            <code>{code}</code>
          </pre>
        ) : (
          <div 
            className="katex-display text-base text-foreground select-text"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        )}
      </div>
    </div>
  );
}

export function RichText({ content }: { content: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none text-[15px] leading-relaxed text-foreground/90 break-words">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ node, ...props }) => <p className="m-0 whitespace-pre-wrap" {...props} />,
          a: ({ node, ...props }) => <a className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer" {...props} />,
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            const lang = match ? match[1].toLowerCase() : '';
            const rawCode = String(children).replace(/\n$/, '');

            if (!inline && (lang === 'latex' || lang === 'tex' || lang === 'math')) {
              return <LatexBlock code={rawCode} />;
            }

            if (!inline && match) {
              return <CodeRunner language={match[1]} code={rawCode} />;
            }

            return inline ? (
              <code className="bg-muted px-1.5 py-0.5 rounded-md text-[13px] font-mono text-primary font-medium" {...props}>{children}</code>
            ) : (
              <pre className="bg-muted p-3 rounded-md overflow-x-auto my-2 border border-border">
                <code className={`text-[13px] font-mono text-foreground ${className || ''}`} {...props}>{children}</code>
              </pre>
            );
          },
          blockquote: ({ node, ...props }) => (
            <blockquote className="border-l-4 border-primary/50 pl-4 py-1 my-2 bg-primary/5 text-muted-foreground italic rounded-r-md" {...props} />
          ),
          ul: ({ node, ...props }) => <ul className="list-disc list-inside my-1" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal list-inside my-1" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

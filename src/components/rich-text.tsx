import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeRunner } from '@/components/chat/code-runner';

export function RichText({ content }: { content: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none text-[15px] leading-relaxed text-foreground/90 break-words">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ node, ...props }) => <p className="m-0 whitespace-pre-wrap" {...props} />,
          a: ({ node, ...props }) => <a className="text-emerald-400 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '');
            if (!inline && match) {
              return <CodeRunner language={match[1]} code={String(children).replace(/\n$/, '')} />;
            }
            return inline ? (
              <code className="bg-muted px-1.5 py-0.5 rounded-md text-[13px] font-mono text-emerald-600 dark:text-emerald-400" {...props}>{children}</code>
            ) : (
              <pre className="bg-muted p-3 rounded-md overflow-x-auto my-2 border border-border">
                <code className={`text-[13px] font-mono text-foreground ${className || ''}`} {...props}>{children}</code>
              </pre>
            );
          },
          blockquote: ({ node, ...props }) => (
            <blockquote className="border-l-4 border-emerald-500/50 pl-4 py-1 my-2 bg-emerald-500/5 text-muted-foreground italic rounded-r-md" {...props} />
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

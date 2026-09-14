import { highlight } from 'sugar-high';
import { lang } from 'sugar-high/lang';

type CodeProps = React.HTMLAttributes<HTMLElement> & {
  node?: unknown;
};

/**
 * Markdown code renderer with editor-style syntax highlighting.
 * Server-only: sugar-high tokenizes synchronously, zero client JS.
 *
 * Fenced blocks (```php …```) render in a labeled container with
 * per-token colors driven by the --sh-* vars in globals.css.
 * Inline `code` falls through to the default pill styling.
 */
export function CodeBlock({ className, children }: CodeProps) {
  const raw = String(children ?? '').replace(/\n$/, '');
  const fence = /language-([\w-]+)/.exec(className ?? '')?.[1];

  if (!fence) {
    return <code className={className}>{children}</code>;
  }

  const canonical = lang(fence) ?? undefined;
  let html: string;
  try {
    html = highlight(raw, canonical ? { lang: canonical } : undefined);
  } catch {
    html = highlight(raw);
  }

  return (
    <div className="codeblock">
      <div className="codeblock-header" aria-hidden="true">
        <span className="codeblock-dot" />
        <span className="codeblock-dot" />
        <span className="codeblock-dot" />
        <span className="codeblock-lang">{canonical ?? fence}</span>
      </div>
      {/* Tokenizer HTML-escapes code; safe to inject. */}
      <pre className="codeblock-pre">
        <code className={className} dangerouslySetInnerHTML={{ __html: html || raw }} />
      </pre>
    </div>
  );
}

/**
 * Pass-through so CodeBlock owns the <pre> (avoids nested pres from
 * react-markdown's default pre > code structure).
 */
export function CodePre({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

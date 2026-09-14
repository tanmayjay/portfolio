'use client';

import { NodeViewContent, NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/core';

/**
 * Mirrors the published .codeblock chrome (header dots + language label)
 * inside the TipTap editor so the writing view matches /blog/[slug].
 */
export function TiptapCodeBlockView({ node, updateAttributes }: NodeViewProps) {
  const lang = (node.attrs.language as string | null) ?? '';

  return (
    <NodeViewWrapper className="codeblock not-prose" data-language={lang}>
      <div className="codeblock-header" contentEditable={false}>
        <span className="codeblock-dot" aria-hidden="true" />
        <span className="codeblock-dot" aria-hidden="true" />
        <span className="codeblock-dot" aria-hidden="true" />
        <select
          value={lang}
          onChange={(e) => updateAttributes({ language: e.target.value })}
          aria-label="Code block language"
          className="codeblock-lang ml-auto cursor-pointer rounded border-0 bg-transparent px-1 py-0 text-[11px] uppercase tracking-[0.08em] text-text-faint focus:text-text focus:outline-none"
        >
          <option value="">plain</option>
          <option value="php">PHP</option>
          <option value="bash">Bash</option>
          <option value="javascript">JS</option>
          <option value="typescript">TS</option>
          <option value="sql">SQL</option>
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="python">Python</option>
          <option value="json">JSON</option>
          <option value="yaml">YAML</option>
        </select>
      </div>
      <pre className="codeblock-pre">
        <NodeViewContent as="code" className={lang ? `language-${lang}` : ''} spellCheck={false} />
      </pre>
    </NodeViewWrapper>
  );
}

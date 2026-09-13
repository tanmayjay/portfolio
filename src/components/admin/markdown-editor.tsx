'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';

import { Textarea } from '@/components/ui/textarea';

export function MarkdownEditor({
  name = 'content',
  defaultValue = '',
}: {
  name?: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<'write' | 'preview'>('write');

  return (
    <div className="rounded-[10px] border border-border bg-bg-card overflow-hidden">
      <div className="flex border-b border-border">
        <button
          type="button"
          onClick={() => setTab('write')}
          className={`px-4 py-2 text-[13px] ${tab === 'write' ? 'bg-bg-raised text-text' : 'text-text-faint hover:text-text'}`}
        >
          Write
        </button>
        <button
          type="button"
          onClick={() => setTab('preview')}
          className={`px-4 py-2 text-[13px] ${tab === 'preview' ? 'bg-bg-raised text-text' : 'text-text-faint hover:text-text'}`}
        >
          Preview
        </button>
      </div>
      {tab === 'write' ? (
        <Textarea
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={18}
          placeholder="Write Markdown (GFM supported, sanitized on render)..."
          className="rounded-none border-0 bg-transparent font-mono text-[13px]"
        />
      ) : (
        <div className="prose prose-invert max-w-none p-5 text-[14px] leading-7 text-text-dim">
          {value.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>
              {value}
            </ReactMarkdown>
          ) : (
            <span className="text-text-faint">Nothing to preview.</span>
          )}
        </div>
      )}
    </div>
  );
}

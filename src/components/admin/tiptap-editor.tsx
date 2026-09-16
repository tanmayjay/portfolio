'use client';

import { useEffect, useRef, useState } from 'react';
import { EditorContent, ReactNodeViewRenderer, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';

import { TiptapCodeBlockView } from './tiptap-code-block';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { Extension } from '@tiptap/core';
import { Plugin } from '@tiptap/pm/state';
import { DOMParser } from '@tiptap/pm/model';
import { marked } from 'marked';
import TurndownService from 'turndown';

import { Button } from '@/components/ui/button';
import { MediaPicker, type MediaPick } from '@/components/admin/media-picker';
import { cn } from '@/lib/utils/cn';

function markdownToHtml(md: string): string {
  if (!md.trim()) return '';
  // Always run marked: it converts markdown while passing raw HTML blocks
  // (e.g. <ul>, <div>) through untouched. A blanket "looks like HTML, skip"
  // check here breaks mixed docs — one HTML block would bypass conversion
  // for the entire paste.
  //
  // TipTap serializes the document as a single line of HTML, so <pre> opens
  // mid-line — and marked only treats <pre> as a raw block from a line start.
  // Otherwise blank lines inside code split the block on edit (first line
  // stays code, the rest become paragraphs — emphasis parsed, so *...* lines
  // diverge) and switching to Markdown mode can then drop those lines
  // entirely. Break complete <pre>…</pre> elements onto their own lines first.
  try {
    const html = marked.parse(looksLikeHtml(md) ? normalizePreTags(md) : md, {
      async: false,
    }) as string;
    return html;
  } catch {
    return `<p>${md}</p>`;
  }
}

// Fenced code spans — excluded from normalizePreTags so literal <pre>
// examples inside ``` / ~~~ fences stay byte-identical.
const FENCE_RE = /(```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$))/g;

function normalizePreTags(md: string): string {
  return md
    .split(FENCE_RE)
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(/<pre(\s[^>]*)?>[\s\S]*?<\/pre\s*>/gi, (m) => `\n\n${m}\n`),
    )
    .join('');
}

function looksLikeHtml(text: string): boolean {
  return /<(p|h[1-6]|ul|ol|li|blockquote|pre|img|a|hr|table|div|span|strong|em|code)[\s>]/i.test(
    text.trim(),
  );
}

function isMarkdownLike(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  const patterns = [
    /^#{1,6}\s+\S/m, // headings
    /\*\*[^*]+\*\*/, // bold **
    /__[^_]+__/, // bold __
    /\*[^*\s][^*]*\*/, // italic *text* (requires non-space after opening *)
    /(?<!\w)_[^_\s][^_]*_(?!\w)/, // italic _text_ (avoid matching plain underscores)
    /`[^`]+`/, // inline code
    /```/, // fenced code block
    /\[.+?\]\(.+?\)/, // link [text](url)
    /!\[.*?\]\(.+?\)/, // image ![alt](url)
    /^>\s+/m, // blockquote
    /^\s*[-*+]\s+\S/m, // bullet list
    /^\s*\d+\.\s+\S/m, // ordered list
    /^\s*---+$/m, // horizontal rule
    /\|.+\|.+\|/, // table row
  ];
  return patterns.some((re) => re.test(t));
}

let turndown: TurndownService | null = null;
function htmlToMarkdown(htmlStr: string): string {
  if (!htmlStr.trim()) return '';
  try {
    if (!turndown) {
      turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
    }
    return turndown.turndown(htmlStr);
  } catch {
    return htmlStr;
  }
}

const MarkdownPaste = Extension.create({
  name: 'markdownPaste',
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handlePaste: (view, event) => {
            const text = event.clipboardData?.getData('text/plain');
            if (!text || !text.trim()) return false;
            // Convert whenever the plain text is markdown or raw HTML — even if
            // the clipboard also carries rendered text/html (e.g. copying a
            // markdown code block from a chat UI). Plain prose without markers
            // still falls through to ProseMirror's default rich paste.
            if (!looksLikeHtml(text) && !isMarkdownLike(text)) return false;

            event.preventDefault();

            try {
              const html = markdownToHtml(text);
              const el = document.createElement('div');
              el.innerHTML = html;
              const slice = DOMParser.fromSchema(view.state.schema).parseSlice(el);
              const tr = view.state.tr.replaceSelection(slice);
              view.dispatch(tr);
              return true;
            } catch {
              return false;
            }
          },
        },
      }),
    ];
  },
});

function ToolbarButton({
  active,
  onClick,
  children,
  title,
  disabled,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded px-2 py-1 text-[12px] font-medium transition-colors',
        active ? 'bg-green/15 text-green' : 'text-text-faint hover:bg-bg-raised hover:text-text',
        disabled && 'opacity-40 cursor-not-allowed',
      )}
    >
      {children}
    </button>
  );
}

type EditorMode = 'visual' | 'markdown' | 'html';

export function TiptapEditor({
  name = 'content',
  defaultValue = '',
}: {
  name?: string;
  defaultValue?: string;
}) {
  const [html, setHtml] = useState(() => markdownToHtml(defaultValue));
  const [mode, setMode] = useState<EditorMode>('visual');
  const [mdDraft, setMdDraft] = useState<string | null>(null);
  const [htmlDraft, setHtmlDraft] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const hiddenRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
      }),
      CodeBlockLowlight.extend({
        addNodeView() {
          return ReactNodeViewRenderer(TiptapCodeBlockView);
        },
      }).configure({
        lowlight: createLowlight(common),
        HTMLAttributes: { class: 'codeblock-pre' },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-green underline decoration-green/30 hover:decoration-green',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'rounded-xl border border-border max-h-[420px] w-full object-cover',
        },
      }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({
        placeholder:
          'Start writing — headings, lists, quotes, code, links and images are all here…',
      }),
      MarkdownPaste,
    ],
    content: markdownToHtml(defaultValue),
    onUpdate: ({ editor: ed }) => {
      const next = ed.getHTML();
      // Keep the hidden input in sync synchronously — React state is async
      // and the Preview button reads the input at click time.
      if (hiddenRef.current) hiddenRef.current.value = next;
      setHtml(next);
    },
    editorProps: {
      attributes: {
        class:
          'prose prose-invert max-w-none p-5 min-h-[360px] focus:outline-none text-[14px] leading-7 text-text-dim',
      },
    },
  });

  // Keep hidden input in sync if defaultValue changes externally (not needed often)
  useEffect(() => {
    if (!editor) return;
    const next = markdownToHtml(defaultValue);
    if (next !== editor.getHTML()) {
      queueMicrotask(() => {
        editor.commands.setContent(next, false);
        setHtml(next);
        if (mode === 'markdown') setMdDraft(htmlToMarkdown(next));
        if (mode === 'html') setHtmlDraft(next);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue, editor]);

  function syncHidden(next: string) {
    setHtml(next);
    if (hiddenRef.current) hiddenRef.current.value = next;
  }

  function switchMode(next: EditorMode) {
    if (next === mode) return;
    const currentHtml = editor?.getHTML() ?? html;
    if (next === 'markdown') {
      setHtmlDraft(null);
      setMdDraft(htmlToMarkdown(currentHtml));
    } else if (next === 'html') {
      setMdDraft(null);
      setHtmlDraft(currentHtml);
    } else if (editor) {
      // Switching back to visual — parse the draft into the document
      if (mode === 'markdown' && mdDraft !== null) {
        editor.commands.setContent(markdownToHtml(mdDraft), false);
      } else if (mode === 'html' && htmlDraft !== null) {
        editor.commands.setContent(htmlDraft.trim() === '' ? '<p></p>' : htmlDraft, false);
      }
      syncHidden(editor.getHTML());
    }
    setMode(next);
    setShowLinkInput(false);
  }

  function onMdDraftChange(v: string) {
    setMdDraft(v);
    syncHidden(markdownToHtml(v));
  }

  function onHtmlDraftChange(v: string) {
    setHtmlDraft(v);
    syncHidden(v);
  }

  function handlePick(pick: MediaPick) {
    if (!editor) return;
    setUploadError(null);
    if (!pick.publicUrl) {
      setUploadError('That file has no public URL — use a file from a public bucket.');
      return;
    }
    editor.chain().focus().setImage({ src: pick.publicUrl, alt: pick.key }).run();
  }

  function applyLink() {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) {
      editor.chain().focus().unsetLink().run();
    } else {
      // Basic URL validation
      try {
        // Allow relative / anchor as well
        if (url.startsWith('/') || url.startsWith('#')) {
          editor.chain().focus().setLink({ href: url }).run();
        } else {
          const u = new URL(url);
          if (!/^https?:$/.test(u.protocol)) throw new Error('invalid');
          editor.chain().focus().setLink({ href: url }).run();
        }
      } catch {
        // Try as https if no protocol
        editor
          .chain()
          .focus()
          .setLink({ href: `https://${url}` })
          .run();
      }
    }
    setShowLinkInput(false);
    setLinkUrl('');
  }

  if (!editor) {
    return (
      <div className="rounded-[10px] border border-border bg-bg-card p-5 text-sm text-text-faint">
        Loading editor…
      </div>
    );
  }

  const canUndo = editor.can().undo();
  const canRedo = editor.can().redo();

  return (
    <div className="flex max-h-[min(78vh,720px)] flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card">
      {/* Hidden input that actually submits */}
      <input ref={hiddenRef} type="hidden" name={name} value={html} readOnly />

      {/* Mode switcher — Visual / Markdown / HTML source */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-bg-raised/95 p-2">
        <span className="mr-1 px-1 text-[11px] font-medium uppercase tracking-wider text-text-faint">
          Content
        </span>
        {(['visual', 'markdown', 'html'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            aria-pressed={mode === m}
            className={cn(
              'cursor-pointer rounded px-2 py-1 text-[12px] font-medium transition-colors',
              mode === m
                ? 'bg-green/15 text-green'
                : 'text-text-faint hover:bg-bg-card hover:text-text',
            )}
          >
            {m === 'visual' ? 'Visual' : m === 'markdown' ? 'Markdown' : 'HTML'}
          </button>
        ))}
        <span className="ml-auto hidden px-1 text-[11px] text-text-faint sm:inline">
          {mode === 'visual'
            ? 'Paste Markdown or HTML — it auto-converts'
            : mode === 'markdown'
              ? 'Paste raw Markdown here — converts on Visual'
              : 'Paste raw HTML here — converts on Visual'}
        </span>
      </div>

      {/* Toolbar — sticky so it stays in view while writing */}
      <div
        className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-border bg-bg-raised/95 p-2 backdrop-blur supports-[backdrop-filter]:bg-bg-raised/80"
        style={mode === 'visual' ? undefined : { display: 'none' }}
      >
        <ToolbarButton
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold (⌘B)"
        >
          B
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic (⌘I)"
        >
          <span className="italic">I</span>
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline"
        >
          <span className="underline">U</span>
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          S
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <ToolbarButton
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Heading 2"
        >
          H2
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Heading 3"
        >
          H3
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('paragraph')}
          onClick={() => editor.chain().focus().setParagraph().run()}
          title="Paragraph"
        >
          P
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <ToolbarButton
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet list"
        >
          • List
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Ordered list"
        >
          1. List
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Blockquote"
        >
          ❝
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('code')}
          onClick={() => editor.chain().focus().toggleCode().run()}
          title="Inline code"
        >
          {'</>'}
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive('codeBlock')}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          title="Code block"
        >
          {'{ }'}
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <ToolbarButton
          active={editor.isActive('link')}
          onClick={() => {
            const prev = editor.getAttributes('link').href ?? '';
            setLinkUrl(prev);
            setShowLinkInput((v) => !v);
          }}
          title="Link"
        >
          Link
        </ToolbarButton>
        <ToolbarButton
          onClick={() => setPickerOpen(true)}
          title="Insert image from library or upload new"
        >
          Image
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <ToolbarButton
          active={false}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          title="Align left"
        >
          L
        </ToolbarButton>
        <ToolbarButton
          active={false}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          title="Align center"
        >
          C
        </ToolbarButton>
        <ToolbarButton
          active={false}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          title="Align right"
        >
          R
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          title="Undo"
          disabled={!canUndo}
        >
          ↺
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          title="Redo"
          disabled={!canRedo}
        >
          ↻
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          title="Clear formatting"
        >
          Clear
        </ToolbarButton>
      </div>

      {/* Link popover */}
      {mode === 'visual' && showLinkInput && (
        <div className="flex items-center gap-2 border-b border-border bg-bg-raised p-2">
          <input
            autoFocus
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') applyLink();
              if (e.key === 'Escape') setShowLinkInput(false);
            }}
            placeholder="https://… or /path — empty to remove link"
            className="flex-1 rounded-md border border-border bg-bg-card px-2 py-1.5 text-xs text-text placeholder:text-text-faint focus:border-green focus:outline-none"
          />
          <Button type="button" size="sm" variant="subtle" onClick={applyLink}>
            Apply
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setShowLinkInput(false)}>
            Cancel
          </Button>
        </div>
      )}

      <MediaPicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        bucket="blog-images"
        pathPrefix="blog"
        onSelect={handlePick}
      />
      {uploadError && (
        <div
          className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400"
          role="alert"
        >
          {uploadError}
        </div>
      )}

      {mode === 'visual' ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <EditorContent
            editor={editor}
            className="[&_.tiptap]:min-h-[360px] [&_.tiptap_p.is-editor-empty:first-child::before]:text-text-faint [&_.tiptap_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.tiptap_p.is-editor-empty:first-child::before]:float-left [&_.tiptap_p.is-editor-empty:first-child::before]:pointer-events-none"
          />
        </div>
      ) : mode === 'markdown' ? (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <textarea
            value={mdDraft ?? ''}
            onChange={(e) => onMdDraftChange(e.target.value)}
            placeholder="Paste or write Markdown here… # Heading, **bold**, - list, [link](url)"
            spellCheck={false}
            className="min-h-[360px] w-full resize-y rounded-md border border-border bg-bg-raised p-3 font-mono text-[13px] leading-6 text-text placeholder:text-text-faint focus:border-green focus:outline-none"
          />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <textarea
            value={htmlDraft ?? ''}
            onChange={(e) => onHtmlDraftChange(e.target.value)}
            placeholder="Paste raw HTML here… <h2>, <p>, <ul>, <a href=…>"
            spellCheck={false}
            className="min-h-[360px] w-full resize-y rounded-md border border-border bg-bg-raised p-3 font-mono text-[13px] leading-6 text-text placeholder:text-text-faint focus:border-green focus:outline-none"
          />
        </div>
      )}

      <div className="shrink-0 border-t border-border bg-bg-raised/30 px-3 py-2 text-[11px] text-text-faint">
        {mode === 'visual' ? (
          <>
            Visual editor — headings, lists, links, images (uploads to{' '}
            <span className="font-mono">blog-images</span>), alignment, code. Existing Markdown
            posts are converted on load. Paste Markdown or raw HTML and it auto-converts.
          </>
        ) : mode === 'markdown' ? (
          <>
            Markdown source — paste full Markdown posts here, then switch back to{' '}
            <span className="font-medium text-text">Visual</span> to preview and submit.
          </>
        ) : (
          <>
            HTML source — paste raw HTML here, then switch back to{' '}
            <span className="font-medium text-text">Visual</span> to preview and submit.
          </>
        )}
      </div>
    </div>
  );
}

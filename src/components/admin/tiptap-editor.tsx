'use client';

import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { marked } from 'marked';

import { uploadImageAction } from '@/lib/storage/actions';
import { ALLOWED_MIME } from '@/lib/storage/validation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

function markdownToHtml(md: string): string {
  if (!md.trim()) return '';
  // If it already looks like HTML, return as is
  if (/<(p|h[1-6]|ul|ol|blockquote|pre|img|a|hr|table)[\s>]/i.test(md.trim())) return md;
  try {
    const html = marked.parse(md, { async: false }) as string;
    return html;
  } catch {
    return `<p>${md}</p>`;
  }
}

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
        'rounded px-2 py-1 text-[12px] font-medium transition-colors',
        active ? 'bg-green/15 text-green' : 'text-text-faint hover:bg-bg-raised hover:text-text',
        disabled && 'opacity-40 cursor-not-allowed',
      )}
    >
      {children}
    </button>
  );
}

export function TiptapEditor({
  name = 'content',
  defaultValue = '',
}: {
  name?: string;
  defaultValue?: string;
}) {
  const [html, setHtml] = useState(() => markdownToHtml(defaultValue));
  const [linkUrl, setLinkUrl] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [codeLang, setCodeLang] = useState('php');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        code: false,
        codeBlock: false,
      }),
      CodeBlockLowlight.configure({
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
    ],
    content: markdownToHtml(defaultValue),
    onUpdate: ({ editor: ed }) => {
      setHtml(ed.getHTML());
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
      });
    }
  }, [defaultValue, editor]);

  async function handleImageFile(file: File | null) {
    if (!file || !editor) return;
    setUploadError(null);
    // Validate via allowed mime for blog-images
    const allowed = ALLOWED_MIME['blog-images'];
    if (!allowed.includes(file.type)) {
      setUploadError(`Invalid type ${file.type}. Allowed: ${allowed.join(', ')}`);
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.set('file', file);
      const result = await uploadImageAction(
        'blog-images',
        'blog',
        { path: null, publicUrl: null, error: null },
        formData,
      );
      if (result.error || !result.publicUrl) {
        setUploadError(result.error ?? 'Upload failed.');
      } else {
        editor.chain().focus().setImage({ src: result.publicUrl, alt: file.name }).run();
      }
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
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

  const isCodeBlock = editor?.isActive('codeBlock') ?? false;
  const currentLang = isCodeBlock
    ? (editor?.getAttributes('codeBlock').language as string) || codeLang
    : codeLang;

  return (
    <div className="flex max-h-[min(78vh,720px)] flex-col overflow-hidden rounded-[10px] border border-border bg-bg-card">
      {/* Hidden input that actually submits */}
      <input type="hidden" name={name} value={html} readOnly />

      {/* Toolbar — sticky so it stays in view while writing */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b border-border bg-bg-raised/95 p-2 backdrop-blur supports-[backdrop-filter]:bg-bg-raised/80">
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
          onClick={() => editor.chain().focus().toggleCodeBlock({ language: codeLang }).run()}
          title="Code block"
        >
          {'{ }'}
        </ToolbarButton>
        <label className="ml-1 flex items-center gap-1 text-[11px] text-text-faint">
          <span className="hidden sm:inline">Lang</span>
          <select
            value={currentLang}
            onChange={(e) => {
              const lang = e.target.value;
              setCodeLang(lang);
              if (editor.isActive('codeBlock')) {
                editor.chain().focus().updateAttributes('codeBlock', { language: lang }).run();
              } else {
                editor.chain().focus().toggleCodeBlock({ language: lang }).run();
              }
            }}
            className="rounded border border-border bg-bg-card px-1.5 py-1 text-[11px] text-text focus:border-green focus:outline-none"
            title="Code block language — colors the block like the published page"
          >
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
        </label>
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
          onClick={() => fileRef.current?.click()}
          title={isUploading ? 'Uploading…' : 'Insert image'}
          disabled={isUploading}
        >
          {isUploading ? 'Uploading…' : 'Image'}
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
      {showLinkInput && (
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

      {/* Hidden file input for images */}
      <input
        ref={fileRef}
        type="file"
        accept={ALLOWED_MIME['blog-images'].join(',')}
        className="hidden"
        onChange={(e) => handleImageFile(e.target.files?.[0] ?? null)}
      />
      {uploadError && (
        <div
          className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400"
          role="alert"
        >
          {uploadError}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent
          editor={editor}
          className="[&_.tiptap]:min-h-[360px] [&_.tiptap_p.is-editor-empty:first-child::before]:text-text-faint [&_.tiptap_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.tiptap_p.is-editor-empty:first-child::before]:float-left [&_.tiptap_p.is-editor-empty:first-child::before]:pointer-events-none"
        />
      </div>

      <div className="shrink-0 border-t border-border bg-bg-raised/30 px-3 py-2 text-[11px] text-text-faint">
        Visual editor — headings, lists, links, images (uploads to{' '}
        <span className="font-mono">blog-images</span>), alignment, code. Existing Markdown posts
        are converted on load.
      </div>
    </div>
  );
}

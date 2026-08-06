"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Sync editor content with external value changes (like when loading a template)
  useEffect(() => {
    if (editor && editor.getHTML() !== value) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  if (!editor) {
    return <div className="loading-state-title">Loading editor...</div>;
  }

  const tokens = [
    { label: "Name", value: "{{name}}" },
    { label: "Company", value: "{{company}}" },
    { label: "Email", value: "{{email}}" },
    { label: "Phone", value: "{{phone}}" },
    { label: "Website", value: "{{companyWebsite}}" },
    { label: "Country", value: "{{country}}" },
    { label: "Handled By", value: "{{handledBy}}" },
    { label: "Status", value: "{{sheetStatus}}" },
    { label: "Next Follow-up", value: "{{nextFollowUp}}" },
  ];

  const insertToken = (token: string) => {
    editor.chain().focus().insertContent(token).run();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {/* Rich Text Toolbar */}
      <div className="editor-toolbar">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "active" : ""}
          title="Bold"
        >
          <b>B</b>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "active" : ""}
          title="Italic"
        >
          <i>I</i>
        </button>
        
        <div className="editor-toolbar-separator" />
        
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={editor.isActive("paragraph") ? "active" : ""}
          title="Paragraph"
        >
          Normal
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive("heading", { level: 2 }) ? "active" : ""}
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={editor.isActive("heading", { level: 3 }) ? "active" : ""}
          title="Heading 3"
        >
          H3
        </button>
        
        <div className="editor-toolbar-separator" />
        
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "active" : ""}
          title="Bullet List"
        >
          • List
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="editor-container">
        <EditorContent editor={editor} />
      </div>

      {/* Token badges helper */}
      <div style={{ marginTop: "10px" }}>
        <div style={{ fontSize: "12px", color: "#666", marginBottom: "6px", fontWeight: 500 }}>
          Click to insert personalization fields:
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
          {tokens.map((t) => (
            <span
              key={t.value}
              className="token-badge"
              onClick={() => insertToken(t.value)}
            >
              {t.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

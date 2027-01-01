import React, { useRef, useMemo } from "react";
import JoditEditor from "jodit-react";
import { Jodit } from "jodit";
import "jodit/es2021/jodit.min.css";

export interface JoditTextEditorProps {
  value: string;
  onChange: (newContent: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  className?: string;
  minHeight?: number | string;
}

export const JoditTextEditor: React.FC<JoditTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Start composing content...",
  readOnly = false,
  className = "",
  minHeight = 460,
}) => {
  const editorRef = useRef(null);

  const config = useMemo(
    () => ({
      readonly: readOnly,
      placeholder,
      minHeight,
      toolbarAdaptive: false,
      toolbarButtonSize: "middle" as const,
      buttons: [
        "source",
        "|",
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "|",
        "font",
        "fontsize",
        "brush",
        "paragraph",
        "|",
        "ul",
        "ol",
        "outdent",
        "indent",
        "|",
        "align",
        "|",
        "link",
        "image",
        "table",
        "hr",
        "|",
        "undo",
        "redo",
        "eraser",
        "copyformat",
        "|",
        "fullsize",
      ],
      controls: {
        ul: {
          list: Jodit.atom({
            default: "Bullet",
            circle: "Circle",
            square: "Square",
          }),
        },
      },
      showCharsCounter: true,
      showWordsCounter: true,
      showXPathInStatusbar: false,
      theme: "default",
      uploader: {
        insertImageAsBase64URI: true,
      },
    }),
    [readOnly, placeholder, minHeight]
  );

  return (
    <div className={`jodit-editor-wrapper notranslate rounded-xl overflow-hidden border border-slate-200/90 shadow-2xs ${className}`}>
      <JoditEditor
        ref={editorRef}
        value={value}
        config={config}
        onBlur={(newContent) => onChange(newContent)}
        onChange={(newContent) => {
          if (newContent !== value) {
            onChange(newContent);
          }
        }}
      />
    </div>
  );
};

export default JoditTextEditor;

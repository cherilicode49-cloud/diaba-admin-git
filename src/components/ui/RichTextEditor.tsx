import React from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css"; // Quill styles

const modules = {
  toolbar: [
    [{ header: [1, 2, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image"],
    ["clean"]
  ]
};

const formats = [
  "header",
  "bold", "italic", "underline", "strike",
  "list", "bullet",
  "link", "image"
];

export default function RichTextEditor({ value, onChange , placeholder, className, readOnly }) { 
  return (
    <ReactQuill
      theme="snow"
      value={value}
      readOnly = {readOnly}
      onChange={onChange}
      modules={modules}
      placeholder={placeholder}
      formats={formats}
      className={`bg-white text-black rounded-md notranslate  `}
    />
  );
}

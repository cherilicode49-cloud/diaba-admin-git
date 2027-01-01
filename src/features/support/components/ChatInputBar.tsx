import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Send,
  Paperclip,
  Mic,
  X,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import { AudioRecordingBar } from "./AudioRecordingBar";
import { useAudioRecorder } from "../hooks";
import { useToast } from "@/hooks/use-toast";

interface ChatInputBarProps {
  onSendMessage: (text: string) => void;
  onSendAudio: (audioBlob: Blob) => void;
  onSendAttachment: (file: File, caption?: string) => void;
  onTyping?: (isTyping: boolean) => void;
  disabled?: boolean;
}

export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  onSendMessage,
  onSendAudio,
  onSendAttachment,
  onTyping,
  disabled = false,
}) => {
  const [text, setText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRecorder = useAudioRecorder();

  // Create & revoke object URL for image preview
  useEffect(() => {
    if (selectedFile && selectedFile.type.startsWith("image/")) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedFile]);

  // Typing debounce emitter
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (!onTyping || disabled) return;
    if (text.trim().length > 0) {
      onTyping(true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        onTyping(false);
      }, 2500);
    } else {
      onTyping(false);
    }
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, [text, onTyping, disabled]);

  const handleSend = () => {
    if (disabled) return;

    if (selectedFile) {
      onSendAttachment(selectedFile, text.trim() || undefined);
      setSelectedFile(null);
      setText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (text.trim()) {
      onSendMessage(text.trim());
      setText("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith("audio/")) {
        onSendAudio(file);
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        setSelectedFile(file);
      }
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFinishAudio = async () => {
    const file = await audioRecorder.stopRecording();
    if (file) {
      onSendAudio(file);
    }
  };

  const { toast } = useToast();

  const handleStartMic = async () => {
    if (disabled || selectedFile) return;
    try {
      const res = await audioRecorder.startRecording();
      if (!res.success && res.error) {
        toast({
          title: "Microphone Not Available",
          description: res.error,
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Microphone Error",
        description:
          err?.message ||
          "No microphone detected on your system. Please plug in or enable an audio input device.",
        variant: "destructive",
      });
    }
  };

  if (audioRecorder.isRecording) {
    return (
      <AudioRecordingBar
        duration={audioRecorder.duration}
        isPaused={audioRecorder.isPaused}
        onPause={audioRecorder.pauseRecording}
        onResume={audioRecorder.resumeRecording}
        onCancel={audioRecorder.cancelRecording}
        onSend={handleFinishAudio}
        formatDuration={audioRecorder.formatDuration}
      />
    );
  }

  const isSendDisabled = disabled || (!text.trim() && !selectedFile);

  return (
    <div className="border-t border-slate-200 bg-white p-3 shrink-0">
      {/* Attached file preview chip */}
      {selectedFile && (
        <div className="mb-2 p-2 px-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="preview"
                className="w-10 h-10 object-cover rounded-lg border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600 shrink-0">
                {selectedFile.type.startsWith("image/") ? (
                  <ImageIcon className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate max-w-[220px] sm:max-w-xs">
                {selectedFile.name}
              </p>
              <p className="text-[10px] text-slate-400 font-medium">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleRemoveFile}
            className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 shrink-0 transition-colors"
            title="Remove attachment"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Input controls row */}
      <div className="flex items-end gap-2">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*,audio/*,.pdf,.doc,.docx,.txt"
        />

        {/* Attach File Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          className={`h-9 w-9 rounded-xl shrink-0 transition-colors ${
            selectedFile ? "text-blue-600 bg-blue-50" : "text-slate-400 hover:text-slate-700"
          }`}
          title="Attach image or file"
        >
          <Paperclip className="w-4 h-4" />
        </Button>

        {/* Mic Record Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled || Boolean(selectedFile)}
          onClick={handleStartMic}
          className="h-9 w-9 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 shrink-0 transition-colors"
          title="Record voice note"
        >
          <Mic className="w-4 h-4" />
        </Button>

        {/* Message Textarea */}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            disabled
              ? "Select a conversation to start typing..."
              : selectedFile
              ? "Add a caption or send file... (Enter to send)"
              : "Type your message... (Enter to send)"
          }
          disabled={disabled}
          rows={1}
          className="flex-1 max-h-28 min-h-[36px] resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />

        {/* Send Button */}
        <Button
          type="button"
          size="icon"
          disabled={isSendDisabled}
          onClick={handleSend}
          className="h-9 w-9 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shrink-0 shadow-xs transition-colors disabled:opacity-50"
          title="Send"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

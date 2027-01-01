import React from "react";
import { Button } from "@/components/ui/button";
import { Pause, Play, Trash2, Send } from "lucide-react";

interface AudioRecordingBarProps {
  duration: number;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onSend: () => void;
  formatDuration: (sec: number) => string;
}

export const AudioRecordingBar: React.FC<AudioRecordingBarProps> = ({
  duration,
  isPaused,
  onPause,
  onResume,
  onCancel,
  onSend,
  formatDuration,
}) => {
  return (
    <div className="h-16 px-4 bg-blue-50/90 border-t border-blue-200/80 flex items-center justify-between gap-3 animate-in fade-in duration-200">
      {/* Recording status + timer */}
      <div className="flex items-center gap-3">
        <span className="relative flex h-3 w-3">
          {!isPaused && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${isPaused ? "bg-amber-500" : "bg-rose-500"}`} />
        </span>

        <span className="font-mono text-xs font-black text-slate-800">
          {formatDuration(duration)}
        </span>

        <span className="text-[11px] font-semibold text-slate-500">
          {isPaused ? "Recording paused" : "Recording voice note..."}
        </span>
      </div>

      {/* Control buttons */}
      <div className="flex items-center gap-2">
        {/* Pause / Resume */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={isPaused ? onResume : onPause}
          className="h-8 w-8 rounded-full border-slate-300 text-slate-700 bg-white"
          title={isPaused ? "Resume" : "Pause"}
        >
          {isPaused ? <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" /> : <Pause className="w-3.5 h-3.5" />}
        </Button>

        {/* Cancel */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="h-8 w-8 rounded-full text-slate-400 hover:text-rose-600"
          title="Cancel"
        >
          <Trash2 className="w-4 h-4" />
        </Button>

        {/* Send audio */}
        <Button
          type="button"
          size="sm"
          onClick={onSend}
          className="h-8 px-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs gap-1.5 shadow-xs"
        >
          <Send className="w-3 h-3" />
          Send Audio
        </Button>
      </div>
    </div>
  );
};

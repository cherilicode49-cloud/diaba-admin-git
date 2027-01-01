import { useState, useRef, useCallback } from "react";

export interface AudioRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number; // in seconds
  audioBlob: Blob | null;
  audioUrl: string | null;
  error: string | null;
}

export interface UseAudioRecorderReturn extends AudioRecorderState {
  startRecording: () => Promise<{ success: boolean; error?: string }>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => Promise<File | null>;
  cancelRecording: () => void;
  formatDuration: (seconds: number) => string;
}

/**
 * Encapsulated MP3 recorder using window.lamejs if present, or native MediaRecorder as fallback.
 */
class LameMp3EncoderWrapper {
  private stream: MediaStream;
  private audioContext: AudioContext;
  private source: MediaStreamAudioSourceNode;
  private processor: ScriptProcessorNode;
  private encoder: any;
  private mp3Data: Int8Array[] = [];
  public isRecording = false;

  constructor(stream: MediaStream) {
    this.stream = stream;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    this.audioContext = new AudioCtx();
    this.source = this.audioContext.createMediaStreamSource(stream);
    this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

    const globalLamejs = (window as any).lamejs;
    if (globalLamejs && globalLamejs.Mp3Encoder) {
      this.encoder = new globalLamejs.Mp3Encoder(1, this.audioContext.sampleRate, 128);
    } else {
      throw new Error("lamejs Mp3Encoder not available on window.");
    }

    this.processor.onaudioprocess = (e) => {
      if (!this.isRecording) return;
      const samples = e.inputBuffer.getChannelData(0);
      const pcmData = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        pcmData[i] = samples[i] < 0 ? samples[i] * 32768 : samples[i] * 32767;
      }
      const mp3buf = this.encoder.encodeBuffer(pcmData);
      if (mp3buf.length > 0) {
        this.mp3Data.push(new Int8Array(mp3buf));
      }
    };
  }

  async start() {
    this.isRecording = true;
    if (this.audioContext.state === "suspended") {
      try {
        await this.audioContext.resume();
      } catch (err) {
        console.warn("Could not resume AudioContext:", err);
      }
    }
    this.source.connect(this.processor);
    this.processor.connect(this.audioContext.destination);
  }

  pause() {
    this.isRecording = false;
  }

  resume() {
    this.isRecording = true;
  }

  stop(): File {
    this.isRecording = false;
    try {
      this.source.disconnect();
      this.processor.disconnect();
    } catch {
      // Disconnect safe ignore
    }
    this.stream.getTracks().forEach((track) => track.stop());

    if (this.encoder) {
      const mp3buf = this.encoder.flush();
      if (mp3buf.length > 0) {
        this.mp3Data.push(new Int8Array(mp3buf));
      }
    }

    const blob = new Blob(this.mp3Data, { type: "audio/mp3" });
    return new File([blob], `audio_${Date.now()}.mp3`, { type: "audio/mp3" });
  }

  cleanup() {
    this.isRecording = false;
    try {
      this.source.disconnect();
      this.processor.disconnect();
    } catch {}
    this.stream.getTracks().forEach((track) => track.stop());
    this.mp3Data = [];
  }
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const lameRecorderRef = useRef<LameMp3EncoderWrapper | null>(null);
  const nativeMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const nativeChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const formatDuration = useCallback((sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }, []);

  const startRecording = useCallback(async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setError(null);
      setDuration(0);
      setAudioBlob(null);
      setAudioUrl(null);

      // Clean up previous stream if still open
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      // Try flexible constraints first; do not force sampleRate constraint which triggers NotFoundError
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
      } catch (constraintErr: any) {
        // Fall back to plain audio: true if complex constraints failed
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      streamRef.current = stream;

      const hasLame = typeof window !== "undefined" && Boolean((window as any).lamejs?.Mp3Encoder);

      if (hasLame) {
        try {
          const recorder = new LameMp3EncoderWrapper(stream);
          await recorder.start();
          lameRecorderRef.current = recorder;
        } catch (lameErr) {
          console.warn("LameMp3EncoderWrapper init failed, falling back to MediaRecorder", lameErr);
          const mediaRecorder = new MediaRecorder(stream);
          nativeChunksRef.current = [];
          mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              nativeChunksRef.current.push(e.data);
            }
          };
          mediaRecorder.start(100);
          nativeMediaRecorderRef.current = mediaRecorder;
        }
      } else {
        // Fallback to standard MediaRecorder
        const mediaRecorder = new MediaRecorder(stream);
        nativeChunksRef.current = [];
        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            nativeChunksRef.current.push(e.data);
          }
        };
        mediaRecorder.start(100);
        nativeMediaRecorderRef.current = mediaRecorder;
      }

      setIsRecording(true);
      setIsPaused(false);
      startTimer();
      return { success: true };
    } catch (err: any) {
      console.warn("Audio recording error:", err);
      let userFriendlyMsg = "Could not access microphone.";
      const errorName = err?.name || "";
      const errorMsg = String(err?.message || "").toLowerCase();

      if (
        errorName === "NotFoundError" ||
        errorName === "DevicesNotFoundError" ||
        errorMsg.includes("device not found") ||
        errorMsg.includes("requested device not found")
      ) {
        userFriendlyMsg =
          "No microphone found on your computer. Please plug in or enable an audio input device in Windows settings and try again.";
      } else if (
        errorName === "NotAllowedError" ||
        errorName === "PermissionDeniedError" ||
        errorMsg.includes("permission denied")
      ) {
        userFriendlyMsg =
          "Microphone permission was denied. Please allow microphone access in your browser settings.";
      } else if (errorName === "NotReadableError" || errorMsg.includes("in use")) {
        userFriendlyMsg =
          "Your microphone is currently in use by another application. Please close other apps and try again.";
      } else if (err?.message) {
        userFriendlyMsg = err.message;
      }

      setError(userFriendlyMsg);
      return { success: false, error: userFriendlyMsg };
    }
  }, [startTimer]);

  const pauseRecording = useCallback(() => {
    if (!isRecording || isPaused) return;
    if (lameRecorderRef.current) {
      lameRecorderRef.current.pause();
    } else if (nativeMediaRecorderRef.current && nativeMediaRecorderRef.current.state === "recording") {
      nativeMediaRecorderRef.current.pause();
    }
    setIsPaused(true);
    stopTimer();
  }, [isRecording, isPaused, stopTimer]);

  const resumeRecording = useCallback(() => {
    if (!isRecording || !isPaused) return;
    if (lameRecorderRef.current) {
      lameRecorderRef.current.resume();
    } else if (nativeMediaRecorderRef.current && nativeMediaRecorderRef.current.state === "paused") {
      nativeMediaRecorderRef.current.resume();
    }
    setIsPaused(false);
    startTimer();
  }, [isRecording, isPaused, startTimer]);

  const stopRecording = useCallback(async (): Promise<File | null> => {
    stopTimer();
    setIsRecording(false);
    setIsPaused(false);

    try {
      if (lameRecorderRef.current) {
        const file = lameRecorderRef.current.stop();
        lameRecorderRef.current = null;
        setAudioBlob(file);
        setAudioUrl(URL.createObjectURL(file));
        return file;
      } else if (nativeMediaRecorderRef.current) {
        return new Promise<File>((resolve) => {
          const mr = nativeMediaRecorderRef.current!;
          mr.onstop = () => {
            const blob = new Blob(nativeChunksRef.current, { type: mr.mimeType || "audio/webm" });
            const ext = mr.mimeType?.includes("mp4") ? "mp4" : "webm";
            const file = new File([blob], `audio_${Date.now()}.${ext}`, { type: blob.type });
            setAudioBlob(file);
            setAudioUrl(URL.createObjectURL(file));
            streamRef.current?.getTracks().forEach((track) => track.stop());
            nativeMediaRecorderRef.current = null;
            resolve(file);
          };
          mr.stop();
        });
      }
    } catch (err: any) {
      setError(err?.message || "Failed to process audio recording");
    }
    return null;
  }, [stopTimer]);

  const cancelRecording = useCallback(() => {
    stopTimer();
    setIsRecording(false);
    setIsPaused(false);
    setDuration(0);

    if (lameRecorderRef.current) {
      lameRecorderRef.current.cleanup();
      lameRecorderRef.current = null;
    }
    if (nativeMediaRecorderRef.current) {
      try {
        if (nativeMediaRecorderRef.current.state !== "inactive") {
          nativeMediaRecorderRef.current.stop();
        }
      } catch {}
      nativeMediaRecorderRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  }, [stopTimer, audioUrl]);

  return {
    isRecording,
    isPaused,
    duration,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
    formatDuration,
  };
}

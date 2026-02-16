"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  onRecordingComplete: (duration: number) => void;
  isProcessing: boolean;
}

export function VoiceRecorder({ onRecordingComplete, isProcessing }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioData, setAudioData] = useState<number[]>(new Array(20).fill(0));
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setDuration((prev) => {
          if (prev >= 60) {
            stopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);

      animationRef.current = setInterval(() => {
        setAudioData(new Array(20).fill(0).map(() => Math.random() * 0.7 + 0.3));
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationRef.current) clearInterval(animationRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (animationRef.current) clearInterval(animationRef.current);
    };
  }, [isRecording]);

  const startRecording = () => {
    setIsRecording(true);
    setDuration(0);
  };

  const stopRecording = () => {
    setIsRecording(false);
    onRecordingComplete(duration > 0 ? duration : 1);
  };

  return (
    <div className="bg-bg-raised border border-border-default rounded-lg p-6">
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2 text-text-secondary text-sm">
          <span className={cn("font-mono", isRecording && "text-accent")}>
            {formatDuration(duration)}
          </span>
          <span>/ 1:00</span>
        </div>

        {isRecording && (
          <div className="flex items-center gap-1 h-12">
            {audioData.map((height, i) => (
              <div
                key={i}
                className="w-2 bg-accent rounded-full transition-all duration-75"
                style={{ height: `${height * 100}%` }}
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-4">
          {!isRecording ? (
            <button
              onClick={startRecording}
              disabled={isProcessing}
              className={cn(
                "flex items-center gap-2 px-6 py-2 rounded-lg font-medium text-sm interactive",
                "bg-accent text-bg-base hover:bg-accent-hover",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
              {isProcessing ? "Processing..." : "Start Recording"}
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className={cn(
                "flex items-center gap-2 px-6 py-2 rounded-lg font-medium text-sm interactive",
                "bg-color-error text-white hover:opacity-90"
              )}
            >
              <Square className="w-4 h-4 fill-current" />
              Stop Recording
            </button>
          )}
        </div>

        {isRecording && (
          <p className="text-xs text-text-tertiary animate-pulse">
            Recording... speak clearly
          </p>
        )}
      </div>
    </div>
  );
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
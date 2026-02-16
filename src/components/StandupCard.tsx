"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, CheckCircle2, Clock, User } from "lucide-react";
import { cn, formatDate, formatDuration } from "@/lib/utils";

interface Standup {
  id: string;
  name: string;
  role: string;
  date: string;
  duration: number;
  transcript: string;
  actionItems: string[];
  blockers: string[];
  hasBlocker: boolean;
  team: string;
}

interface StandupCardProps {
  standup: Standup;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

export function StandupCard({ standup, onDelete, isDeleting }: StandupCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={cn(
        "bg-bg-raised border border-border-default rounded-lg p-4 interactive",
        "hover:border-border-strong hover:bg-bg-hover",
        isDeleting && "opacity-0 scale-95 transition-all duration-300"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-full bg-bg-overlay flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-text-primary text-sm">
                {standup.name}
              </h3>
              <span className="text-xs text-text-tertiary">{standup.role}</span>
              {standup.hasBlocker && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-color-error/10 text-color-error">
                  <AlertTriangle className="w-3 h-3" />
                  Blocker
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-text-tertiary">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDuration(standup.duration)}
              </span>
              <span>{formatDate(standup.date)}</span>
              <span className="px-1.5 py-0.5 rounded bg-bg-overlay text-text-secondary">
                {standup.team}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => onDelete(standup.id)}
          className="p-2 text-text-tertiary hover:text-color-error hover:bg-color-error/10 rounded interactive flex-shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3">
        <p className={cn(
          "text-sm text-text-secondary leading-relaxed",
          !isExpanded && "line-clamp-2"
        )}>
          {standup.transcript}
        </p>
        {standup.transcript.length > 120 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-accent hover:text-accent-hover mt-1 interactive"
          >
            {isExpanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {(standup.actionItems.length > 0 || standup.blockers.length > 0) && (
        <div className="mt-4 space-y-3">
          {standup.actionItems.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-xs font-medium text-text-tertiary uppercase tracking-wider">
                Action Items
              </h4>
              <ul className="space-y-1">
                {standup.actionItems.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-text-secondary"
                  >
                    <CheckCircle2 className="w-4 h-4 text-color-success flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {standup.blockers.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-xs font-medium text-text-tertiary uppercase tracking-wider">
                Blockers
              </h4>
              <ul className="space-y-1">
                {standup.blockers.map((blocker, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-color-error"
                  >
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{blocker}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
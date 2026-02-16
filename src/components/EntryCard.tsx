'use client'

import { Card } from './Card'
import { Button } from './Button'
import { Play, Pause, Trash2, AlertCircle, CheckSquare } from 'lucide-react'
import { useState } from 'react'
import { cn, formatDate, formatDuration } from '@/lib/utils'

interface Entry {
  id: string
  userName: string
  date: string
  duration: number
  transcript: string
  actionItems: string[]
  blockers: string[]
  status: 'recorded' | 'transcribed' | 'analyzed'
}

interface EntryCardProps {
  entry: Entry
  onDelete: (id: string) => void
}

export function EntryCard({ entry, onDelete }: EntryCardProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = () => {
    setIsDeleting(true)
    setTimeout(() => {
      onDelete(entry.id)
    }, 150)
  }

  return (
    <Card className={cn(
      'space-y-3 transition-opacity duration-150',
      isDeleting && 'opacity-0'
    )}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-semibold text-sm">
            {entry.userName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h3 className="font-medium text-text-primary text-sm">{entry.userName}</h3>
            <p className="text-xs text-text-secondary">{formatDate(entry.date)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-tertiary font-variant-numeric">
            {formatDuration(entry.duration)}
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsPlaying(!isPlaying)}
            className="h-7 w-7 p-0"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleDelete}
            className="h-7 w-7 p-0 text-error hover:text-error hover:bg-error/10"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">
          {entry.transcript}
        </p>
      </div>

      {entry.actionItems.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
            <CheckSquare className="h-3.5 w-3.5" />
            <span>Action Items</span>
          </div>
          <ul className="space-y-1">
            {entry.actionItems.map((item, idx) => (
              <li key={idx} className="text-xs text-text-secondary pl-2 border-l-2 border-accent/30">
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {entry.blockers.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-error">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Blockers</span>
          </div>
          <ul className="space-y-1">
            {entry.blockers.map((blocker, idx) => (
              <li key={idx} className="text-xs text-error/80 pl-2 border-l-2 border-error/30">
                {blocker}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
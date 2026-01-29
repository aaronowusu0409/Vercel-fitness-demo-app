'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { BottomNav } from '@/components/bottom-nav'
import { LiveExerciseCard } from '@/components/live-exercise-card'
import { ArrowLeft, CheckCircle2, Clock, X } from 'lucide-react'
import { completeWorkoutSession, getExerciseLogs } from '@/lib/actions'
import type { WorkoutSession, ExerciseLog, Workout } from '@/lib/types'

interface LiveSessionClientProps {
  session: WorkoutSession & { workout: Workout & { exercises: Array<{ id: string; name: string; description: string | null; target_sets: number; target_reps: number; target_weight: number; sort_order: number }> } }
  initialLogs: ExerciseLog[]
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function LiveSessionClient({ session, initialLogs }: LiveSessionClientProps) {
  const router = useRouter()
  const [logs, setLogs] = useState<ExerciseLog[]>(initialLogs)
  const [isCompleting, setIsCompleting] = useState(false)
  const [isCanceling, setIsCanceling] = useState(false)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)

  // Calculate elapsed time
  useEffect(() => {
    const startTime = new Date(session.started_at).getTime()
    
    const updateElapsed = () => {
      const now = Date.now()
      setElapsedTime(Math.floor((now - startTime) / 1000))
    }
    
    updateElapsed()
    const interval = setInterval(updateElapsed, 1000)
    
    return () => clearInterval(interval)
  }, [session.started_at])

  useEffect(() => {
    const completedCount = logs.filter((log) => log.completed).length
    setCompletedCount(completedCount)
  }, [logs])

  const exercises = session.workout?.exercises || []
  
  // Calculate total sets and completed sets
  const totalSets = exercises.reduce((sum, ex) => sum + (ex.target_sets || 3), 0)
  const completedSets = logs.filter((log) => log.completed).length
  const progress = totalSets > 0 ? (completedSets / totalSets) * 100 : 0
  
  // Count exercises with all sets completed
  const completedExercises = exercises.filter(ex => {
    const exerciseLogs = logs.filter(log => log.exercise_id === ex.id && log.completed)
    return exerciseLogs.length >= (ex.target_sets || 3)
  }).length

  const refreshLogs = async () => {
    const updatedLogs = await getExerciseLogs(session.id)
    setLogs(updatedLogs)
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      await completeWorkoutSession(session.id, notes.trim() || undefined)
      router.push('/history')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    setLoading(true)
    try {
      await completeWorkoutSession(session.id, 'Canceled')
      router.push('/session')
    } finally {
      setLoading(false)
    }
  }

  // If session is already completed, redirect
  if (session.completed_at) {
    router.push('/history')
    return null
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto max-w-md px-4">
          <div className="flex h-14 items-center gap-3">
            <Dialog open={isCanceling} onOpenChange={setIsCanceling}>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 shrink-0"
                onClick={() => setIsCanceling(true)}
              >
                <X className="h-5 w-5" />
                <span className="sr-only">Cancel session</span>
              </Button>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cancel Workout?</DialogTitle>
                </DialogHeader>
                <p className="py-4 text-muted-foreground">
                  Are you sure you want to cancel this workout session? Your progress will be saved but marked as canceled.
                </p>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Keep Going</Button>
                  </DialogClose>
                  <Button variant="destructive" onClick={handleCancel} disabled={loading}>
                    {loading ? 'Canceling...' : 'Cancel Workout'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-semibold truncate">{session.workout?.name}</h1>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground shrink-0">
              <Clock className="h-4 w-4" />
              <span className="font-mono">{formatDuration(elapsedTime)}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="pb-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
              <span>{completedSets} of {totalSets} sets ({completedExercises}/{exercises.length} exercises)</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300 ease-out rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-6 space-y-4">
        {exercises.map((exercise) => {
          const exerciseLogs = logs.filter((log) => log.exercise_id === exercise.id)
          return (
            <LiveExerciseCard
              key={exercise.id}
              exercise={exercise}
              sessionId={session.id}
              existingLogs={exerciseLogs}
              onComplete={refreshLogs}
            />
          )
        })}

        {/* Complete Workout Button */}
        <div className="pt-4">
          <Dialog open={isCompleting} onOpenChange={setIsCompleting}>
            <Button
              onClick={() => setIsCompleting(true)}
              className="w-full min-h-[52px] gap-2 text-base"
              size="lg"
              disabled={completedSets === 0}
            >
              <CheckCircle2 className="h-5 w-5" />
              Finish Workout
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Complete Workout</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">
                    {completedSets}/{totalSets} sets
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {completedExercises}/{exercises.length} exercises in {formatDuration(elapsedTime)}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="session-notes">Notes (optional)</Label>
                  <Textarea
                    id="session-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="How did it go? Any notes for next time?"
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Keep Going</Button>
                </DialogClose>
                <Button onClick={handleComplete} disabled={loading}>
                  {loading ? 'Saving...' : 'Complete Workout'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}

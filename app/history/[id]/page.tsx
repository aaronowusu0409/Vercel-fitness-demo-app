import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getSessionDetails } from '@/lib/actions'
import { BottomNav } from '@/components/bottom-nav'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Calendar, Clock, Check, Target, Weight, MessageSquare } from 'lucide-react'

interface HistoryDetailPageProps {
  params: Promise<{ id: string }>
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function calculateDuration(startedAt: string, completedAt: string): string {
  const start = new Date(startedAt).getTime()
  const end = new Date(completedAt).getTime()
  const diffMinutes = Math.round((end - start) / 60000)
  
  if (diffMinutes < 60) {
    return `${diffMinutes} min`
  }
  
  const hours = Math.floor(diffMinutes / 60)
  const mins = diffMinutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

export default async function HistoryDetailPage({ params }: HistoryDetailPageProps) {
  const { id } = await params
  const data = await getSessionDetails(id)

  if (!data) {
    redirect('/history')
  }

  const { session, logs } = data
  const workout = session.workout
  const exercises = workout?.exercises || []
  
  // Group logs by exercise
  const logsByExercise = new Map<string, typeof logs>()
  for (const log of logs) {
    const exerciseId = log.exercise_id
    if (!logsByExercise.has(exerciseId)) {
      logsByExercise.set(exerciseId, [])
    }
    logsByExercise.get(exerciseId)!.push(log)
  }

  // Sort logs within each exercise by set_number
  for (const [, exerciseLogs] of logsByExercise) {
    exerciseLogs.sort((a, b) => a.set_number - b.set_number)
  }

  const totalSets = logs.length
  const completedSets = logs.filter(log => log.completed).length

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-md items-center gap-4 px-4">
          <Link href="/history">
            <Button variant="ghost" size="icon" className="shrink-0 h-10 w-10">
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">Back to history</span>
            </Button>
          </Link>
          <h1 className="text-lg font-semibold truncate">{workout?.name || 'Workout'}</h1>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-6 space-y-6">
        {/* Summary Card */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{session.completed_at ? formatDate(session.completed_at) : 'In progress'}</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>
                  {session.completed_at 
                    ? calculateDuration(session.started_at, session.completed_at)
                    : 'In progress'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Check className="h-4 w-4" />
                <span>{completedSets}/{totalSets} sets completed</span>
              </div>
            </div>
            {session.notes && session.notes !== 'Canceled' && (
              <div className="pt-2 border-t border-border">
                <div className="flex items-start gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-sm text-muted-foreground">{session.notes}</p>
                </div>
              </div>
            )}
            {session.notes === 'Canceled' && (
              <div className="pt-2 border-t border-border">
                <p className="text-sm text-destructive">Workout was canceled</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Exercises */}
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-muted-foreground">Exercises</h2>
          
          {exercises.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground">No exercises recorded</p>
              </CardContent>
            </Card>
          ) : (
            exercises.map((exercise) => {
              const exerciseLogs = logsByExercise.get(exercise.id) || []
              const exerciseCompleted = exerciseLogs.filter(l => l.completed).length
              
              return (
                <Card key={exercise.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <CardTitle className="text-base font-semibold">{exercise.name}</CardTitle>
                        {exercise.description && (
                          <p className="text-sm text-muted-foreground mt-1">{exercise.description}</p>
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground shrink-0">
                        {exerciseCompleted}/{exerciseLogs.length} sets
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {/* Target info */}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground pb-2 border-b border-border">
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        Target: {exercise.target_sets || 3} x {exercise.target_reps} @ {exercise.target_weight} lbs
                      </span>
                    </div>
                    
                    {/* Logged sets */}
                    {exerciseLogs.length > 0 ? (
                      <div className="space-y-1.5 pt-1">
                        {exerciseLogs.map((log) => (
                          <div 
                            key={log.id}
                            className={`flex items-center gap-3 p-2 rounded-lg text-sm ${
                              log.completed 
                                ? 'bg-primary/5 border border-primary/20' 
                                : 'bg-secondary/50'
                            }`}
                          >
                            <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium ${
                              log.completed ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                            }`}>
                              {log.set_number}
                            </div>
                            <div className="flex-1 flex items-center gap-4">
                              <span className="flex items-center gap-1">
                                <Target className="h-3 w-3 text-muted-foreground" />
                                {log.actual_reps} reps
                              </span>
                              <span className="flex items-center gap-1">
                                <Weight className="h-3 w-3 text-muted-foreground" />
                                {log.actual_weight} lbs
                              </span>
                            </div>
                            {log.completed && (
                              <Check className="h-4 w-4 text-primary shrink-0" />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground py-2">No sets recorded</p>
                    )}
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      <BottomNav />
    </main>
  )
}

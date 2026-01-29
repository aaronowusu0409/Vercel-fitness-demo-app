import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getWorkouts, getActiveSession } from '@/lib/actions'
import { BottomNav } from '@/components/bottom-nav'
import { StartSessionCard } from '@/components/start-session-card'
import { Play } from 'lucide-react'

async function SessionContent() {
  // Check if there's an active session first
  const activeSession = await getActiveSession()
  if (activeSession) {
    redirect(`/session/${activeSession.id}`)
  }

  const workouts = await getWorkouts()
  const workoutsWithExercises = workouts.filter(
    (w) => w.exercises && w.exercises.length > 0
  )

  if (workoutsWithExercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
          <Play className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold mb-2">No Workouts Available</h2>
        <p className="text-muted-foreground text-sm max-w-[260px]">
          Create a workout with exercises first, then come back here to start a session.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        Choose a workout to begin your session.
      </p>
      <div className="space-y-3">
        {workoutsWithExercises.map((workout) => (
          <StartSessionCard key={workout.id} workout={workout} />
        ))}
      </div>
    </div>
  )
}

function SessionSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-4 w-48 rounded bg-muted animate-pulse" />
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-[160px] rounded-xl bg-card animate-pulse border border-border"
          />
        ))}
      </div>
    </div>
  )
}

export default function SessionPage() {
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-md items-center px-4">
          <h1 className="text-xl font-bold tracking-tight">Start Session</h1>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-6">
        <Suspense fallback={<SessionSkeleton />}>
          <SessionContent />
        </Suspense>
      </div>

      <BottomNav />
    </main>
  )
}

import { Suspense } from 'react'
import { getWorkouts } from '@/lib/actions'
import { BottomNav } from '@/components/bottom-nav'
import { WorkoutCard } from '@/components/workout-card'
import { AddWorkoutForm } from '@/components/add-workout-form'
import { Dumbbell } from 'lucide-react'

async function WorkoutsList() {
  const workouts = await getWorkouts()

  if (workouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
          <Dumbbell className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold mb-2">No Workouts Yet</h2>
        <p className="text-muted-foreground text-sm max-w-[260px] mb-4">
          Create your first workout to start tracking your fitness journey. Add exercises from the library or create custom ones.
        </p>
        <AddWorkoutForm />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {workouts.map((workout) => (
        <WorkoutCard key={workout.id} workout={workout} />
      ))}
    </div>
  )
}

function WorkoutsListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-[120px] rounded-xl bg-card animate-pulse border border-border"
        />
      ))}
    </div>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
          <h1 className="text-xl font-bold tracking-tight">FitTrack</h1>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold">My Workouts</h2>
            <p className="text-sm text-muted-foreground">
              Tap a workout to view or edit
            </p>
          </div>
          <AddWorkoutForm />
        </div>

        <Suspense fallback={<WorkoutsListSkeleton />}>
          <WorkoutsList />
        </Suspense>
      </div>

      <BottomNav />
    </main>
  )
}

import { Suspense } from 'react'
import { getExerciseTemplates } from '@/lib/actions'
import { BottomNav } from '@/components/bottom-nav'
import { ExerciseTemplateList } from '@/components/exercise-template-list'

async function ExercisesContent() {
  const templates = await getExerciseTemplates()

  // Always show the list component - it handles empty state and has add functionality
  return <ExerciseTemplateList initialTemplates={templates} />
}

function ExercisesSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-32 rounded bg-muted animate-pulse" />
        <div className="h-10 w-10 rounded-lg bg-muted animate-pulse" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[120px] rounded-xl bg-card animate-pulse border border-border"
          />
        ))}
      </div>
    </div>
  )
}

export default function ExercisesPage() {
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-md items-center px-4">
          <h1 className="text-xl font-bold tracking-tight">Exercise Library</h1>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-6">
        <Suspense fallback={<ExercisesSkeleton />}>
          <ExercisesContent />
        </Suspense>
      </div>

      <BottomNav />
    </main>
  )
}

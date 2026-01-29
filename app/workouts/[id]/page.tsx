import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getWorkout } from '@/lib/actions'
import { BottomNav } from '@/components/bottom-nav'
import { WorkoutDetailClient } from './workout-detail-client'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

interface WorkoutPageProps {
  params: Promise<{ id: string }>
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const { id } = await params
  const workout = await getWorkout(id)

  if (!workout) {
    redirect('/')
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
              <ArrowLeft className="h-5 w-5" />
              <span className="sr-only">Back to workouts</span>
            </Button>
          </Link>
          <h1 className="text-lg font-semibold truncate">{workout.name}</h1>
        </div>
      </header>

      <WorkoutDetailClient workout={workout} />

      <BottomNav />
    </main>
  )
}

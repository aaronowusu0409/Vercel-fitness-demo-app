'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronRight, Dumbbell, Play } from 'lucide-react'
import { startWorkoutSession } from '@/lib/actions'
import type { Workout } from '@/lib/types'

interface StartSessionCardProps {
  workout: Workout
}

export function StartSessionCard({ workout }: StartSessionCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleStart = async () => {
    setLoading(true)
    try {
      const session = await startWorkoutSession(workout.id)
      router.push(`/session/${session.id}`)
    } finally {
      setLoading(false)
    }
  }

  const exerciseCount = workout.exercises?.length || 0

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">{workout.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {workout.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {workout.description}
          </p>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Dumbbell className="h-4 w-4" />
          <span>{exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'}</span>
        </div>
        <Button
          onClick={handleStart}
          disabled={loading || exerciseCount === 0}
          className="w-full min-h-[48px] gap-2"
        >
          {loading ? (
            'Starting...'
          ) : (
            <>
              <Play className="h-4 w-4" />
              Start Workout
              <ChevronRight className="h-4 w-4 ml-auto" />
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

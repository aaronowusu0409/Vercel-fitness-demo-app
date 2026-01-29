'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Check, Target, Weight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveExerciseLog } from '@/lib/actions'
import type { Exercise, ExerciseLog } from '@/lib/types'

interface SetData {
  reps: string
  weight: string
  completed: boolean
  saving: boolean
}

interface LiveExerciseCardProps {
  exercise: Exercise
  sessionId: string
  existingLogs?: ExerciseLog[]
  onComplete?: () => void
}

export function LiveExerciseCard({
  exercise,
  sessionId,
  existingLogs = [],
  onComplete,
}: LiveExerciseCardProps) {
  const targetSets = exercise.target_sets || 3
  
  // Initialize sets data
  const [sets, setSets] = useState<SetData[]>(() => {
    return Array.from({ length: targetSets }, (_, index) => {
      const existingLog = existingLogs.find(log => log.set_number === index + 1)
      return {
        reps: existingLog?.actual_reps?.toString() || exercise.target_reps?.toString() || '10',
        weight: existingLog?.actual_weight?.toString() || exercise.target_weight?.toString() || '0',
        completed: existingLog?.completed || false,
        saving: false
      }
    })
  })

  // Update when existingLogs change
  useEffect(() => {
    setSets(prev => 
      Array.from({ length: targetSets }, (_, index) => {
        const existingLog = existingLogs.find(log => log.set_number === index + 1)
        if (existingLog) {
          return {
            reps: existingLog.actual_reps?.toString() || exercise.target_reps?.toString() || '10',
            weight: existingLog.actual_weight?.toString() || exercise.target_weight?.toString() || '0',
            completed: existingLog.completed || false,
            saving: prev[index]?.saving || false
          }
        }
        return prev[index] || {
          reps: exercise.target_reps?.toString() || '10',
          weight: exercise.target_weight?.toString() || '0',
          completed: false,
          saving: false
        }
      })
    )
  }, [existingLogs, exercise, targetSets])

  const updateSet = (setIndex: number, field: 'reps' | 'weight', value: string) => {
    setSets(prev => prev.map((set, i) => 
      i === setIndex ? { ...set, [field]: value } : set
    ))
  }

  const handleSaveSet = async (setIndex: number, markComplete: boolean) => {
    setSets(prev => prev.map((set, i) => 
      i === setIndex ? { ...set, saving: true } : set
    ))
    
    try {
      const setData = sets[setIndex]
      await saveExerciseLog(
        sessionId,
        exercise.id,
        setIndex + 1, // set_number is 1-indexed
        Number.parseInt(setData.reps) || 0,
        Number.parseFloat(setData.weight) || 0,
        markComplete
      )
      
      setSets(prev => prev.map((set, i) => 
        i === setIndex ? { ...set, completed: markComplete, saving: false } : set
      ))
      
      // Check if all sets are completed
      const allComplete = sets.every((set, i) => 
        i === setIndex ? markComplete : set.completed
      )
      if (allComplete) {
        onComplete?.()
      }
    } catch (error) {
      setSets(prev => prev.map((set, i) => 
        i === setIndex ? { ...set, saving: false } : set
      ))
    }
  }

  const completedSets = sets.filter(s => s.completed).length
  const allComplete = completedSets === targetSets

  return (
    <Card className={cn(allComplete && 'border-primary/50 bg-primary/5')}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-semibold">
              {exercise.name}
            </CardTitle>
            {exercise.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {exercise.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {completedSets}/{targetSets}
            </span>
            {allComplete && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
                <Check className="h-4 w-4 text-primary-foreground" />
              </div>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Target className="h-3.5 w-3.5" />
            {targetSets} x {exercise.target_reps} reps
          </span>
          <span className="flex items-center gap-1">
            <Weight className="h-3.5 w-3.5" />
            {exercise.target_weight} lbs
          </span>
        </div>

        <div className="space-y-3">
          {sets.map((set, index) => (
            <div 
              key={index}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg border",
                set.completed ? "bg-primary/5 border-primary/30" : "bg-card border-border"
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium">
                {index + 1}
              </div>
              
              <div className="flex-1 grid grid-cols-2 gap-2">
                <div>
                  <label className="sr-only">Reps for set {index + 1}</label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    value={set.reps}
                    onChange={(e) => updateSet(index, 'reps', e.target.value)}
                    placeholder="Reps"
                    className="h-10 text-center font-medium"
                  />
                  <span className="text-xs text-muted-foreground text-center block mt-0.5">reps</span>
                </div>
                <div>
                  <label className="sr-only">Weight for set {index + 1}</label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    step="2.5"
                    value={set.weight}
                    onChange={(e) => updateSet(index, 'weight', e.target.value)}
                    placeholder="lbs"
                    className="h-10 text-center font-medium"
                  />
                  <span className="text-xs text-muted-foreground text-center block mt-0.5">lbs</span>
                </div>
              </div>

              {!set.completed ? (
                <Button
                  size="sm"
                  onClick={() => handleSaveSet(index, true)}
                  disabled={set.saving}
                  className="h-10 w-10 p-0 shrink-0"
                >
                  {set.saving ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleSaveSet(index, false)}
                  disabled={set.saving}
                  className="h-10 px-3 shrink-0 text-xs"
                >
                  {set.saving ? '...' : 'Undo'}
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

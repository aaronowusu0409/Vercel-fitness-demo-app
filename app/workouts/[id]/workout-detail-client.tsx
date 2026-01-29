'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { ExerciseItem } from '@/components/exercise-item'
import { AddExerciseForm } from '@/components/add-exercise-form'
import { Pencil, Play, Trash2, Dumbbell } from 'lucide-react'
import { updateWorkout, deleteWorkout, startWorkoutSession } from '@/lib/actions'
import type { Workout } from '@/lib/types'

interface WorkoutDetailClientProps {
  workout: Workout
}

export function WorkoutDetailClient({ workout }: WorkoutDetailClientProps) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [name, setName] = useState(workout.name)
  const [description, setDescription] = useState(workout.description || '')
  const [loading, setLoading] = useState(false)
  const [startingSession, setStartingSession] = useState(false)

  const handleUpdate = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      await updateWorkout(workout.id, name.trim(), description.trim() || undefined)
      setIsEditing(false)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    try {
      await deleteWorkout(workout.id)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleStartSession = async () => {
    setStartingSession(true)
    try {
      const session = await startWorkoutSession(workout.id)
      router.push(`/session/${session.id}`)
    } finally {
      setStartingSession(false)
    }
  }

  const exercises = workout.exercises || []

  return (
    <div className="mx-auto max-w-md px-4 py-6 space-y-6">
      {/* Workout Info */}
      <div className="space-y-2">
        {workout.description && (
          <p className="text-muted-foreground">{workout.description}</p>
        )}
        <div className="flex items-center gap-2">
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Workout</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-workout-name">Name</Label>
                  <Input
                    id="edit-workout-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Workout name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-workout-description">Description (optional)</Label>
                  <Textarea
                    id="edit-workout-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe this workout..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleUpdate} disabled={loading || !name.trim()}>
                  {loading ? 'Saving...' : 'Save'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isDeleting} onOpenChange={setIsDeleting}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive bg-transparent">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Workout</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-3">
                <p className="text-muted-foreground">
                  Are you sure you want to delete &quot;{workout.name}&quot;?
                </p>
                {exercises.length > 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                    <Dumbbell className="h-5 w-5 text-destructive shrink-0" />
                    <p className="text-sm text-destructive">
                      This will also delete {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'} in this workout.
                    </p>
                  </div>
                )}
                <p className="text-sm text-muted-foreground">
                  This action cannot be undone.
                </p>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleDelete} disabled={loading}>
                  {loading ? 'Deleting...' : 'Delete Workout'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Start Session Button */}
      {exercises.length > 0 && (
        <Button
          onClick={handleStartSession}
          disabled={startingSession}
          className="w-full min-h-[52px] gap-2 text-base"
          size="lg"
        >
          <Play className="h-5 w-5" />
          {startingSession ? 'Starting...' : 'Start Workout Session'}
        </Button>
      )}

      {/* Exercises Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Exercises</h2>
          <span className="text-sm text-muted-foreground">
            {exercises.length} {exercises.length === 1 ? 'exercise' : 'exercises'}
          </span>
        </div>

        {exercises.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary mb-4">
              <Dumbbell className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="font-medium mb-1">No Exercises Yet</h3>
            <p className="text-sm text-muted-foreground max-w-[220px] mb-4">
              Add exercises to this workout to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {exercises.map((exercise) => (
              <ExerciseItem
                key={exercise.id}
                exercise={exercise}
                onUpdate={() => router.refresh()}
              />
            ))}
          </div>
        )}

        <AddExerciseForm
          workoutId={workout.id}
          onAdd={() => router.refresh()}
        />
      </div>
    </div>
  )
}

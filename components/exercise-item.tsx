'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Pencil, Trash2, Target, Weight } from 'lucide-react'
import { updateExercise, deleteExercise } from '@/lib/actions'
import type { Exercise } from '@/lib/types'

interface ExerciseItemProps {
  exercise: Exercise
  onUpdate?: () => void
}

export function ExerciseItem({ exercise, onUpdate }: ExerciseItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [name, setName] = useState(exercise.name)
  const [description, setDescription] = useState(exercise.description || '')
  const [targetSets, setTargetSets] = useState(exercise.target_sets?.toString() || '3')
  const [targetReps, setTargetReps] = useState(exercise.target_reps?.toString() || '10')
  const [targetWeight, setTargetWeight] = useState(exercise.target_weight?.toString() || '0')
  const [loading, setLoading] = useState(false)

  const handleUpdate = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      await updateExercise(
        exercise.id,
        name.trim(),
        description.trim() || undefined,
        Number.parseInt(targetSets) || 3,
        Number.parseInt(targetReps) || 10,
        Number.parseFloat(targetWeight) || 0
      )
      setIsEditing(false)
      onUpdate?.()
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    try {
      await deleteExercise(exercise.id)
      setIsDeleting(false)
      onUpdate?.()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-foreground truncate">{exercise.name}</h3>
          {exercise.description && (
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
              {exercise.description}
            </p>
          )}
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" />
              {exercise.target_sets || 3} x {exercise.target_reps} reps
            </span>
            <span className="flex items-center gap-1">
              <Weight className="h-3.5 w-3.5" />
              {exercise.target_weight} lbs
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit exercise</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Exercise</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Exercise name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description (optional)</Label>
                  <Input
                    id="edit-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="edit-sets">Sets</Label>
                    <Input
                      id="edit-sets"
                      type="number"
                      inputMode="numeric"
                      value={targetSets}
                      onChange={(e) => setTargetSets(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-reps">Reps</Label>
                    <Input
                      id="edit-reps"
                      type="number"
                      inputMode="numeric"
                      value={targetReps}
                      onChange={(e) => setTargetReps(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-weight">lbs</Label>
                    <Input
                      id="edit-weight"
                      type="number"
                      inputMode="decimal"
                      step="2.5"
                      value={targetWeight}
                      onChange={(e) => setTargetWeight(e.target.value)}
                    />
                  </div>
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
              <Button variant="ghost" size="icon" className="h-10 w-10 text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete exercise</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Exercise</DialogTitle>
              </DialogHeader>
              <p className="py-4 text-muted-foreground">
                Are you sure you want to delete &quot;{exercise.name}&quot;? This action cannot be undone.
              </p>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleDelete} disabled={loading}>
                  {loading ? 'Deleting...' : 'Delete'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  )
}

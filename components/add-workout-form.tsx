'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { Plus, ArrowLeft, ArrowRight, Dumbbell, Check } from 'lucide-react'
import { createWorkout, bulkCreateExercises, getExerciseTemplates } from '@/lib/actions'
import type { ExerciseTemplate } from '@/lib/types'

type Step = 'details' | 'exercises'

export function AddWorkoutForm() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState<Step>('details')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [templates, setTemplates] = useState<ExerciseTemplate[]>([])
  const [selectedExercises, setSelectedExercises] = useState<Set<string>>(new Set())
  const [loadingTemplates, setLoadingTemplates] = useState(false)

  const resetForm = () => {
    setName('')
    setDescription('')
    setStep('details')
    setSelectedExercises(new Set())
  }

  useEffect(() => {
    if (isOpen && step === 'exercises' && templates.length === 0) {
      setLoadingTemplates(true)
      getExerciseTemplates()
        .then(setTemplates)
        .finally(() => setLoadingTemplates(false))
    }
  }, [isOpen, step, templates.length])

  const handleNextStep = () => {
    if (!name.trim()) return
    setStep('exercises')
  }

  const handleBack = () => {
    setStep('details')
  }

  const toggleExercise = (templateId: string) => {
    setSelectedExercises(prev => {
      const next = new Set(prev)
      if (next.has(templateId)) {
        next.delete(templateId)
      } else {
        next.add(templateId)
      }
      return next
    })
  }

  const handleSubmit = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      const workout = await createWorkout(name.trim(), description.trim() || undefined)
      
      // Add selected exercises
      if (selectedExercises.size > 0) {
        const exercisesToAdd = templates
          .filter(t => selectedExercises.has(t.id))
          .map(t => ({
            name: t.name,
            description: t.description || undefined,
          }))
        await bulkCreateExercises(workout.id, exercisesToAdd)
      }
      
      resetForm()
      setIsOpen(false)
      router.push(`/workouts/${workout.id}`)
    } finally {
      setLoading(false)
    }
  }

  const handleSkipExercises = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      const workout = await createWorkout(name.trim(), description.trim() || undefined)
      resetForm()
      setIsOpen(false)
      router.push(`/workouts/${workout.id}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open)
      if (!open) resetForm()
    }}>
      <DialogTrigger asChild>
        <Button size="icon" className="h-12 w-12 rounded-full shadow-lg">
          <Plus className="h-6 w-6" />
          <span className="sr-only">Create new workout</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[360px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {step === 'details' ? 'Create New Workout' : 'Select Exercises'}
          </DialogTitle>
        </DialogHeader>
        
        {step === 'details' ? (
          <>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="workout-name">Workout Name</Label>
                <Input
                  id="workout-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Upper Body Day"
                  className="h-12"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workout-description">Description (optional)</Label>
                <Textarea
                  id="workout-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe this workout..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter className="flex-row gap-2">
              <Button 
                variant="outline" 
                onClick={() => setIsOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleNextStep} 
                disabled={!name.trim()}
                className="flex-1 gap-2"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-2 -mx-6 px-6">
              {loadingTemplates ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : templates.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary mb-3">
                    <Dumbbell className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground max-w-[200px]">
                    No exercises in your library yet. You can add exercises later from the workout page.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground mb-3">
                    Select exercises to include ({selectedExercises.size} selected)
                  </p>
                  {templates.map((template) => {
                    const isSelected = selectedExercises.has(template.id)
                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => toggleExercise(template.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-colors text-left ${
                          isSelected 
                            ? 'border-primary bg-primary/10' 
                            : 'border-border hover:border-primary/50 bg-card'
                        }`}
                      >
                        <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                          isSelected 
                            ? 'border-primary bg-primary text-primary-foreground' 
                            : 'border-muted-foreground/30'
                        }`}>
                          {isSelected && <Check className="h-4 w-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{template.name}</p>
                          {template.description && (
                            <p className="text-xs text-muted-foreground truncate">
                              {template.description}
                            </p>
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            <DialogFooter className="flex-row gap-2 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={handleBack}
                className="gap-2 bg-transparent"
                disabled={loading}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button 
                variant="ghost" 
                onClick={handleSkipExercises}
                disabled={loading}
                className="flex-1"
              >
                {loading ? 'Creating...' : 'Skip'}
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={loading || selectedExercises.size === 0}
                className="flex-1"
              >
                {loading ? 'Creating...' : `Add ${selectedExercises.size > 0 ? selectedExercises.size : ''}`}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

'use client'

import React from "react"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Plus, 
  Dumbbell,
  Target,
  Zap,
  Heart,
  Flame,
  Activity,
  Trophy,
  Star,
  Check
} from 'lucide-react'
import { createExercise, getExerciseTemplates } from '@/lib/actions'
import type { ExerciseTemplate } from '@/lib/types'

const iconComponents: Record<string, React.ElementType> = {
  dumbbell: Dumbbell,
  target: Target,
  zap: Zap,
  heart: Heart,
  flame: Flame,
  activity: Activity,
  trophy: Trophy,
  star: Star,
}

function getIconComponent(iconName: string) {
  return iconComponents[iconName] || Dumbbell
}

interface AddExerciseFormProps {
  workoutId: string
  onAdd?: () => void
}

export function AddExerciseForm({ workoutId, onAdd }: AddExerciseFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [tab, setTab] = useState<string>('templates')
  
  // Templates state
  const [templates, setTemplates] = useState<ExerciseTemplate[]>([])
  const [loadingTemplates, setLoadingTemplates] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<ExerciseTemplate | null>(null)
  
  // Manual entry state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [targetSets, setTargetSets] = useState('3')
  const [targetReps, setTargetReps] = useState('10')
  const [targetWeight, setTargetWeight] = useState('0')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen && templates.length === 0) {
      setLoadingTemplates(true)
      getExerciseTemplates()
        .then(setTemplates)
        .finally(() => setLoadingTemplates(false))
    }
  }, [isOpen, templates.length])

  const resetForm = () => {
    setName('')
    setDescription('')
    setTargetSets('3')
    setTargetReps('10')
    setTargetWeight('0')
    setSelectedTemplate(null)
    setTab('templates')
  }

  const handleSubmitManual = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      await createExercise(
        workoutId,
        name.trim(),
        description.trim() || undefined,
        Number.parseInt(targetSets) || 3,
        Number.parseInt(targetReps) || 10,
        Number.parseFloat(targetWeight) || 0
      )
      resetForm()
      setIsOpen(false)
      onAdd?.()
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitFromTemplate = async () => {
    if (!selectedTemplate) return
    setLoading(true)
    try {
      await createExercise(
        workoutId,
        selectedTemplate.name,
        selectedTemplate.description || undefined,
        Number.parseInt(targetSets) || 3,
        Number.parseInt(targetReps) || 10,
        Number.parseFloat(targetWeight) || 0
      )
      resetForm()
      setIsOpen(false)
      onAdd?.()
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
        <Button className="w-full min-h-[48px]">
          <Plus className="mr-2 h-5 w-5" />
          Add Exercise
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[360px] max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Exercise</DialogTitle>
        </DialogHeader>
        
        <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="templates">From Library</TabsTrigger>
            <TabsTrigger value="manual">Custom</TabsTrigger>
          </TabsList>
          
          <TabsContent value="templates" className="flex-1 overflow-hidden flex flex-col mt-4 space-y-4">
            {loadingTemplates ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            ) : templates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Dumbbell className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  No exercise templates yet.
                </p>
                <Button 
                  variant="link" 
                  className="mt-1 p-0 h-auto text-primary"
                  onClick={() => setTab('manual')}
                >
                  Create a custom exercise
                </Button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto -mx-2 px-2 space-y-2 max-h-[200px]">
                  {templates.map((template) => {
                    const IconComp = getIconComponent(template.icon)
                    const isSelected = selectedTemplate?.id === template.id
                    return (
                      <Card
                        key={template.id}
                        onClick={() => setSelectedTemplate(isSelected ? null : template)}
                        className={`p-3 cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                            isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
                          }`}>
                            {isSelected ? <Check className="h-5 w-5" /> : <IconComp className="h-5 w-5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-foreground">{template.name}</p>
                            {template.description && (
                              <p className="text-xs text-muted-foreground truncate">{template.description}</p>
                            )}
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
                
                {selectedTemplate && (
                  <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border">
                    <div className="space-y-1.5">
                      <Label htmlFor="template-sets" className="text-xs">Sets</Label>
                      <Input
                        id="template-sets"
                        type="number"
                        inputMode="numeric"
                        value={targetSets}
                        onChange={(e) => setTargetSets(e.target.value)}
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="template-reps" className="text-xs">Reps</Label>
                      <Input
                        id="template-reps"
                        type="number"
                        inputMode="numeric"
                        value={targetReps}
                        onChange={(e) => setTargetReps(e.target.value)}
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="template-weight" className="text-xs">lbs</Label>
                      <Input
                        id="template-weight"
                        type="number"
                        inputMode="decimal"
                        step="2.5"
                        value={targetWeight}
                        onChange={(e) => setTargetWeight(e.target.value)}
                        className="h-11"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
            
            <DialogFooter className="pt-2">
              <DialogClose asChild>
                <Button variant="outline" className="flex-1 bg-transparent">Cancel</Button>
              </DialogClose>
              <Button 
                onClick={handleSubmitFromTemplate} 
                disabled={loading || !selectedTemplate}
                className="flex-1"
              >
                {loading ? 'Adding...' : 'Add Exercise'}
              </Button>
            </DialogFooter>
          </TabsContent>
          
          <TabsContent value="manual" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Bench Press"
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description or notes"
                className="h-11"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="sets">Sets</Label>
                <Input
                  id="sets"
                  type="number"
                  inputMode="numeric"
                  value={targetSets}
                  onChange={(e) => setTargetSets(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reps">Reps</Label>
                <Input
                  id="reps"
                  type="number"
                  inputMode="numeric"
                  value={targetReps}
                  onChange={(e) => setTargetReps(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">lbs</Label>
                <Input
                  id="weight"
                  type="number"
                  inputMode="decimal"
                  step="2.5"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(e.target.value)}
                  className="h-11"
                />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <DialogClose asChild>
                <Button variant="outline" className="flex-1 bg-transparent">Cancel</Button>
              </DialogClose>
              <Button 
                onClick={handleSubmitManual} 
                disabled={loading || !name.trim()}
                className="flex-1"
              >
                {loading ? 'Adding...' : 'Add Exercise'}
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

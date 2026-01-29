'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  createExerciseTemplate, 
  updateExerciseTemplate, 
  deleteExerciseTemplate 
} from '@/lib/actions'
import type { ExerciseTemplate } from '@/lib/types'
import { 
  Plus, 
  MoreVertical, 
  Pencil, 
  Trash2,
  Dumbbell,
  Target,
  Zap,
  Heart,
  Flame,
  Activity,
  Trophy,
  Star
} from 'lucide-react'

const iconOptions = [
  { value: 'dumbbell', label: 'Dumbbell', Icon: Dumbbell },
  { value: 'target', label: 'Target', Icon: Target },
  { value: 'zap', label: 'Zap', Icon: Zap },
  { value: 'heart', label: 'Heart', Icon: Heart },
  { value: 'flame', label: 'Flame', Icon: Flame },
  { value: 'activity', label: 'Activity', Icon: Activity },
  { value: 'trophy', label: 'Trophy', Icon: Trophy },
  { value: 'star', label: 'Star', Icon: Star },
]

function getIconComponent(iconName: string) {
  const iconOption = iconOptions.find(opt => opt.value === iconName)
  return iconOption?.Icon || Dumbbell
}

interface ExerciseTemplateListProps {
  initialTemplates: ExerciseTemplate[]
}

export function ExerciseTemplateList({ initialTemplates }: ExerciseTemplateListProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [templates, setTemplates] = useState(initialTemplates)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<ExerciseTemplate | null>(null)
  
  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('dumbbell')

  const resetForm = () => {
    setName('')
    setDescription('')
    setIcon('dumbbell')
    setEditingTemplate(null)
  }

  const handleAdd = () => {
    if (!name.trim()) return
    
    startTransition(async () => {
      const newTemplate = await createExerciseTemplate(name, description || undefined, icon)
      setTemplates(prev => [...prev, newTemplate].sort((a, b) => a.name.localeCompare(b.name)))
      resetForm()
      setIsAddOpen(false)
      router.refresh()
    })
  }

  const handleUpdate = () => {
    if (!editingTemplate || !name.trim()) return
    
    startTransition(async () => {
      const updated = await updateExerciseTemplate(
        editingTemplate.id, 
        name, 
        description || undefined, 
        icon
      )
      setTemplates(prev => 
        prev.map(t => t.id === updated.id ? updated : t).sort((a, b) => a.name.localeCompare(b.name))
      )
      resetForm()
      router.refresh()
    })
  }

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteExerciseTemplate(id)
      setTemplates(prev => prev.filter(t => t.id !== id))
      router.refresh()
    })
  }

  const openEdit = (template: ExerciseTemplate) => {
    setEditingTemplate(template)
    setName(template.name)
    setDescription(template.description || '')
    setIcon(template.icon)
  }

  // Empty state component
  if (templates.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
            <Dumbbell className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold mb-2">No Exercises Yet</h2>
          <p className="text-muted-foreground text-sm max-w-[260px] mb-6">
            Add your first exercise to start building your workout library.
          </p>
          <Dialog open={isAddOpen} onOpenChange={(open) => {
            setIsAddOpen(open)
            if (!open) resetForm()
          }}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6">
                <Plus className="h-5 w-5 mr-2" />
                Add Exercise
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px]">
              <DialogHeader>
                <DialogTitle>Add Exercise</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium">Name</label>
                  <Input
                    id="name"
                    placeholder="e.g., Bench Press"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="description" className="text-sm font-medium">Description</label>
                  <Textarea
                    id="description"
                    placeholder="Brief description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Icon</label>
                  <div className="grid grid-cols-4 gap-2">
                    {iconOptions.map((opt) => {
                      const IconComp = opt.Icon
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setIcon(opt.value)}
                          className={`flex h-12 w-full items-center justify-center rounded-lg border-2 transition-colors ${
                            icon === opt.value 
                              ? 'border-primary bg-primary/10 text-primary' 
                              : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                          }`}
                        >
                          <IconComp className="h-5 w-5" />
                        </button>
                      )
                    })}
                  </div>
                </div>
                <Button 
                  onClick={handleAdd} 
                  className="w-full h-12" 
                  disabled={!name.trim() || isPending}
                >
                  {isPending ? 'Adding...' : 'Add Exercise'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {templates.length} exercise{templates.length !== 1 ? 's' : ''} available
        </p>
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open)
          if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button size="icon" className="h-10 w-10 rounded-lg">
              <Plus className="h-5 w-5" />
              <span className="sr-only">Add exercise</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[340px]">
            <DialogHeader>
              <DialogTitle>Add Exercise</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">Name</label>
                <Input
                  id="name"
                  placeholder="e.g., Bench Press"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">Description</label>
                <Textarea
                  id="description"
                  placeholder="Brief description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Icon</label>
                <div className="grid grid-cols-4 gap-2">
                  {iconOptions.map((opt) => {
                    const IconComp = opt.Icon
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setIcon(opt.value)}
                        className={`flex h-12 w-full items-center justify-center rounded-lg border-2 transition-colors ${
                          icon === opt.value 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                        }`}
                      >
                        <IconComp className="h-5 w-5" />
                      </button>
                    )
                  })}
                </div>
              </div>
              <Button 
                onClick={handleAdd} 
                className="w-full h-12" 
                disabled={!name.trim() || isPending}
              >
                {isPending ? 'Adding...' : 'Add Exercise'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingTemplate} onOpenChange={(open) => {
        if (!open) resetForm()
      }}>
        <DialogContent className="max-w-[340px]">
          <DialogHeader>
            <DialogTitle>Edit Exercise</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label htmlFor="edit-name" className="text-sm font-medium">Name</label>
              <Input
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="edit-description" className="text-sm font-medium">Description</label>
              <Textarea
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Icon</label>
              <div className="grid grid-cols-4 gap-2">
                {iconOptions.map((opt) => {
                  const IconComp = opt.Icon
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setIcon(opt.value)}
                      className={`flex h-12 w-full items-center justify-center rounded-lg border-2 transition-colors ${
                        icon === opt.value 
                          ? 'border-primary bg-primary/10 text-primary' 
                          : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      <IconComp className="h-5 w-5" />
                    </button>
                  )
                })}
              </div>
            </div>
            <Button 
              onClick={handleUpdate} 
              className="w-full h-12" 
              disabled={!name.trim() || isPending}
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Exercise Grid */}
      <div className="grid grid-cols-2 gap-3">
        {templates.map((template) => {
          const IconComp = getIconComponent(template.icon)
          return (
            <Card 
              key={template.id} 
              className="relative p-4 bg-card border-border"
            >
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 text-muted-foreground"
                  >
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">Options</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEdit(template)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete(template.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-3">
                <IconComp className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-sm leading-tight mb-1 pr-8 text-foreground">
                {template.name}
              </h3>
              {template.description && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {template.description}
                </p>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}

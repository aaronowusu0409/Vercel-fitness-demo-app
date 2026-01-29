import { Suspense } from 'react'
import Link from 'next/link'
import { getSessionHistory } from '@/lib/actions'
import { BottomNav } from '@/components/bottom-nav'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { History, Calendar, Clock, ChevronRight } from 'lucide-react'

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function formatTime(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function calculateDuration(startedAt: string, completedAt: string): string {
  const start = new Date(startedAt).getTime()
  const end = new Date(completedAt).getTime()
  const diffMinutes = Math.round((end - start) / 60000)
  
  if (diffMinutes < 60) {
    return `${diffMinutes} min`
  }
  
  const hours = Math.floor(diffMinutes / 60)
  const mins = diffMinutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

async function HistoryList() {
  const sessions = await getSessionHistory()

  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
          <History className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold mb-2">No Workout History</h2>
        <p className="text-muted-foreground text-sm max-w-[260px]">
          Complete your first workout session to see your history here.
        </p>
      </div>
    )
  }

  // Group sessions by date
  const groupedSessions: Record<string, typeof sessions> = {}
  for (const session of sessions) {
    const dateKey = new Date(session.completed_at!).toDateString()
    if (!groupedSessions[dateKey]) {
      groupedSessions[dateKey] = []
    }
    groupedSessions[dateKey].push(session)
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedSessions).map(([dateKey, daySessions]) => (
        <div key={dateKey} className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(daySessions[0].completed_at!)}</span>
          </div>
          <div className="space-y-3">
            {daySessions.map((session) => (
              <Link key={session.id} href={`/history/${session.id}`}>
                <Card className="hover:border-primary/30 transition-colors cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base font-semibold">
                        {(session.workout as { name: string })?.name || 'Workout'}
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          {formatTime(session.completed_at!)}
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {calculateDuration(session.started_at, session.completed_at!)}
                      </span>
                    </div>
                    {session.notes && session.notes !== 'Canceled' && (
                      <p className="mt-2 text-sm text-muted-foreground border-l-2 border-border pl-3 line-clamp-1">
                        {session.notes}
                      </p>
                    )}
                    {session.notes === 'Canceled' && (
                      <p className="mt-2 text-sm text-destructive">
                        Workout canceled
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function HistorySkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="h-4 w-24 rounded bg-muted animate-pulse" />
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-[100px] rounded-xl bg-card animate-pulse border border-border"
          />
        ))}
      </div>
    </div>
  )
}

export default function HistoryPage() {
  return (
    <main className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-md items-center px-4">
          <h1 className="text-xl font-bold tracking-tight">History</h1>
        </div>
      </header>

      <div className="mx-auto max-w-md px-4 py-6">
        <Suspense fallback={<HistorySkeleton />}>
          <HistoryList />
        </Suspense>
      </div>

      <BottomNav />
    </main>
  )
}

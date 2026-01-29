import { redirect } from 'next/navigation'
import { getWorkoutSession, getExerciseLogs } from '@/lib/actions'
import { LiveSessionClient } from './live-session-client'

interface LiveSessionPageProps {
  params: Promise<{ id: string }>
}

export default async function LiveSessionPage({ params }: LiveSessionPageProps) {
  const { id } = await params
  const session = await getWorkoutSession(id)

  if (!session) {
    redirect('/session')
  }

  const exerciseLogs = await getExerciseLogs(id)

  return <LiveSessionClient session={session} initialLogs={exerciseLogs} />
}

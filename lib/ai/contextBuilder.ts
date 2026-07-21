import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import { normalizeUserType } from './personalityConfig'

export async function buildAIContext(userId: string): Promise<string> {
  const supabase = await createClient()

  // 1. Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  const userName = profile?.name ?? 'User'
  const dbUserType = profile?.user_type
  const userType = normalizeUserType(dbUserType)

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const now = new Date()

  // 2. Fetch routines, goals, and recent activity logs in parallel
  const [routinesRes, goalsRes, logsRes, connectionsRes] = await Promise.all([
    supabase.from('routines').select('*').eq('user_id', userId).eq('is_active', true),
    supabase.from('goals').select('*').eq('user_id', userId).eq('status', 'active'),
    supabase.from('activity_logs').select('*').eq('user_id', userId).order('completed_at', { ascending: false }).limit(5),
    supabase.from('family_connections').select('*').eq('status', 'accepted').or(`owner_id.eq.${userId},member_id.eq.${userId}`),
  ])

  // Process Routines
  const routinesList = routinesRes.data || []
  const todayRoutines = routinesList.filter(r => r.next_due <= todayStr)
  const pendingRoutines = routinesList.filter(r => r.next_due < todayStr)

  // Process Goals
  const goalsList = goalsRes.data || []

  // Process Activity Logs
  const logsList = logsRes.data || []

  // Build connection and permissions details if Family Sharing is active
  let sharedInfoStr = 'No active family sharing connections.'
  const connections = connectionsRes.data || []
  if (connections.length > 0) {
    const connectionDetails = await Promise.all(
      connections.map(async (conn) => {
        const isOwner = conn.owner_id === userId
        const otherUserId = isOwner ? conn.member_id : conn.owner_id

        const { data: otherProfile } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', otherUserId)
          .maybeSingle()

        const { data: permissions } = await supabase
          .from('shared_permissions')
          .select('*')
          .eq('connection_id', conn.id)

        const outgoing = permissions?.find(p => p.grantor_id === userId)
        const incoming = permissions?.find(p => p.grantor_id === otherUserId)

        const outgoingList: string[] = []
        if (outgoing?.share_routines) outgoingList.push('routines')
        if (outgoing?.share_medicines) outgoingList.push('medicines')
        if (outgoing?.share_emergency) outgoingList.push('emergency info')
        if (outgoing?.share_goals) outgoingList.push('goals')

        const incomingList: string[] = []
        if (incoming?.share_routines) incomingList.push('routines')
        if (incoming?.share_medicines) incomingList.push('medicines')
        if (incoming?.share_emergency) incomingList.push('emergency info')
        if (incoming?.share_goals) incomingList.push('goals')

        return `- Connection with ${otherProfile?.name || 'Family Member'} (${conn.relationship || 'Related'}):
  * You share with them: ${outgoingList.length > 0 ? outgoingList.join(', ') : 'nothing'}
  * They share with you: ${incomingList.length > 0 ? incomingList.join(', ') : 'nothing'}`
      })
    )
    sharedInfoStr = connectionDetails.join('\n')
  }

  // Format routines block
  const routinesStr = todayRoutines.length > 0
    ? todayRoutines.map(r => `- ${r.title} (due: ${r.next_due}, reminder: ${r.reminder_time || 'none'})`).join('\n')
    : 'No routines scheduled for today.'

  const pendingStr = pendingRoutines.length > 0
    ? pendingRoutines.map(r => `- ${r.title} (overdue since: ${r.next_due})`).join('\n')
    : 'No overdue routines.'

  // Format goals block
  const goalsStr = goalsList.length > 0
    ? goalsList.map(g => `- ${g.title} (${g.status})`).join('\n')
    : 'No active goals.'

  // Format activity logs block
  const logsStr = logsList.length > 0
    ? logsList.map(l => `- ${l.title} (completed: ${l.completed_at})`).join('\n')
    : 'No recent activity logs.'

  // Format emergency block (if Elder)
  let emergencyStr = ''
  if (userType === 'elder' && profile) {
    emergencyStr = `
Emergency Information:
- Blood Group: ${profile.blood_group || 'Not specified'}
- Doctor Name: ${profile.doctor_name || 'Not specified'}
- Doctor Phone: ${profile.doctor_phone || 'Not specified'}
- Emergency Contact: ${profile.emergency_contact_name || 'Not specified'} (${profile.emergency_contact_phone || 'Not specified'})
- Medical Notes: ${profile.medical_notes || 'None recorded'}`
  }

  return `User Name: ${userName}
Role: ${userType}
Current Date: ${format(now, 'EEEE, MMMM d, yyyy')}
Current Time: ${format(now, 'h:mm a')}

Routines Due Today:
${routinesStr}

Overdue Routines:
${pendingStr}

Active Goals:
${goalsStr}

Recent Activity (Last 5 completed actions):
${logsStr}
${emergencyStr}

Family Sharing connections status:
${sharedInfoStr}`
}

import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import type { Profile, Routine, Goal } from '@/types'

// GET /api/family/shared?memberId=XYZ - Retrieve shared data for a connected family member
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')

    if (!memberId) {
      return NextResponse.json({ data: null, error: 'Member ID parameter is required.' }, { status: 400 })
    }

    // 1. Verify that a active/accepted connection exists between user.id and memberId
    const { data: connection, error: connErr } = await supabase
      .from('family_connections')
      .select('*')
      .eq('status', 'accepted')
      .or(`and(owner_id.eq.${user.id},member_id.eq.${memberId}),and(owner_id.eq.${memberId},member_id.eq.${user.id})`)
      .maybeSingle()

    if (connErr || !connection) {
      return NextResponse.json({ data: null, error: 'Access denied. You are not connected with this family member.' }, { status: 403 })
    }

    // 2. Fetch the permissions established by the target family member (grantor)
    const { data: permission, error: permErr } = await supabase
      .from('shared_permissions')
      .select('*')
      .eq('connection_id', connection.id)
      .eq('grantor_id', memberId)
      .maybeSingle()

    if (permErr) {
      return NextResponse.json({ data: null, error: 'Failed to retrieve sharing permissions.' }, { status: 500 })
    }

    // Default to secure (all-false) permissions if row is missing
    const activePermission = permission || {
      share_routines: false,
      share_medicines: false,
      share_emergency: false,
      share_goals: false,
    }

    // Assemble the shared data payload based on permissions
    const sharedData = {
      routines: null as Routine[] | null,
      medicines: null as Routine[] | null,
      emergency: null as Profile | null,
      goals: null as Goal[] | null,
    }

    const promises: Promise<void>[] = []

    // Fetch Routines (excluding medicines)
    if (activePermission.share_routines) {
      promises.push(
        (async () => {
          const { data: routines } = await supabase
            .from('routines')
            .select('*')
            .eq('user_id', memberId)
            .eq('is_active', true)
            .not('title', 'ilike', '%medicine%')
            .not('title', 'ilike', '%pill%')
            .not('title', 'ilike', '%dose%')
            .not('title', 'ilike', '%med%')
            .order('next_due', { ascending: true })
          sharedData.routines = routines || []
        })()
      )
    }

    // Fetch Medicines
    if (activePermission.share_medicines) {
      const todayStr = format(new Date(), 'yyyy-MM-dd')
      promises.push(
        (async () => {
          const { data: medicines } = await supabase
            .from('routines')
            .select('*')
            .eq('user_id', memberId)
            .eq('is_active', true)
            .lte('next_due', todayStr)
            .or('title.ilike.%medicine%,title.ilike.%pill%,title.ilike.%dose%,title.ilike.%med%')
            .order('reminder_time', { ascending: true })
          sharedData.medicines = medicines || []
        })()
      )
    }

    // Fetch Emergency Information (from profile)
    if (activePermission.share_emergency) {
      promises.push(
        (async () => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', memberId)
            .maybeSingle()
          sharedData.emergency = profile || null
        })()
      )
    }

    // Fetch Goals
    if (activePermission.share_goals) {
      promises.push(
        (async () => {
          const { data: goals } = await supabase
            .from('goals')
            .select('*')
            .eq('user_id', memberId)
            .eq('status', 'active')
            .order('created_at', { ascending: false })
          sharedData.goals = goals || []
        })()
      )
    }

    await Promise.all(promises)

    return NextResponse.json({ data: sharedData, error: null })
  } catch (e: unknown) {
    const err = e instanceof Error ? e : new Error('Internal server error.')
    return NextResponse.json({ data: null, error: err.message }, { status: 500 })
  }
}

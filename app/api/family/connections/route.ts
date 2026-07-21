import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/family/connections - List all connected family members and pending invites
export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    // 1. Fetch connections involving the user
    const { data: connections, error: connErr } = await supabase
      .from('family_connections')
      .select('*')
      .or(`owner_id.eq.${user.id},member_id.eq.${user.id}`)

    if (connErr) {
      return NextResponse.json({ data: null, error: connErr.message }, { status: 500 })
    }

    if (!connections || connections.length === 0) {
      return NextResponse.json({ data: [], error: null })
    }

    // 2. Fetch all unique profiles and permissions to assemble details
    const assembledConnections = await Promise.all(
      connections.map(async (conn) => {
        const isOwner = conn.owner_id === user.id
        const otherUserId = isOwner ? conn.member_id : conn.owner_id

        // Fetch other member's profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, name, email, avatar_url, user_type')
          .eq('id', otherUserId)
          .maybeSingle()

        // Map database roles to UI roles
        const mappedProfile = profile
          ? {
              ...profile,
              user_type: profile.user_type === 'student' ? 'child' : profile.user_type === 'senior' ? 'elder' : profile.user_type,
            }
          : null

        // Fetch shared permissions for this connection
        const { data: permissions } = await supabase
          .from('shared_permissions')
          .select('*')
          .eq('connection_id', conn.id)

        const outgoing = permissions?.find((p) => p.grantor_id === user.id) || {
          share_routines: false,
          share_medicines: false,
          share_emergency: false,
          share_goals: false,
        }

        const incoming = permissions?.find((p) => p.grantor_id === otherUserId) || {
          share_routines: false,
          share_medicines: false,
          share_emergency: false,
          share_goals: false,
        }

        return {
          id: conn.id,
          status: conn.status,
          relationship: conn.relationship,
          created_at: conn.created_at,
          is_owner: isOwner,
          member: mappedProfile || {
            id: otherUserId,
            name: 'Family Member',
            email: 'Pending registration',
            avatar_url: null,
            user_type: 'professional',
          },
          outgoingPermissions: {
            share_routines: outgoing.share_routines,
            share_medicines: outgoing.share_medicines,
            share_emergency: outgoing.share_emergency,
            share_goals: outgoing.share_goals,
          },
          incomingPermissions: {
            share_routines: incoming.share_routines,
            share_medicines: incoming.share_medicines,
            share_emergency: incoming.share_emergency,
            share_goals: incoming.share_goals,
          },
        }
      })
    )

    return NextResponse.json({ data: assembledConnections, error: null })
  } catch (e: unknown) {
    const err = e instanceof Error ? e : new Error('Internal server error.')
    return NextResponse.json({ data: null, error: err.message }, { status: 500 })
  }
}

// POST /api/family/connections - Send a family invitation by email
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { email, relationship } = await request.json()
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ data: null, error: 'Email is required.' }, { status: 400 })
    }

    const targetEmail = email.trim().toLowerCase()

    // 1. Find profile by email
    const { data: targetProfile, error: targetErr } = await supabase
      .from('profiles')
      .select('id, email')
      .eq('email', targetEmail)
      .maybeSingle()

    if (targetErr || !targetProfile) {
      return NextResponse.json({ data: null, error: 'No user found with this registered email.' }, { status: 404 })
    }

    if (targetProfile.id === user.id) {
      return NextResponse.json({ data: null, error: 'You cannot invite yourself.' }, { status: 400 })
    }

    // 2. Check if a connection already exists
    const { data: existing } = await supabase
      .from('family_connections')
      .select('id')
      .or(`and(owner_id.eq.${user.id},member_id.eq.${targetProfile.id}),and(owner_id.eq.${targetProfile.id},member_id.eq.${user.id})`)
      .maybeSingle()

    if (existing) {
      return NextResponse.json({ data: null, error: 'A connection or invitation already exists with this family member.' }, { status: 400 })
    }

    // 3. Create connection
    const { data: conn, error: createErr } = await supabase
      .from('family_connections')
      .insert({
        owner_id: user.id,
        member_id: targetProfile.id,
        status: 'pending',
        relationship: relationship || null,
      })
      .select()
      .single()

    if (createErr || !conn) {
      return NextResponse.json({ data: null, error: createErr?.message || 'Failed to create connection.' }, { status: 500 })
    }

    // 4. Create default permissions for both grantor roles
    await supabase
      .from('shared_permissions')
      .insert([
        { connection_id: conn.id, grantor_id: user.id },
        { connection_id: conn.id, grantor_id: targetProfile.id },
      ])

    return NextResponse.json({ data: conn, error: null })
  } catch (e: unknown) {
    const err = e instanceof Error ? e : new Error('Internal server error.')
    return NextResponse.json({ data: null, error: err.message }, { status: 500 })
  }
}

// PUT /api/family/connections - Accept invitation or update sharing settings
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id, status, permissions } = await request.json()
    if (!id) {
      return NextResponse.json({ data: null, error: 'Connection ID is required.' }, { status: 400 })
    }

    // 1. Fetch the connection
    const { data: conn, error: fetchErr } = await supabase
      .from('family_connections')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (fetchErr || !conn) {
      return NextResponse.json({ data: null, error: 'Connection not found.' }, { status: 404 })
    }

    // Security check: must be a party to this connection
    if (conn.owner_id !== user.id && conn.member_id !== user.id) {
      return NextResponse.json({ data: null, error: 'Unauthorized access.' }, { status: 403 })
    }

    // Scenario A: Accept invitation
    if (status === 'accepted') {
      if (conn.member_id !== user.id) {
        return NextResponse.json({ data: null, error: 'Only the recipient can accept invitations.' }, { status: 403 })
      }

      const { data: updatedConn, error: updateErr } = await supabase
        .from('family_connections')
        .update({ status: 'accepted' })
        .eq('id', id)
        .select()
        .maybeSingle()

      if (updateErr) {
        return NextResponse.json({ data: null, error: updateErr.message }, { status: 500 })
      }

      return NextResponse.json({ data: updatedConn, error: null })
    }

    // Scenario B: Update outgoing sharing settings
    if (permissions) {
      const {
        share_routines,
        share_medicines,
        share_emergency,
        share_goals,
      } = permissions

      const { data: updatedPerm, error: permErr } = await supabase
        .from('shared_permissions')
        .update({
          share_routines: !!share_routines,
          share_medicines: !!share_medicines,
          share_emergency: !!share_emergency,
          share_goals: !!share_goals,
        })
        .eq('connection_id', id)
        .eq('grantor_id', user.id)
        .select()
        .maybeSingle()

      if (permErr) {
        return NextResponse.json({ data: null, error: permErr.message }, { status: 500 })
      }

      return NextResponse.json({ data: updatedPerm, error: null })
    }

    return NextResponse.json({ data: null, error: 'No update parameters provided.' }, { status: 400 })
  } catch (e: unknown) {
    const err = e instanceof Error ? e : new Error('Internal server error.')
    return NextResponse.json({ data: null, error: err.message }, { status: 500 })
  }
}

// DELETE /api/family/connections - Remove connection, decline request, or cancel invite
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await request.json()
    if (!id) {
      return NextResponse.json({ data: null, error: 'Connection ID is required.' }, { status: 400 })
    }

    // 1. Fetch connection
    const { data: conn, error: fetchErr } = await supabase
      .from('family_connections')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (fetchErr || !conn) {
      return NextResponse.json({ data: null, error: 'Connection not found.' }, { status: 404 })
    }

    // Security check: must be owner or member
    if (conn.owner_id !== user.id && conn.member_id !== user.id) {
      return NextResponse.json({ data: null, error: 'Unauthorized access.' }, { status: 403 })
    }

    // 2. Delete connection (permissions will cascade delete)
    const { error: deleteErr } = await supabase
      .from('family_connections')
      .delete()
      .eq('id', id)

    if (deleteErr) {
      return NextResponse.json({ data: null, error: deleteErr.message }, { status: 500 })
    }

    return NextResponse.json({ data: { id, success: true }, error: null })
  } catch (e: unknown) {
    const err = e instanceof Error ? e : new Error('Internal server error.')
    return NextResponse.json({ data: null, error: err.message }, { status: 500 })
  }
}

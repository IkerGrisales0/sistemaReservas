import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';

async function getUser(req: Request) {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '');
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

export async function POST(request: Request) {
  try {
    const user = await getUser(request);
    if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

    const body = await request.json();
    const { restaurantId, date, time, people, specialRequests } = body;

    if (!restaurantId || !date || !time || !people) {
      return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });
    }

    const { data: existing } = await supabaseAdmin
      .from('bookings')
      .select('id')
      .eq('restaurant_id', restaurantId)
      .eq('date', date)
      .eq('time', time)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (existing) {
       return NextResponse.json({ error: 'Horario no disponible.' }, { status: 409 });
    }

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .insert({
        restaurant_id: restaurantId,
        user_id: user.id,
        date,
        time,
        guests: people,
        special_requests: specialRequests || '',
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(data);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request: Request) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const dateFilter = searchParams.get('date');

        // 1. Verificar si es Dueño de Restaurante
        const { data: myRestaurant } = await supabaseAdmin
            .from('restaurants')
            .select('id')
            .eq('owner_id', user.id)
            .maybeSingle();

        if (myRestaurant) {
            // Es restaurante: Devolver reservas de su local
            let query = supabaseAdmin
                .from('bookings')
                .select(`
                    *,
                    users ( email )
                `) // Join with users to at least get email
                .eq('restaurant_id', myRestaurant.id)
                .order('time', { ascending: true });
            
            if (dateFilter) {
                query = query.eq('date', dateFilter);
            }
            
            const { data, error } = await query;
            if (error) throw error;
            return NextResponse.json(data);
        }

        // 2. Si no es restaurante, es Cliente: Devolver sus propias reservas
        const { data, error } = await supabaseAdmin
            .from('bookings')
            .select(`
                *,
                restaurants ( name )
            `)
            .eq('user_id', user.id)
            .order('date', { ascending: false });
        
        if (error) throw error;
        return NextResponse.json(data);

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 });

        // Verificar si es dueño de la reserva
        const { data: booking } = await supabaseAdmin
            .from('bookings')
            .select('user_id')
            .eq('id', id)
            .single();

        if (booking && booking.user_id === user.id) {
             const { error } = await supabaseAdmin
                .from('bookings')
                .update({ status: 'cancelled' })
                .eq('id', id);
            if (error) throw error;
            return NextResponse.json({ success: true });
        }

        return NextResponse.json({ error: 'No tienes permiso para cancelar esta reserva' }, { status: 403 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const user = await getUser(request);
        if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

        const body = await request.json();
        const { id, status } = body;

        if (!id || !status) return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });

        // Verificar si es dueño del restaurante
        const { data: myRestaurant } = await supabaseAdmin
            .from('restaurants')
            .select('id')
            .eq('owner_id', user.id)
            .maybeSingle();

        if (!myRestaurant) {
            return NextResponse.json({ error: 'Solo restaurantes pueden modificar reservas' }, { status: 403 });
        }

        // Verificar que la reserva pertenece a su restaurante
        const { data: booking } = await supabaseAdmin
            .from('bookings')
            .select('restaurant_id')
            .eq('id', id)
            .single();

        if (!booking || booking.restaurant_id !== myRestaurant.id) {
            return NextResponse.json({ error: 'No tienes permiso sobre esta reserva' }, { status: 403 });
        }
        
        // Mapear status si es necesario (ej: confirmado -> confirmed)
        // Asumo que el frontend envía los strings correctos o los mapeo aquí
        let dbStatus = status;
        if (status === 'confirmada') dbStatus = 'confirmed';
        if (status === 'rechazada' || status === 'cancelada') dbStatus = 'cancelled';

        const { error } = await supabaseAdmin
            .from('bookings')
            .update({ status: dbStatus })
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

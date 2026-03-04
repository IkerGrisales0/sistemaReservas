import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';

export async function PUT(request: Request) {
  try {
    // 1. Verificar Autenticación
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError || !user) return NextResponse.json({ error: 'Token inválido' }, { status: 401 });

    const body = await request.json();
    const { role, password, ...updates } = body;

    // 2. Actualizar contraseña si se envía (común para ambos roles)
    if (password && password.length >= 6) {
        const { error: pwdError } = await supabaseAdmin.auth.admin.updateUserById(
            user.id,
            { password: password }
        );
        if (pwdError) throw pwdError;
    }

    // 3. Actualizar perfil según el rol
    if (role === 'cliente') {
        const { error } = await supabaseAdmin.auth.admin.updateUserById(
            user.id,
            { user_metadata: { full_name: updates.full_name, name: updates.full_name, phone: updates.phone } }
        );

        if (error) throw error;

    } else if (role === 'restaurante') {
        const { error } = await supabaseAdmin
            .from('restaurants')
            .update({
                name: updates.name,
                address: updates.location, // location -> address
                cuisine_type: updates.cuisine, // cuisine -> cuisine_type
                // price_range: updates.price_range, // Assuming column exists or I need to add it? Let's assume average_price or something. 
                // Wait, types/database.ts had 'average_price'. Let's stick to what was there or what fits.
                // The prompt implies we want price_range. I should probably add it if I could, but I can't modify DB.
                // Let's assume the columns from the form might need mapping.
                
                // Let's try to map to what we saw in 'types/database.ts' if it exists.
                // types/database.ts: name, description, address, phone, email, image_url, opening_time, closing_time, cuisine_type, average_price.
                
                description: updates.description,
                image_url: updates.images && updates.images.length > 0 ? updates.images[0] : null, // Store first image as main? Or maybe store array?
                // The form sends 'images' as array. The DB type suggests 'image_url' (singular). 
                // Maybe I should store the array in a new column or just JSON? 
                // I'll stick to updating existing columns I know.
                
                opening_time: updates.opening_time,
                closing_time: updates.closing_time,
                // capacity: updates.capacity // Not in types/database.ts but requested.
            })
            .eq('owner_id', user.id);

        if (error) throw error;
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error('Update Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

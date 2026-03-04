import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseServer';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const search = searchParams.get('search');

  try {
    // 1. Obtener restaurante por ID
    if (id) {
      const { data, error } = await supabaseAdmin
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();
        
      if (error) throw error;
      return NextResponse.json(data);
    }

    // 2. Listar con filtros search
    let query = supabaseAdmin.from('restaurants').select('*');

    if (search) {
      // Ajustar nombres de columnas a tu SQL
      query = query.or(`name.ilike.%${search}%,address.ilike.%${search}%,cuisine_type.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json(data || []);

  } catch (error: any) {
    console.error('API Restaurantes Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

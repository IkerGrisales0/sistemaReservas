import { supabase } from '@/lib/supabaseClient';
import { translateError } from '@/lib/utils';

export async function login(email: string, password: string) {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'login', email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    const errorMsg = data.error || 'Error desconocido';
    throw new Error(translateError(errorMsg));
  }

  if (data.session) {
    await supabase.auth.setSession(data.session);
  }

  return data;
}

export async function registerUser(email: string, password: string, name: string, phone: string, role: string = 'cliente', address?: string) {
    const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', email, password, name, phone, role, address }),
    });

    const data = await res.json();
    if (!res.ok) {
        const errorMsg = data.error || 'Error desconocido';
        throw new Error(translateError(errorMsg));
    }
    
    return data;
}

export async function logout() {
    await supabase.auth.signOut();
}

export async function getCurrentUser() {
    return await supabase.auth.getUser();
}

export async function getUserProfile(userId: string) {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (user && user.id === userId) {
        return {
            full_name: user.user_metadata?.name || user.user_metadata?.full_name,
            phone: user.user_metadata?.phone,
            ...user.user_metadata
        };
    }
    return null;
}

export async function updateUserProfile(userId: string, updates: { full_name?: string, phone?: string }) {
    const { error } = await supabase.auth.updateUser({
        data: {
            full_name: updates.full_name,
            name: updates.full_name, // Sync both
            phone: updates.phone,
            ...updates
        }
    });
    
    if (error) throw error;
}

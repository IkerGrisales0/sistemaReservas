'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';
import { getUserProfile } from '@/services/authService';
import { getReservasUsuario, cancelarReserva } from '@/services/reservasService';
import { Reserva } from '@/types/reserva';
import Swal from 'sweetalert2';
import { User, Mail, Phone, Lock, LogOut, Calendar, Clock, MapPin, Utensils, History } from 'lucide-react';
import Link from 'next/link';

export default function PerfilPage() {
    const { user, role, signOut, loading: authLoading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'perfil' | 'reservas'>('reservas');

    // Profile State
    const [profile, setProfile] = useState({ full_name: '', phone: '' });
    const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });
    const [saving, setSaving] = useState(false);
    const [fetchingProfile, setFetchingProfile] = useState(true);

    // Reservas State
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [loadingReservas, setLoadingReservas] = useState(true);
    const [reservaFilter, setReservaFilter] = useState<'proximas' | 'historial'>('proximas');

    // Load Data
    useEffect(() => {
        if (user) {
            // Load Profile
            getUserProfile(user.id).then(data => {
                if (data) setProfile({ full_name: data.full_name || '', phone: data.phone || '' });
                setFetchingProfile(false);
            });
            // Load Reservas
            fetchReservas();
        }
    }, [user]);

    const fetchReservas = async () => {
         if (!user) return;
         setLoadingReservas(true);
         const data = await getReservasUsuario(user.id);
         setReservas(Array.isArray(data) ? data : []);
         setLoadingReservas(false);
    };

    // Profile Logic
    const handleSaveProfile = async () => {
        if (!user) return;
        if (passwords.password || passwords.confirmPassword) {
            if (passwords.password !== passwords.confirmPassword) {
                Swal.fire('Error', 'Las contraseñas no coinciden', 'error'); return;
            }
            if (passwords.password.length < 6) {
                Swal.fire('Error', 'La contraseña debe tener al menos 6 caracteres', 'error'); return;
            }
        }
        setSaving(true);
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const payload: any = { role: 'cliente', full_name: profile.full_name, phone: profile.phone };
            if (passwords.password) payload.password = passwords.password;

            const res = await fetch('/api/user/update', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error((await res.json()).error || 'Error al actualizar');
            
            await supabase.auth.refreshSession();
            setPasswords({ password: '', confirmPassword: '' });
            Swal.fire({ title: 'Guardado', text: 'Perfil actualizado correctamente', icon: 'success', timer: 1500, showConfirmButton: false });
        } catch (e: any) {
            Swal.fire('Error', e.message || 'No se pudo actualizar el perfil', 'error');
        } finally {
            setSaving(false);
        }
    };

    // Reserva Logic
    const handleCancelReserva = async (id: string) => {
        const result = await Swal.fire({
            title: '¿Cancelar reserva?', text: "Esta acción no se puede deshacer", icon: 'warning', showCancelButton: true, confirmButtonColor: '#ef4444', confirmButtonText: 'Sí, cancelar'
        });
        if (result.isConfirmed) {
            await cancelarReserva(id);
            fetchReservas();
            Swal.fire('Cancelada', 'La reserva ha sido cancelada.', 'success');
        }
    };

    if (authLoading || (user && fetchingProfile)) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div></div>;
    if (!user) { router.push('/login'); return null; }

    // Filter Logic
    const today = new Date().toISOString().split('T')[0];
    const filteredReservas = reservas.filter(r => {
        if (reservaFilter === 'proximas') return r.date >= today && r.status !== 'cancelada';
        return r.date < today || r.status === 'cancelada';
    });

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
                 <div className="p-6 border-b flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">
                        <User size={20} />
                    </div>
                    <div className="overflow-hidden">
                        <h1 className="font-bold text-gray-800 text-sm truncate">{profile.full_name || user.email}</h1>
                        <p className="text-xs text-gray-500">Cliente</p>
                    </div>
                 </div>
                 
                 <nav className="flex-1 p-4 space-y-2">
                    <button onClick={() => setActiveTab('reservas')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'reservas' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <Calendar size={20} /> Mis Reservas
                    </button>
                    <button onClick={() => setActiveTab('perfil')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'perfil' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <User size={20} /> Mi Perfil
                    </button>
                 </nav>

                 <div className="p-4 border-t">
                    <button onClick={() => signOut()} className="w-full flex items-center gap-2 text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors">
                        <LogOut size={18} /> Cerrar Sesión
                    </button>
                 </div>
            </aside>

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 w-full bg-white z-10 shadow-sm p-4 flex justify-between items-center">
                 <span className="font-bold">Mi Cuenta</span>
                 <button onClick={() => setActiveTab(activeTab === 'reservas' ? 'perfil' : 'reservas')} className="text-emerald-600 font-medium">
                    {activeTab === 'reservas' ? 'Ver Perfil' : 'Ver Reservas'}
                 </button>
            </div>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 overflow-y-auto mt-14 md:mt-0">
                {activeTab === 'reservas' && (
                    <div className="max-w-5xl mx-auto">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Mis Reservas</h1>
                                <p className="text-gray-500 text-sm">Gestiona tus próximas visitas y consulta tu historial</p>
                            </div>
                            <div className="flex bg-white rounded-lg shadow-sm p-1 border border-gray-200">
                                <button onClick={() => setReservaFilter('proximas')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${reservaFilter === 'proximas' ? 'bg-emerald-100 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}>Próximas</button>
                                <button onClick={() => setReservaFilter('historial')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${reservaFilter === 'historial' ? 'bg-emerald-100 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'}`}>Historial</button>
                            </div>
                        </div>

                        {loadingReservas ? (
                            <div className="text-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div><p className="mt-2 text-gray-500">Cargando reservas...</p></div>
                        ) : filteredReservas.length === 0 ? (
                            <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-100">
                                <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900">No tienes reservas {reservaFilter === 'proximas' ? 'próximas' : 'en tu historial'}</h3>
                                {reservaFilter === 'proximas' && (
                                    <Link href="/" className="mt-4 inline-block bg-emerald-500 text-white px-6 py-2 rounded-lg hover:bg-emerald-600 transition-colors">
                                        Buscar Restaurantes
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {filteredReservas.map(reserva => (
                                    <div key={reserva.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize 
                                                    ${reserva.status === 'confirmada' ? 'bg-green-100 text-green-800' : ''}
                                                    ${reserva.status === 'pending' || reserva.status === 'pendiente' ? 'bg-yellow-100 text-yellow-800' : ''}
                                                    ${reserva.status === 'cancelada' ? 'bg-red-100 text-red-800' : ''}
                                                `}>
                                                    {reserva.status === 'pending' ? 'Pendiente' : reserva.status}
                                                </span>
                                                <span className="text-sm text-gray-500 flex items-center gap-1"><Calendar size={14}/> {reserva.date}</span>
                                                <span className="text-sm text-gray-500 flex items-center gap-1"><Clock size={14}/> {reserva.time}</span>
                                            </div>
                                            <h3 className="text-lg font-bold text-gray-900 mb-1">{reserva.restauranteNombre || 'Restaurante'}</h3>
                                            <p className="text-gray-600 text-sm flex items-center gap-1"><User size={14}/> {reserva.guests} personas</p>
                                        </div>
                                        
                                        {(reserva.status === 'pending' || reserva.status === 'pendiente' || reserva.status === 'confirmada') && (
                                            <div className="flex items-center">
                                                <button 
                                                    onClick={() => handleCancelReserva(reserva.id)}
                                                    className="w-full md:w-auto text-red-600 hover:bg-red-50 border border-red-200 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                                >
                                                    Cancelar Reserva
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'perfil' && (
                    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2"><User className="text-emerald-500"/> Editar Perfil</h2>
                        
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                                    <input 
                                        type="text" 
                                        value={profile.full_name}
                                        onChange={e => setProfile({...profile, full_name: e.target.value})}
                                        className="pl-10 w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="Tu nombre"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                                    <input 
                                        type="tel" 
                                        value={profile.phone}
                                        onChange={e => setProfile({...profile, phone: e.target.value})}
                                        className="pl-10 w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="+34 600 000 000"
                                    />
                                </div>
                            </div>

                            <hr className="border-gray-100 my-6" />

                            <div>
                                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2"><Lock className="text-emerald-500" size={18}/> Seguridad</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Contraseña</label>
                                        <input 
                                            type="password" 
                                            value={passwords.password}
                                            onChange={e => setPasswords({...passwords, password: e.target.value})}
                                            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar Contraseña</label>
                                        <input 
                                            type="password" 
                                            value={passwords.confirmPassword}
                                            onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})}
                                            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Deja en blanco para mantener la actual.</p>
                            </div>

                            <div className="pt-4">
                                <button 
                                    onClick={handleSaveProfile}
                                    disabled={saving}
                                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-200 transition-all transform hover:scale-[1.01] flex items-center justify-center gap-2"
                                >
                                    {saving ? <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span> : 'Guardar Cambios'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}


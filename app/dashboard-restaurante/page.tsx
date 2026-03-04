'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getReservasByRestaurante, updateReservaStatus } from '@/services/reservasService';
import { Reserva } from '@/types/reserva';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import RestaurantSetupForm from '@/components/forms/RestaurantSetupForm';
import { supabase } from '@/lib/supabaseClient';
import Swal from 'sweetalert2';
import { translateError } from '@/lib/utils';
import { LayoutDashboard, Utensils, CalendarDays, History, UserCircle, LogOut } from 'lucide-react';
import Image from 'next/image';

export default function PanelPage() {
  const { user, role, loading: authLoading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'pendientes' | 'historial' | 'perfil'>('pendientes');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); 
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [restProfile, setRestProfile] = useState<any>(null);
  const [isSetupIncomplete, setIsSetupIncomplete] = useState(false);

  const loadProfile = async () => {
      // Fetch restaurant profile from 'restaurants' table using owner_id
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .single();
      
      if (error) {
          console.error("Error loading profile:", error);
          // If no profile found, maybe create one? Or just show empty.
          // For now assume user creation made the row.
      }

      if (data) {
          setRestProfile(data);
          // Check if setup is complete (e.g. has description and opening hours)
          // Adjust conditions based on your needs
          const isComplete = data.description && data.opening_time && data.closing_time;
          setIsSetupIncomplete(!isComplete);
      } else {
          // If no data, force setup
          setIsSetupIncomplete(true);
      }
  };

  const loadReservas = async () => {
    setLoading(true);
    try {
        const data = await getReservasByRestaurante('', date);
        setReservas(data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user && role === 'restaurante') {
        loadProfile();
        loadReservas();
    }
  }, [date, authLoading, user, role]);

  const handleStatusChange = async (id: string, newStatus: 'confirmada' | 'cancelada') => {
    try {
      await updateReservaStatus(id, newStatus);
      Swal.fire({
          icon: 'success',
          title: 'Reserva actualizada',
          text: `La reserva ha sido ${newStatus}`,
          showConfirmButton: false,
          timer: 1500,
          toast: true,
          position: 'top-end'
      });
      loadReservas();
    } catch (error: any) {
      console.error(error);
      const errorMessage = translateError(error.message);
      Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errorMessage || 'No se pudo actualizar el estado',
          confirmButtonColor: '#ef4444'
      });
    }
  };

  if (authLoading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div></div>;
  if (user && role !== 'restaurante') {
      window.location.href = '/'; 
      return null;
  }

  // Show setup form if incomplete
  if (isSetupIncomplete) {
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-4xl">
                <RestaurantSetupForm 
                    profile={restProfile} 
                    onComplete={() => { setIsSetupIncomplete(false); loadProfile(); }} 
                />
            </div>
        </div>
      );
  }

  // Filter logic
  const filteredReservas = reservas.filter(r => {
      if (activeTab === 'pendientes') return r.status === 'pending';
      if (activeTab === 'historial') return r.status !== 'pending';
      return true;
  });

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md hidden md:flex flex-col">
          <div className="p-6 border-b flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shrink-0">
                    <Utensils size={20} />
                </div>
                <div>
                   <h1 className="font-bold text-gray-800 text-lg leading-tight">{restProfile?.name || 'Mi Restaurante'}</h1>
                   <p className="text-xs text-gray-500">{restProfile?.cuisine_type || restProfile?.cuisine || 'Cocina Variada'}</p>
                </div>
              </div>
              {restProfile?.address && (
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-9 13-9 13s-9-7-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      {restProfile.address}
                  </p>
              )}
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
              <button 
                onClick={() => setActiveTab('pendientes')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'pendientes' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                  <CalendarDays size={20} />
                  Reservas Pendientes
              </button>
              <button 
                onClick={() => setActiveTab('historial')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'historial' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                  <History size={20} />
                  Historial
              </button>
              <button 
                onClick={() => setActiveTab('perfil')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === 'perfil' ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                  <UserCircle size={20} />
                  Perfil
              </button>
          </nav>

          <div className="p-4 border-t">
              <button onClick={() => signOut()} className="w-full flex items-center gap-2 text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors">
                  <LogOut size={18} />
                  <span>Cerrar Sesión</span>
              </button>
          </div>
      </aside>

      {/* Mobile Header (visible only on small screens) */}
      <div className="md:hidden fixed top-0 w-full bg-white z-10 shadow-sm p-4 flex justify-between items-center">
            <span className="font-bold">{restProfile?.name}</span>
            <button onClick={() => setActiveTab(activeTab === 'pendientes' ? 'perfil' : 'pendientes')}>Menú</button>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto mt-14 md:mt-0">
        
        {activeTab === 'perfil' ? (
            <div className="max-w-3xl mx-auto">
                 <RestaurantSetupForm 
                    profile={restProfile} 
                    onComplete={() => { 
                        loadProfile(); 
                        Swal.fire({
                            icon: 'success',
                            title: 'Perfil actualizado',
                            timer: 1500,
                            showConfirmButton: false
                        });
                    }} 
                />
            </div>
        ) : (
            <>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">
                            {activeTab === 'pendientes' ? 'Reservas Pendientes' : 'Historial de Reservas'}
                        </h2>
                        <p className="text-gray-500 text-sm">Gestiona tus reservas y clientes</p>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
                        <span className="text-gray-500 text-sm">Fecha:</span>
                        <input 
                            type="date" 
                            value={date} 
                            onChange={(e) => setDate(e.target.value)} 
                            className="bg-transparent border-none focus:ring-0 text-gray-700 font-medium outline-none"
                        />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Hora</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Cliente</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Detalles</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Estado</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredReservas.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                            No hay reservas {activeTab === 'pendientes' ? 'pendientes' : ''} para esta fecha.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredReservas.map(reserva => (
                                        <tr key={reserva.id} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-bold text-gray-800 text-lg">{reserva.time}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xs">
                                                        {(reserva.clienteNombre || 'C')[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900">{reserva.clienteNombre || 'Cliente'}</div>
                                                        <div className="text-sm text-gray-400">{reserva.clienteTelefono || 'Sin teléfono'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-medium">{reserva.guests} personas</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                    ${reserva.status === 'confirmada' ? 'bg-green-100 text-green-800' : ''}
                                                    ${reserva.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                                                    ${reserva.status === 'cancelada' ? 'bg-red-100 text-red-800' : ''}
                                                `}>
                                                    {reserva.status === 'pending' ? 'Pendiente' : reserva.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {reserva.status === 'pending' && (
                                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button 
                                                            onClick={() => handleStatusChange(reserva.id, 'confirmada')}
                                                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
                                                        >
                                                            Aceptar
                                                        </button>
                                                        <button 
                                                            onClick={() => handleStatusChange(reserva.id, 'cancelada')}
                                                            className="bg-white border border-gray-200 hover:bg-red-50 hover:border-red-200 text-gray-600 hover:text-red-600 px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                                                        >
                                                            Rechazar
                                                        </button>
                                                    </div>
                                                )}
                                                {reserva.status !== 'pending' && (
                                                    <span className="text-gray-400 text-sm italic">Sin acciones</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </>
        )}
      </main>
    </div>
  );
}
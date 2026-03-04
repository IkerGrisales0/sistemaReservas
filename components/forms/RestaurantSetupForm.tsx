'use client';

import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Swal from 'sweetalert2';
import { supabase } from '@/lib/supabaseClient';
import { translateError } from '@/lib/utils';
import { Clock, DollarSign, MapPin, Users, Utensils, Image as ImageIcon, CheckCircle } from 'lucide-react';

const CUISINES = [
  "Comida italiana (pizza, pasta)", "Comida mexicana", "Comida japonesa (sushi, ramen)",
  "Comida china", "Comida tailandesa", "Comida india", "Comida mediterránea",
  "Comida americana (burgers, BBQ)", "Comida vegetariana / vegana", "Comida rápida",
  "Mariscos", "Parrilla / asados", "Postres / cafetería"
];

export default function RestaurantSetupForm({ profile, onComplete }: { profile: any, onComplete: () => void }) {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    location: profile?.address || profile?.location || '', 
    cuisine: profile?.cuisine_type || profile?.cuisine || CUISINES[0],
    description: profile?.description || '',
    price_range: profile?.price_range || 'medio',
    images: (profile?.images || (profile?.image_url ? [profile.image_url] : [])).join('\n'), // Handle image_url or images array
    opening_time: profile?.opening_time || '12:00',
    closing_time: profile?.closing_time || '23:00',
    capacity: profile?.capacity || 20
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate images (optional now)
    const imageUrls = formData.images.split('\n').filter((url: string) => url.trim() !== '');
    // Removed strict image count validation as requested

    try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch('/api/user/update', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`
            },
            body: JSON.stringify({
                role: 'restaurante',
                ...formData,
                images: imageUrls
            })
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || 'Error al guardar perfil de restaurante');
        }

        await Swal.fire({
            title: '¡Perfil completado!',
            text: 'Tu restaurante está listo para recibir reservas.',
            icon: 'success',
            confirmButtonColor: '#10b981'
        });
        onComplete();
    } catch (e: any) {
        console.error(e);
        const errorMessage = translateError(e.message);
        Swal.fire({
            title: 'Error',
            text: errorMessage || 'No se pudo guardar la configuración',
            icon: 'error',
            confirmButtonColor: '#ef4444'
        });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-2xl border border-gray-100 text-black mt-8">
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-emerald-600 mb-2">Configuración de tu Restaurante</h2>
            <p className="text-gray-500">Completa la información para que los clientes te encuentren fácilmente.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Sección General */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                    <Utensils size={20} className="text-emerald-500" /> Información General
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2 text-gray-700">Nombre del Restaurante</label>
                        <Input 
                            value={formData.name} 
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            className="w-full bg-gray-50 border-gray-200 focus:border-emerald-500 text-black rounded-lg"
                            placeholder="Ej: La Trattoria"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-bold mb-2 text-gray-700">Tipo de Comida</label>
                        <select 
                            value={formData.cuisine}
                            onChange={e => setFormData({...formData, cuisine: e.target.value})}
                            className="w-full p-2.5 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none text-black h-[42px]"
                        >
                            {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700">Descripción</label>
                    <textarea 
                        value={formData.description} 
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 text-black h-24 resize-none"
                        placeholder="Cuéntanos sobre tu restaurante..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700">Ubicación</label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                        <Input 
                            value={formData.location} 
                            onChange={e => setFormData({...formData, location: e.target.value})}
                            className="w-full pl-10 bg-gray-50 border-gray-200 focus:border-emerald-500 text-black rounded-lg"
                            placeholder="Calle Principal 123, Ciudad"
                        />
                    </div>
                </div>
            </div>

            {/* Sección Operaciones */}
             <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                    <Clock size={20} className="text-emerald-500" /> Operaciones y Capacidad
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-bold mb-2 text-gray-700">Hora Apertura</label>
                        <input 
                            type="time"
                            value={formData.opening_time}
                            onChange={e => setFormData({...formData, opening_time: e.target.value})}
                            className="w-full p-2.5 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none text-black"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2 text-gray-700">Hora Cierre</label>
                        <input 
                            type="time"
                            value={formData.closing_time}
                            onChange={e => setFormData({...formData, closing_time: e.target.value})}
                            className="w-full p-2.5 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none text-black"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-2 text-gray-700">Capacidad Máxima por Mesa</label>
                        <div className="relative">
                            <Users className="absolute left-3 top-3 text-gray-400" size={18} />
                            <input 
                                type="number"
                                min="1"
                                value={formData.capacity}
                                onChange={e => setFormData({...formData, capacity: parseInt(e.target.value) || 0})}
                                className="w-full pl-10 p-2.5 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none text-black"
                            />
                        </div>
                    </div>
                </div>

                 <div>
                    <label className="block text-sm font-bold mb-2 text-gray-700">Rango de Precio</label>
                    <div className="grid grid-cols-4 gap-2">
                        {['bajo', 'medio', 'alto', 'lujo'].map((range) => (
                            <button
                                key={range}
                                type="button"
                                onClick={() => setFormData({...formData, price_range: range})}
                                className={`p-2 rounded-lg border text-sm font-medium transition-colors flex flex-col items-center gap-1
                                    ${formData.price_range === range 
                                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500' 
                                        : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
                                    }`}
                            >
                                <DollarSign size={16} className={formData.price_range === range ? 'text-emerald-600' : 'text-gray-400'} />
                                {range === 'bajo' && 'Económico'}
                                {range === 'medio' && 'Medio'}
                                {range === 'alto' && 'Alto'}
                                {range === 'lujo' && 'Lujo'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Sección Imágenes */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                    <ImageIcon size={20} className="text-emerald-500" /> Galería
                </h3>
                
                <div>
                     <label className="block text-sm font-bold mb-2 text-gray-700 flex justify-between">
                        <span>URLs de Imágenes</span>
                        <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">Opcional</span>
                     </label>
                    <textarea 
                        value={formData.images}
                        onChange={e => setFormData({...formData, images: e.target.value})}
                        className="w-full h-32 p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-emerald-500 text-black font-mono text-sm leading-relaxed"
                        placeholder="https://ejemplo.com/interior.jpg&#10;https://ejemplo.com/plato.jpg"
                    />
                </div>
            </div>

            <Button 
                type="submit" 
                className="w-full bg-emerald-500 hover:bg-emerald-600 h-14 text-lg font-bold text-white shadow-lg shadow-emerald-200 rounded-xl transition-all transform hover:scale-[1.01]" 
                disabled={loading}
            >
                {loading ? (
                    <span className="flex items-center gap-2 justify-center">
                        <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                        Guardando perfil...
                    </span>
                ) : (
                    <span className="flex items-center gap-2 justify-center">
                        <CheckCircle size={20} />
                        Guardar Configuración
                    </span>
                )}
            </Button>
        </form>
    </div>
  );
}

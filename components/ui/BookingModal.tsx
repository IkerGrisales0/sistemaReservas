'use client';
import { X, Calendar, Users, Clock } from "lucide-react";
import { useState, useMemo } from "react";
import { Restaurante } from "@/types/restaurante";
import { generateTimeSlots } from "@/lib/utils";
import Swal from "sweetalert2";

interface BookingModalProps {
  restaurant: Restaurante;
  onClose: () => void;
  onConfirm: (booking: BookingData) => void;
}

export interface BookingData {
  date: string;
  time: string;
  guests: number;
  endTime?: string;
}

export function BookingModal({ restaurant, onClose, onConfirm }: BookingModalProps) {
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [guests, setGuests] = useState(2);

  const timeSlots = useMemo(() => {
    return generateTimeSlots(restaurant.opening_time || "12:00", restaurant.closing_time || "23:00");
  }, [restaurant]);

  // Handle time slot selection (Range logic)
  const handleTimeClick = (slot: string) => {
    if (!startTime || (startTime && endTime)) {
        setStartTime(slot);
        setEndTime("");
    } else {
        if (slot === startTime) {
            setStartTime("");
        } else if (slot > startTime) {
            setEndTime(slot);
        } else {
            setStartTime(slot);
            setEndTime("");
        }
    }
  };

  const isSelected = (slot: string) => startTime === slot || endTime === slot;
  
  const isInRange = (slot: string) => {
      return startTime && endTime && slot > startTime && slot < endTime;
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!date || !startTime) {
          Swal.fire('Error', 'Por favor selecciona fecha y hora', 'error');
          return;
      }
      onConfirm({ date, time: startTime, guests, endTime });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative" onClick={e => e.stopPropagation()}>
        
        <div className="flex justify-between items-center px-6 py-4 border-b bg-gray-50/50">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Reservar Mesa</h2>
              <p className="text-sm text-gray-500 font-medium">{restaurant.nombre}</p>
            </div>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
            </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-2">
                  <Calendar size={16} className="text-emerald-600"/> Fecha de reserva
                </label>
                <input 
                    type="date" 
                    value={date} 
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-gray-800 font-medium"
                    min={new Date().toISOString().split('T')[0]}
                    required
                />
            </div>

            <div>
                <div className="flex justify-between items-end mb-2">
                  <label className="block text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Clock size={16} className="text-emerald-600"/> Horario
                  </label>
                  {startTime && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 animate-in fade-in slide-in-from-right-2">
                      {startTime} {endTime ? `- ${endTime}` : ''}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1 customize-scrollbar custom-scroll">
                    {timeSlots.map((slot) => {
                        const active = isSelected(slot);
                        const midRange = isInRange(slot); // Need explicit string conversion if needed, but TypeScript handles generic string

                        return (
                        <button
                            key={slot}
                            type="button"
                            onClick={() => handleTimeClick(slot)}
                            className={`
                                py-2 px-1 text-sm border rounded-lg transition-all duration-200 font-medium text-center relative
                                ${active 
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-[1.05] z-10 font-bold' 
                                    : midRange 
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                        : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-sm'
                                }
                            `}
                        >
                            {slot}
                        </button>
                    )})}
                </div>
                {!startTime && <p className="text-xs text-gray-400 mt-1 italic text-center">Selecciona una hora de inicio</p>}
            </div>

            <div>
                 <label className="block text-sm font-bold text-gray-700 mb-1.5 flex items-center gap-2">
                   <Users size={16} className="text-emerald-600"/> Número de personas
                 </label>
                 <select 
                     value={guests} 
                     onChange={e => setGuests(Number(e.target.value))}
                     className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-gray-800 cursor-pointer"
                 >
                     {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                         <option key={n} value={n}>{n} persona{n>1?'s':''}</option>
                     ))}
                 </select>
            </div>

            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-emerald-200 transition-all transform active:scale-[0.98] mt-2">
                Confirmar Reserva
            </button>
        </form>
      </div>
    </div>
  );
}

import { Utensils } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white/80 backdrop-blur-md text-gray-600 py-6 mt-auto border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 flex justify-center items-center gap-2">
        <Utensils size={16} className="text-emerald-500" />
        <p className="text-sm font-medium">© 2026 Sistema de Reservas</p>
      </div>
    </footer>
  );
}

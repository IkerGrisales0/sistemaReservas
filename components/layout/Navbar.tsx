'use client';
import { Utensils, LogOut, User } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, role, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
      await signOut();
      router.push('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link href="/" className="navbar-logo">
          <div className="navbar-logo-icon">
            <Utensils size={20} />
          </div>
          <span className="navbar-logo-text hidden sm:block">ReservaFácil</span>
        </Link>
        
        <div className="flex gap-4 items-center flex-1 sm:flex-none justify-center sm:justify-start"> 
            
        </div>

        <div className="navbar-actions">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
                <Link href={role === 'restaurante' ? "/dashboard-restaurante" : "/perfil"} className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition-colors group">
                    <div className="bg-gray-200 p-1.5 rounded-full group-hover:bg-gray-300 transition-colors">
                        <User size={18} className="text-gray-700" />
                    </div>
                    <span className="text-sm hidden sm:block font-semibold text-gray-800 group-hover:text-blue-600">
                        {user.user_metadata?.name || user.user_metadata?.full_name || (role === 'restaurante' ? 'Restaurante' : 'Cliente')}
                    </span>
                </Link>
                <button onClick={handleSignOut} className="btn btn-secondary text-xs sm:text-sm px-2 sm:px-4 flex items-center gap-2">
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Salir</span>
                </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link href="/login" className="btn btn-primary text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 whitespace-nowrap">
                <span className="sm:hidden">Entrar</span>
                <span className="hidden sm:inline">Iniciar sesión</span>
              </Link>
              <Link href="/register" className="btn btn-secondary text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 whitespace-nowrap bg-white text-black border-gray-200">
                <span className="sm:hidden">Registro</span>
                <span className="hidden sm:inline">Registrarse</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

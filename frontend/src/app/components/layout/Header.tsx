// src/components/layout/Header.tsx
import { Button } from '../ui/button';
import { 
  Menu, 
  X, 
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface HeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ isSidebarOpen, onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.info('Sesión cerrada correctamente');
  };

  return (
    <header className="bg-white border-b sticky top-0 z-40 shadow-sm h-20">
      <div className="flex items-center justify-between px-4 h-full">
        {/* Left side */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="lg:hidden"
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <div className="flex items-center gap-3">
            {/* Logo Pappiro - MEJORADO */}
            <div className="h-20 w-20 flex items-center justify-center">
              <img 
                src="/assets/logo-pappiro.webp" 
                alt="Pappiro Logo" 
                className="h-20 w-20 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const fallback = document.createElement('span');
                  fallback.className = 'text-gray-800 font-bold text-lg';
                  fallback.textContent = 'P';
                  e.currentTarget.parentNode?.appendChild(fallback);
                }}
              />
            </div>
            
            <div className="hidden sm:block">
              <h1 className="font-bold text-gray-800 flex items-center gap-2 text-sm md:text-base">
                Panel Administrativo Pappiro
              </h1>
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-800">
              {user?.name || 'Usuario'}
            </p>
            <p className="text-xs text-gray-500">
              {user?.email || 'usuario@pappiro.com'}
            </p>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Salir
          </Button>
        </div>
      </div>
    </header>
  );
}
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  QrCode
} from 'lucide-react';

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  description: string;
}

interface SidebarProps {
  isOpen: boolean;
  menuItems: MenuItem[];
  onClose: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  QrCode
};

export function Sidebar({ isOpen, menuItems, onClose }: SidebarProps) {
  return (
    <>
      {/* Sidebar fijo - AJUSTADO EN ALTURA */}
      <aside
        className={cn(
          'fixed lg:relative top-0 left-0 z-30 w-64 bg-white border-r',
          'transition-transform duration-300 ease-in-out',
          'shadow-xl lg:shadow-md flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        style={{
          height: 'calc(100vh - 80px)', // Ajuste: 100vh menos altura del header (80px)
          top: '80px', // Empieza debajo del header
          position: 'fixed',
          overflowY: 'auto'
        }}
      >
        {/* Contenedor interno con altura completa */}
        <div className="h-full flex flex-col">
          {/* Logo/Encabezado - ELIMINADO porque ya está en el Header */}
          <div className="lg:hidden p-5 border-b flex-shrink-0">
            {/* Solo visible en móvil si es necesario */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <span className="text-white font-bold">P</span>
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Pappiro Admin</h2>
                <p className="text-xs text-gray-500">Panel Administrativo</p>
              </div>
            </div>
          </div>

          {/* Menú de navegación */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = iconMap[item.icon] || LayoutDashboard;
              
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={() => {
                    // Cerrar en móvil al hacer clic
                    if (window.innerWidth < 1024) {
                      onClose();
                    }
                  }}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
                      'text-sm font-medium',
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-l-4 border-l-blue-500'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    )
                  }
                >
                  <Icon className="h-5 w-5 flex-shrink-0 opacity-70" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {item.description}
                    </div>
                  </div>
                </NavLink>
              );
            })}
          </nav>

          {/* Pie del sidebar - SIMPLIFICADO */}
          <div className="p-4 border-t bg-gray-50/50 flex-shrink-0">
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center">
                v1.0 • {new Date().getFullYear()}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay para móvil - AJUSTADO EN POSICIÓN */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden transition-opacity duration-300"
          style={{ top: '80px' }} // Empieza debajo del header
          onClick={onClose}
        />
      )}
    </>
  );
}
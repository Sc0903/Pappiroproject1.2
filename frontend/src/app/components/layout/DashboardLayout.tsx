import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
  description: string;
}

export function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return window.innerWidth >= 1024;
  });
  
  const { user } = useAuth();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // SEGÚN NUEVO SRS: Solo admin tiene acceso al dashboard web
  const menuItems: MenuItem[] = [
    { 
      path: '/dashboard', 
      label: 'Dashboard', 
      icon: 'LayoutDashboard',
      description: 'Reportes y métricas',
    },
    { 
      path: '/products', 
      label: 'Productos', 
      icon: 'Package',
      description: 'Gestión CRUD de inventario',
    },
    { 
      path: '/orders', 
      label: 'Pedidos', 
      icon: 'ShoppingCart',
      description: 'Control de pedidos',
    },
    { 
      path: '/users', 
      label: 'Usuarios App', 
      icon: 'Users',
      description: 'Usuarios móviles (consulta)',
    },
    { 
      path: '/qr-validator', 
      label: 'Validación QR', 
      icon: 'QrCode',
      description: 'Escaneo de códigos QR',
    },
  ];

  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header fijo */}
      <Header 
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />
      
      {/* Contenedor principal */}
      <div className="flex min-h-[calc(100vh-80px)]"> {/* Cambiado de 64px a 80px */}
        {/* Sidebar - ya ajustado con top: 80px */}
        <Sidebar 
          isOpen={isSidebarOpen}
          menuItems={menuItems}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        {/* Contenido principal */}
        <main className={`flex-1 overflow-y-auto transition-all duration-300 ${
          isSidebarOpen ? 'lg:ml-64' : 'ml-0'
        }`}>
          <div className="p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
              {/* Contenido de página */}
              <div className="mt-4 md:mt-6">
                <Outlet />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';

export type UserRole = 'admin'; // SEGÚN NUEVO SRS: Solo admin para dashboard

interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  avatarColor?: string;
  nivel_educativo?: string;
  estatus: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Solo admin
const getAvatarColor = (): string => {
  return 'bg-gradient-to-br from-blue-500 to-indigo-600';
};

// Según NUEVO SRS: Solo admin puede acceder al dashboard web
const mapDbRoleToUserRole = (dbRole: string): UserRole => {
  return 'admin'; // Siempre admin para dashboard
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('pappiro_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        return {
          ...parsed,
          avatarColor: getAvatarColor()
        };
      }
      return null;
    } catch {
      return null;
    }
  });
  
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      // 1. Validar dominio @pappiro.com (SRS RF-2)
      if (!email.toLowerCase().endsWith('@pappiro.com')) {
        throw new Error('Solo se permiten correos institucionales @pappiro.com');
      }
      
      // 2. Buscar usuario admin en Supabase
      const { data: users, error: queryError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('email', email.toLowerCase().trim())
        .eq('estatus', 'Activo')
        .eq('rol', 'admin') // SOLO admin según nuevo SRS
        .limit(1);
      
      if (queryError) {
        console.error('Error en consulta:', queryError);
        throw new Error('Error al verificar credenciales');
      }
      
      if (!users || users.length === 0) {
        throw new Error('Usuario admin no encontrado o inactivo');
      }
      
      const dbUser = users[0];
      
      // 3. VERIFICACIÓN DE CONTRASEÑA (para demo)
      // En producción usar bcrypt
      const predefinedPasswords: Record<string, string> = {
        'admin@pappiro.com': 'admin123', // Cambiar en producción
      };
      
      const expectedPassword = predefinedPasswords[email.toLowerCase().trim()];
      
      if (!expectedPassword || password !== expectedPassword) {
        throw new Error('Contraseña incorrecta');
      }
      
      // 4. Crear objeto de usuario
      const userData: User = {
        id: dbUser.id.toString(),
        email: dbUser.email,
        role: 'admin', // Siempre admin
        name: dbUser.nombre,
        nivel_educativo: dbUser.nivel_educativo,
        estatus: dbUser.estatus,
        avatarColor: getAvatarColor()
      };
      
      // 5. Guardar en estado y localStorage
      setUser(userData);
      localStorage.setItem('pappiro_user', JSON.stringify(userData));
      
      // 6. Mensaje de éxito
      toast.success(`¡Bienvenido, ${userData.name}!`, {
        description: 'Acceso como Administrador',
      });
      
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al iniciar sesión';
      toast.error(message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('pappiro_user');
    toast.info('Sesión cerrada', {
      description: 'Has cerrado sesión correctamente',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
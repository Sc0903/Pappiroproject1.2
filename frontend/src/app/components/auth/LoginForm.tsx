// src/components/auth/LoginForm.tsx
import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { LogIn, Mail, Lock, AlertCircle, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

export function LoginForm() {
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('El correo electrónico es requerido');
      return;
    }

    if (!email.toLowerCase().endsWith('@pappiro.com')) {
      setError('Solo se permiten correos @pappiro.com');
      return;
    }

    if (!password || password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    try {
      await login(email, password);
    } catch {
      setError('Credenciales incorrectas. Por favor verifica tus datos.');
    }
  };

  const imagePath = "/assets/logo-blanco.png";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-gray-50 to-blue-50 p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 shadow-2xl rounded-2xl overflow-hidden">

        {/* PANEL IZQUIERDO (desktop) */}
        <div className="hidden md:flex relative min-h-96">
          <img
            src={imagePath}
            alt="PAPPIRO Sistema Educativo"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src =
                "https://via.placeholder.com/600x800/2563EB/ffffff?text=PAPPIRO";
            }}
          />

        </div>

        {/* PANEL DERECHO */}
        <div className="bg-white p-6 sm:p-8 md:p-12 flex flex-col justify-center min-h-screen md:min-h-auto">
          <div className="w-full max-w-md mx-auto">

            {/* TEXTO */}
            <div className="mb-8 text-center">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Bienvenido
              </h2>
              <p className="text-sm sm:text-base text-gray-600">
                Ingresa tus credenciales para acceder al sistema
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg sm:rounded-xl flex gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-red-600 font-medium text-xs sm:text-sm">Error</p>
                  <p className="text-red-600 text-xs sm:text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              {/* EMAIL */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium text-sm sm:text-base">
                  Correo Electrónico
                </Label>
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="usuario@pappiro.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="h-10 sm:h-12 pl-10 sm:pl-11 text-sm sm:text-base"
                  />
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium text-sm sm:text-base">
                  Contraseña
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="h-10 sm:h-12 pl-10 sm:pl-11 pr-12 text-sm sm:text-base"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4 sm:h-5 sm:w-5" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 h-4 w-4 sm:h-5 sm:w-5"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>

                <div className="text-right">
                  <Link
                    to="/recuperar-contrasena"
                    className="text-xs sm:text-sm text-blue-600 hover:underline flex items-center justify-end gap-1"
                  >
                    <KeyRound className="h-3 w-3 sm:h-4 sm:w-4" />
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
              </div>

              {/* BUTTON */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-10 sm:h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg text-sm sm:text-base"
              >
                {isLoading ? 'Verificando...' : (
                  <>
                    <LogIn className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                    Iniciar Sesión
                  </>
                )}
              </Button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}

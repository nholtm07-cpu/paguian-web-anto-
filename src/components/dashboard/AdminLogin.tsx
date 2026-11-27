import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, KeyRound, Lock } from 'lucide-react';
import { useBooking } from '../../context/BookingContext';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export function AdminLogin({ onBackToSite }: AdminLoginProps) {
  const { loginAdmin } = useBooking();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    if (!email.trim() || !password.trim()) {
      setError('Ingresa tu correo y contraseña para acceder al panel.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await loginAdmin(email, password);
      if (!ok) {
        setError(
          'Credenciales incorrectas. Verifica tu correo y contraseña e inténtalo nuevamente.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F0FF]/70 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#132653]/12 shadow-sm p-7 sm:p-9">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#7545CF] text-white flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#7545CF]">
              Educación Digital
            </p>
            <h1 className="text-2xl font-extrabold text-[#132653] tracking-tight">
              Panel de Gestión
            </h1>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[#132653]/80 leading-relaxed mb-6">
          Inicia sesión como organizadora para administrar citas, confirmar horarios, revisar el directorio de contactos y configurar tu agenda.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-bold text-[#132653] mb-1.5"
            >
              Correo de administración
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="usuario@dominio.cl"
              className="w-full rounded-xl bg-white px-4 py-3 text-base text-[#132653] border border-[#132653]/20 focus:border-[#7545CF]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-bold text-[#132653] mb-1.5"
            >
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••••••"
              className="w-full rounded-xl bg-white px-4 py-3 text-base text-[#132653] border border-[#132653]/20 focus:border-[#7545CF]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-800 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#7545CF] hover:bg-[#6233B8] disabled:opacity-60 text-white font-extrabold text-base px-5 py-3.5 shadow-xs transition-colors cursor-pointer"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            {submitting ? 'Verificando acceso...' : 'Ingresar al Panel de Gestión'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#132653]/10">
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#132653]/80 hover:text-[#132653] py-2.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver al sitio público
          </button>
        </div>
      </div>
    </div>
  );
}

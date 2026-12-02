import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import logoRisbang from '../../assets/logos/logo-risbang.webp';
import { Button } from '../../components/ui/Button';
import { signIn, useSession } from '../../features/auth/api';
import type { LoginLocationState } from '../../features/auth/RequireAdmin';
import {
  adminCardClass,
  FieldError,
  inputClass,
  labelClass,
} from '../../features/admin/formStyles';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email wajib diisi.').pipe(z.email('Format email tidak valid.')),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

type LoginValues = z.infer<typeof loginSchema>;

function describeLoginError(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  if (/invalid login credentials/i.test(message)) return 'Email atau kata sandi salah.';
  if (/email not confirmed/i.test(message)) return 'Email akun ini belum dikonfirmasi.';
  if (/rate limit|too many/i.test(message))
    return 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.';
  if (error instanceof TypeError || /failed to fetch|network/i.test(message))
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
  return 'Gagal masuk. Coba lagi beberapa saat lagi.';
}

function readState(state: unknown): LoginLocationState {
  return state !== null && typeof state === 'object' ? (state as LoginLocationState) : {};
}

/** Masuk admin dengan email + kata sandi. Tidak ada pendaftaran publik. */
export function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { from, notice } = readState(location.state);
  const { session, loading } = useSession();
  const [submitError, setSubmitError] = useState<string | null>(null);
  useDocumentMeta({ title: 'Masuk Admin' });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const target = from?.startsWith('/admin') ? from : '/admin';

  // Sudah login → biarkan RequireAdmin yang memastikan keanggotaan admin.
  if (!loading && session && !isSubmitting) return <Navigate to={target} replace />;

  const onSubmit = async (values: LoginValues) => {
    setSubmitError(null);
    try {
      await signIn(values.email, values.password);
      navigate(target, { replace: true });
    } catch (error) {
      setSubmitError(describeLoginError(error));
    }
  };

  const alert = submitError ?? (notice === 'not-admin' ? NOT_ADMIN_MESSAGE : null);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" aria-label="Kembali ke katalog program" className="mx-auto block w-fit">
          <img
            src={logoRisbang}
            alt="Ditjen Risbang"
            width={400}
            height={177}
            className="h-10 w-auto"
          />
        </Link>
        <div className={`${adminCardClass} mt-6 p-6 sm:p-8`}>
          <h1 className="text-xl font-bold text-navy-900">Masuk Admin</h1>
          <p className="mt-1 text-sm text-navy-500">Khusus pengelola katalog program.</p>

          {alert && (
            <p
              role="alert"
              className="mt-5 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
            >
              {alert}
            </p>
          )}

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-email" className={labelClass}>
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                className={inputClass}
                {...register('email')}
              />
              <FieldError id="login-email-error" message={errors.email?.message} />
            </div>
            <div>
              <label htmlFor="login-password" className={labelClass}>
                Kata sandi
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                className={inputClass}
                {...register('password')}
              />
              <FieldError id="login-password-error" message={errors.password?.message} />
            </div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Memproses…' : 'Masuk'}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}

const NOT_ADMIN_MESSAGE =
  'Akun tersebut tidak terdaftar sebagai admin, jadi sesi telah diakhiri. Masuk dengan akun admin.';

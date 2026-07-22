import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AlertCircle, Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { LoginSecurityBanner } from '@presentation/components/auth/LoginSecurityBanner.tsx'
import { Button } from '@presentation/components/ui/Button.tsx'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import { useLoginGuard } from '@presentation/hooks/useLoginGuard.ts'
import { ROUTES } from '@shared/constants/security.constants.ts'

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo es obligatorio')
    .email('Formato de correo inválido')
    .max(254, 'Correo demasiado largo'),
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria')
    .max(128, 'Contraseña demasiado larga'),
  trap: z.string().optional(),
})

type LoginFormData = z.infer<typeof loginSchema>

interface FieldProps {
  label: string
  error?: string
  children: React.ReactNode
}

function FormField({ label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-xs text-red-600" role="alert">
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [securityRefreshToken, setSecurityRefreshToken] = useState(0)
  const { login, error } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', trap: '' },
  })

  const emailValue = watch('email') ?? ''
  const { isBlocked } = useLoginGuard(emailValue, securityRefreshToken)

  const onSubmit = async (data: LoginFormData) => {
    if (isBlocked) return

    setIsSubmitting(true)

    try {
      await login({
        email: data.email,
        password: data.password,
        trap: data.trap,
      })
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      setSecurityRefreshToken((value) => value + 1)
    } finally {
      setIsSubmitting(false)
    }
  }

  const visibleError =
    error &&
    !error.includes('Espere') &&
    !error.includes('volver a intentar') &&
    !error.includes('Acceso temporalmente bloqueado')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <LoginSecurityBanner email={emailValue} refreshToken={securityRefreshToken} />

      {visibleError && (
        <div
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Acceso denegado</p>
            <p className="mt-0.5">{visibleError}</p>
          </div>
        </div>
      )}

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
        {...register('trap')}
      />

      <FormField label="Correo electrónico" error={errors.email?.message}>
        <div className="relative">
          <Mail
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            disabled={isBlocked || isSubmitting}
            aria-invalid={errors.email ? true : undefined}
            className={`w-full rounded-xl border bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
              errors.email
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                : 'border-slate-200 focus:border-[#0f2744] focus:ring-[#0f2744]/15'
            }`}
            {...register('email')}
          />
        </div>
      </FormField>

      <FormField label="Contraseña" error={errors.password?.message}>
        <div className="relative">
          <Lock
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Ingresa tu contraseña"
            disabled={isBlocked || isSubmitting}
            aria-invalid={errors.password ? true : undefined}
            className={`w-full rounded-xl border bg-white py-2.5 pl-11 pr-12 text-sm text-slate-800 transition-all placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 ${
              errors.password
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
                : 'border-slate-200 focus:border-[#0f2744] focus:ring-[#0f2744]/15'
            }`}
            {...register('password')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={isBlocked || isSubmitting}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </FormField>

      <Button
        type="submit"
        size="lg"
        isLoading={isSubmitting}
        disabled={isBlocked}
        className="w-full rounded-xl border-0 bg-[#0f2744] py-2.5 text-white shadow-md shadow-[#0f2744]/25 hover:bg-[#1a3a5c] disabled:bg-slate-400"
      >
        <LogIn size={18} />
        Ingresar
      </Button>
    </form>
  )
}

import { useEffect } from 'react'
import { BarChart3, Package, ShieldCheck, ShoppingCart } from 'lucide-react'
import { LoginForm } from '@presentation/components/auth/LoginForm.tsx'
import { BRAND } from '@shared/constants/brand.constants.ts'

const FEATURES = [
  { icon: Package, label: 'Inventario', desc: 'Stock en tiempo real' },
  { icon: ShoppingCart, label: 'Ventas', desc: 'Punto de venta integrado' },
  { icon: BarChart3, label: 'Reportes', desc: 'Métricas del negocio' },
  { icon: ShieldCheck, label: 'Seguridad', desc: 'Acceso por roles' },
] as const

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center ${compact ? 'gap-3' : 'gap-4'}`}>
      <div
        className={`flex shrink-0 items-center justify-center rounded-xl bg-[#0f2744] font-black tracking-tighter text-white shadow-lg ${
          compact ? 'h-10 w-10 text-xs' : 'h-12 w-12 text-sm'
        }`}
      >
        EF
      </div>
      <div>
        <p
          className={`font-black uppercase tracking-[0.16em] text-white ${
            compact ? 'text-sm' : 'text-lg xl:text-xl'
          }`}
        >
          {BRAND.NAME}
        </p>
        <p className={`text-slate-300 ${compact ? 'text-[11px]' : 'text-xs xl:text-sm'}`}>
          {BRAND.TAGLINE}
        </p>
      </div>
    </div>
  )
}

export function LoginPage() {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousHeight = document.body.style.height
    document.body.style.overflow = 'hidden'
    document.body.style.height = '100dvh'

    return () => {
      document.body.style.overflow = previousOverflow
      document.body.style.height = previousHeight
    }
  }, [])

  return (
    <div className="flex h-dvh max-h-dvh overflow-hidden bg-[#f4f6f8]">
      <div className="relative hidden h-dvh w-[54%] shrink-0 overflow-hidden xl:flex">
        <img
          src={BRAND.LOGIN_IMAGE}
          alt={`Interior de ${BRAND.NAME}`}
          className="absolute inset-0 h-full w-full object-cover object-[center_28%]"
        />
        <div className="absolute inset-0 bg-linear-to-r from-[#071526]/92 via-[#0f2744]/72 to-[#0f2744]/35" />
        <div className="absolute inset-0 bg-linear-to-t from-[#071526]/88 via-transparent to-[#071526]/25" />

        <div className="relative z-10 flex h-full flex-col justify-between p-8 2xl:p-12">
          <BrandMark />

          <div className="max-w-lg">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300">
              Panel administrativo
            </p>
            <h2 className="mb-3 text-3xl font-bold leading-tight text-white 2xl:text-4xl">
              Tu ferretería, bajo control
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">{BRAND.DESCRIPTION}</p>
          </div>

          <div className="grid max-w-xl grid-cols-2 gap-2.5">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-md"
              >
                <Icon size={16} className="mb-1.5 text-slate-200" />
                <p className="text-xs font-semibold text-white">{label}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex h-dvh min-w-0 flex-1 flex-col overflow-hidden xl:w-[46%]">
        <div className="relative h-36 shrink-0 overflow-hidden sm:h-40 xl:hidden">
          <img
            src={BRAND.LOGIN_IMAGE}
            alt={`Interior de ${BRAND.NAME}`}
            className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#071526]/95 via-[#0f2744]/55 to-[#0f2744]/20" />
          <div className="relative z-10 flex h-full items-end p-4 sm:p-5">
            <BrandMark compact />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 py-4 sm:px-8 xl:px-10">
          <div className="w-full max-w-[420px]">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-300/25 sm:p-6">
              <div className="mb-5">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Iniciar sesión
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Accede al panel de {BRAND.NAME}
                </p>
              </div>

              <LoginForm />
            </div>

            <p className="mt-4 text-center text-[11px] text-slate-400">
              © {new Date().getFullYear()} {BRAND.NAME}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

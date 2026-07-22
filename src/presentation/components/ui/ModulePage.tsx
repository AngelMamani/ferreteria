import type { LucideIcon } from 'lucide-react'
import { Construction } from 'lucide-react'

interface ModulePageProps {
  title: string
  description: string
  icon: LucideIcon
}

export function ModulePage({ title, description, icon: Icon }: ModulePageProps) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
          <Icon size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
          <p className="mt-1 text-slate-500">{description}</p>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <Construction className="mx-auto mb-4 text-slate-300" size={48} />
        <h3 className="text-lg font-semibold text-slate-700">Módulo en desarrollo</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Este módulo será implementado en las siguientes fases del proyecto.
          La navegación y permisos ya están configurados.
        </p>
      </div>
    </div>
  )
}

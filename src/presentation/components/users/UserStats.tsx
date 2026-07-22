import { Shield, UserCheck, Users, UserX } from 'lucide-react'
import type { UserSummaryDto } from '@application/dto/UserDto.ts'
import { UserRoleLabels } from '@domain/enums/UserRole.ts'

interface UserStatsProps {
  summary: UserSummaryDto
}

export function UserStats({ summary }: UserStatsProps) {
  const cards = [
    {
      label: 'Total usuarios',
      value: String(summary.total),
      hint: 'Registrados en el sistema',
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Activos',
      value: String(summary.activos),
      hint: 'Pueden iniciar sesión',
      icon: UserCheck,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'Inactivos',
      value: String(summary.inactivos),
      hint: 'Acceso suspendido',
      icon: UserX,
      color: 'text-slate-600 bg-slate-100',
    },
    {
      label: 'Administradores',
      value: String(summary.porRol.admin ?? 0),
      hint: UserRoleLabels.admin,
      icon: Shield,
      color: 'text-purple-600 bg-purple-50',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className={`rounded-lg p-2.5 ${card.color}`}>
            <card.icon size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className="text-xl font-bold text-slate-800">{card.value}</p>
            <p className="text-xs text-slate-400">{card.hint}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

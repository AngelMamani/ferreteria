import { CreditCard, Package, Wallet } from 'lucide-react'
import type { ReportsDashboardDto } from '@application/dto/ReportDto.ts'
import { formatCurrency } from '@shared/utils/format.ts'

interface ReportBreakdownSectionProps {
  report: ReportsDashboardDto
}

export function ReportBreakdownSection({ report }: ReportBreakdownSectionProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-semibold text-slate-800">Ventas por método de pago</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <Wallet size={16} className="text-green-600" />
              Efectivo
            </div>
            <span className="font-semibold text-slate-800">
              {formatCurrency(report.ventas.efectivo)}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <CreditCard size={16} className="text-purple-600" />
              Yape
            </div>
            <span className="font-semibold text-slate-800">
              {formatCurrency(report.ventas.yape)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">Descuentos aplicados</span>
            <span className="font-medium text-red-600">
              -{formatCurrency(report.ventas.descuentos)}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-semibold text-slate-800">Estado del inventario</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <Package size={16} className="text-blue-600" />
              Productos activos
            </div>
            <span className="font-semibold text-slate-800">{report.inventario.activos}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <span className="text-sm text-slate-700">Stock bajo</span>
            <span className="font-semibold text-amber-600">{report.inventario.stockBajo}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
            <span className="text-sm text-slate-700">Sin stock</span>
            <span className="font-semibold text-red-600">{report.inventario.sinStock}</span>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">Productos ingresados (compras)</span>
            <span className="font-medium text-slate-800">
              {report.compras.productosIngresados} unidades
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { Barcode, Search } from 'lucide-react'

interface ProductSearchBarProps {
  value: string
  onChange: (value: string) => void
  onScan: (code: string) => void
}

export function ProductSearchBar({ value, onChange, onScan }: ProductSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim()) {
      onScan(value.trim())
    }
  }

  return (
    <div className="relative">
      <Search
        size={18}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Buscar por nombre, código o escanear..."
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-11 text-sm transition-all placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
      />
      <Barcode
        size={18}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300"
      />
    </div>
  )
}

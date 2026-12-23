import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Store, Package, Boxes, ClipboardList, ChevronDown, LogOut, Menu, X } from 'lucide-react'

const navigation = [
  { heading: 'MENU UTAMA', items: [
    { label: 'Kasir Penjualan', to: '/kasir', icon: Store },
    { label: 'Stok Menu', to: '/stok-menu', icon: Package },
    { label: 'Stok Bahan Baku', to: '/stok-bahan-baku', icon: Boxes },
  ] },
  { heading: 'LAPORAN & SHIFT', items: [
    { label: 'Rekap & Shift', to: '/rekap-shift', icon: ClipboardList },
  ] },
]

export default function Layout({ branch = 'Alun-alun', onBranchChange, onLogout, userName = 'Admin', userRole = 'Administrator' }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="min-h-screen bg-[#fbf5f7] text-[#29232a] md:flex">
      {mobileOpen && <button aria-label="Tutup navigasi" className="fixed inset-0 z-30 bg-slate-950/40 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={'fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-[#eadde2] bg-white transition-transform md:translate-x-0 ' + (mobileOpen ? 'translate-x-0' : '-translate-x-full')}>
        <div className="flex h-[88px] items-center justify-between border-b border-[#f0e5e9] px-6">
          <div className="leading-tight"><p className="text-xl font-extrabold tracking-tight text-[#b20e3b]">ChiLa-Chilo</p><p className="mt-1 text-[8px] font-bold tracking-[1.5px] text-[#a16b7d]">KULINER &amp; MANAJEMEN</p></div>
          <button className="rounded-lg p-2 text-slate-500 md:hidden" onClick={() => setMobileOpen(false)} aria-label="Tutup menu"><X size={19} /></button>
        </div>
        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
          {navigation.map((group) => <section key={group.heading}>
            <p className="mb-2 px-3 text-[10px] font-extrabold tracking-[1.2px] text-[#a2959b]">{group.heading}</p>
            <div className="space-y-1">{group.items.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => 'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ' + (isActive ? 'bg-[#b20e3b] text-white shadow-md shadow-rose-900/10' : 'text-[#645960] hover:bg-[#fff0f4] hover:text-[#a30d36]')}><Icon size={18} strokeWidth={1.9} /><span>{label}</span></NavLink>)}</div>
          </section>)}
        </nav>
        <div className="flex items-center gap-3 border-t border-[#f0e5e9] p-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#fbe8ee] text-sm font-extrabold text-[#b20e3b]">{userName.slice(0, 1).toUpperCase()}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{userName}</p><p className="text-xs text-[#91858b]">{userRole}</p></div>
          <button onClick={onLogout} title="Keluar" aria-label="Keluar" className="rounded-lg p-2 text-[#9a6878] hover:bg-[#fff0f4] hover:text-[#b20e3b]"><LogOut size={17} /></button>
        </div>
      </aside>
      <div className="min-w-0 flex-1 md:ml-[248px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#eadde2] bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3"><button onClick={() => setMobileOpen(true)} aria-label="Buka menu" className="rounded-lg p-2 text-[#645960] hover:bg-[#fbe8ee] md:hidden"><Menu size={20} /></button><div><p className="text-sm font-bold text-[#342a2f] sm:text-base">Sistem Informasi Manajemen &amp; POS</p><p className="mt-0.5 text-[10px] text-[#9a8d93]">ChiLa-Chilo</p></div></div>
          <label className="flex items-center gap-2 rounded-lg border border-[#eadde2] bg-[#fffafb] px-3 py-2 text-xs font-semibold text-[#6d6067]"><span className="hidden text-[#9a8d93] sm:inline">Cabang</span><select value={branch} onChange={(event) => onBranchChange?.(event.target.value)} className="max-w-[112px] cursor-pointer bg-transparent font-bold text-[#a30d36] outline-none"><option value="Alun-alun">Alun-alun</option><option value="Pusat">Pusat</option></select><ChevronDown size={14} className="text-[#a16b7d]" /></label>
        </header>
        <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-7"><Outlet /></main>
      </div>
    </div>
  )
}

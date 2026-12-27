import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

export default function Login({ onLogin, onDemoLogin, loading = false, error = '', success = '', showDemo = import.meta.env.DEV }) {
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function submit(event) {
    event.preventDefault()
    onLogin?.({ identity: identity.trim(), password, remember })
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-12 lg:px-16 xl:px-24">
        <a href="/" className="w-fit text-[22px] font-extrabold leading-none tracking-tight text-[#b20e3b]">ChiLa-Chilo<span className="mt-1 block text-[8px] font-bold tracking-[1.5px]">KULINER &amp; MANAJEMEN</span></a>
        <div className="mx-auto my-auto w-full max-w-[430px] py-12">
          <p className="text-[10px] font-extrabold tracking-[1px] text-[#b20e3b]">AKUN KARYAWAN</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#30272c]">Selamat datang kembali</h1>
          <p className="mt-2 text-sm leading-6 text-[#91858b]">Masuk untuk mulai mengelola operasional ChiLa-Chilo hari ini.</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block"><span className="mb-2 block text-xs font-bold text-[#40373c]">Email atau username</span><input autoComplete="username" required value={identity} onChange={(event) => setIdentity(event.target.value)} placeholder="Masukkan email atau username" className="h-11 w-full rounded-lg border border-[#eadde2] bg-[#fffafb] px-3 text-sm outline-none transition placeholder:text-[#b0a5aa] focus:border-[#b20e3b] focus:ring-2 focus:ring-[#b20e3b]/10" /></label>
            <label className="block"><span className="mb-2 block text-xs font-bold text-[#40373c]">Kata sandi</span><span className="relative block"><input autoComplete="current-password" required type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan kata sandi" className="h-11 w-full rounded-lg border border-[#eadde2] bg-[#fffafb] px-3 pr-12 text-sm outline-none transition placeholder:text-[#b0a5aa] focus:border-[#b20e3b] focus:ring-2 focus:ring-[#b20e3b]/10" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute inset-y-0 right-3 text-[#9a8d93]">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <div className="flex items-center justify-between text-xs"><label className="flex cursor-pointer items-center gap-2 text-[#81747a]"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="accent-[#b20e3b]" />Ingat saya</label><button type="button" onClick={() => window.alert('Hubungi admin cabang untuk mengatur ulang kata sandi.')} className="font-bold text-[#b20e3b] hover:underline">Lupa kata sandi?</button></div>
            {error && <p role="alert" className="rounded-lg bg-[#fff0f2] px-3 py-2.5 text-xs text-[#ad173d]">{error}</p>}
            {success && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">{success}</p>}
            <button disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#b20e3b] px-4 text-sm font-bold text-white transition hover:bg-[#970b31] disabled:cursor-wait disabled:opacity-60">{loading ? 'Memproses...' : 'Masuk'} <ArrowRight size={16} /></button>
            {showDemo && <button type="button" onClick={onDemoLogin} className="h-10 w-full rounded-lg border border-[#e7c8d2] text-xs font-bold text-[#a30d36] transition hover:bg-[#fff0f4]">Masuk sebagai Demo</button>}
          </form>
          <p className="mt-6 rounded-lg bg-[#fbf5f7] p-3 text-center text-[11px] text-[#91858b]">Hubungi admin cabang untuk mendapatkan akun.</p>
        </div>
      </section>
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#f8e5eb] px-12 py-10 text-[#a30d36] lg:flex xl:px-20">
        <div><p className="text-2xl font-extrabold">ChiLa-Chilo</p><p className="mt-1 text-[8px] font-bold tracking-[1.5px]">KULINER &amp; MANAJEMEN</p></div>
        <div className="relative z-10 max-w-[490px]"><h2 className="text-5xl font-extrabold leading-[1.12] tracking-tight text-[#382b31]">Satu tempat untuk setiap aktivitas usaha Anda.</h2><p className="mt-5 max-w-[420px] text-sm leading-7 text-[#806b73]">Dari pesanan pertama hingga rekap shift terakhir. Kelola penjualan, stok, dan cabang dengan lebih teratur.</p><div className="mt-9 space-y-5">{[['01','Penjualan lebih praktis','Catat pesanan dan pembayaran.'],['02','Stok selalu terpantau','Kelola ketersediaan setiap menu.'],['03','Rekap per shift','Ringkasan shift pagi dan siang.']].map(([number,title,description]) => <div key={number} className="flex items-center gap-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#b20e3b] text-xs font-extrabold text-white">{number}</span><p className="text-xs font-bold text-[#46343b]">{title}<span className="mt-1 block text-[10px] font-normal text-[#806b73]">{description}</span></p></div>)}</div></div>
        <p className="text-[9px] text-[#8c6975]">Sistem Kasir &amp; Manajemen Cabang</p>
      </aside>
    </main>
  )
}

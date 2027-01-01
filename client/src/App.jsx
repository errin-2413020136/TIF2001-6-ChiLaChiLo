import { useEffect, useState } from 'react'
import { loginUser } from './services/api'
import {
  ShoppingCart, Package, Boxes, ClipboardList, LogOut, Eye, EyeOff,
  Plus, Minus, Trash2, Pencil, X, Search, ChevronDown, Sun, Sunset,
  ReceiptText, FilePlus2, ArrowLeft, Check, AlertTriangle, Store
} from './components/Icons.jsx'
import './App.css'

const money = (value) => new Intl.NumberFormat('id-ID').format(Number(value) || 0)
const rupiah = (value) => 'Rp ' + money(value)
const foodSeed = [
  { id: 1, name: 'Small', price: 10000, stock: 18 },
  { id: 2, name: 'Medium', price: 15000, stock: 15 },
  { id: 3, name: 'Large', price: 20000, stock: 12 },
]
const ingredientSeed = [
  { id: 1, name: 'Tepung tapioka', stock: 25, unit: 'kg', minimum: 10, category: 'Bahan utama' },
  { id: 2, name: 'Daging ayam', stock: 8, unit: 'kg', minimum: 5, category: 'Bahan utama' },
  { id: 3, name: 'Minyak goreng', stock: 12, unit: 'liter', minimum: 5, category: 'Bahan pendukung' },
  { id: 4, name: 'Bumbu tabur', stock: 1, unit: 'kg', minimum: 2, category: 'Bumbu & pelengkap' },
  { id: 5, name: 'Saus sambal', stock: 0, unit: 'liter', minimum: 3, category: 'Bumbu & pelengkap' },
]
const sizes = ['Small', 'Medium Jumbo', 'Large', 'Mozarella', 'K. Lava']
const freezerSizes = ['Small', 'Medium Jumbo', 'Large', 'Mozarella', 'K. Lava']
const chickenPrice = (name, food) => { const normalized = name === 'Medium Jumbo' ? 'Medium' : name; const key = normalized.toLowerCase().replace(/[.\s-]/g, ''); if (key === 'mozarella' || key === 'mozzarella') return 20000; if (key === 'klava' || key === 'hotlava') return 3000; return food.find((item) => item.name.toLowerCase() === normalized.toLowerCase())?.price || 0 }
const blankChicken = () => sizes.map((size) => ({ size, start: '', end: '', sold: 0, total: 0 }))
const blankFreezer = () => freezerSizes.map((size) => ({ size, start: '', added: '', sold: '' }))
const freshRecap = (shift = 'Pagi', branch = 'Pusat') => ({ date: new Date().toISOString().slice(0, 10), person: 'Admin', shift, branch, chicken: blankChicken(), qris: '', shopping: '', freezer: blankFreezer() })
const readStore = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback } catch { return fallback } }

function App() {
  const [page, setPage] = useState('login')
  const [identity, setIdentity] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [branch, setBranch] = useState('Pusat')
  const [food, setFood] = useState(() => readStore('chila_demo_food', foodSeed))
  const [ingredients, setIngredients] = useState(() => readStore('chila_demo_ingredients', ingredientSeed))
  const [cart, setCart] = useState([])
  const [cash, setCash] = useState('')
  const [payment, setPayment] = useState('Tunai')
  const [transactions, setTransactions] = useState(() => readStore('chila_demo_transactions', [
    { id: 'ORD-1021', date: new Date().toLocaleDateString('id-ID'), time: '10:45', shift: 'Pagi', branch: 'Pusat', item: 'Large (2)', method: 'Tunai', total: 40000 },
    { id: 'ORD-1022', date: new Date().toLocaleDateString('id-ID'), time: '11:15', shift: 'Pagi', branch: 'Pusat', item: 'Medium (1)', method: 'QRIS', total: 15000 },
  ]))
  const [shiftStates, setShiftStates] = useState(() => readStore('chila_demo_shift_states', { Pagi: false, Siang: false }))
  const [selectedShift, setSelectedShift] = useState('Pagi')
  const [reportTab, setReportTab] = useState('Riwayat Transaksi')
  const [recaps, setRecaps] = useState(() => readStore('chila_demo_recaps', []))
  const [recapDraft, setRecapDraft] = useState(freshRecap)
  const [recapMode, setRecapMode] = useState('create')
  const [activeRecapId, setActiveRecapId] = useState(null)
  const [stockModal, setStockModal] = useState(null)
  const [stockForm, setStockForm] = useState({ name: '', price: 10000, stock: 0, addition: 0, minimum: 0, unit: 'kg', category: 'Bahan utama' })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [stockFilter, setStockFilter] = useState('Semua')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [demoMode, setDemoMode] = useState(false)

  useEffect(() => { localStorage.setItem('chila_demo_food', JSON.stringify(food)) }, [food])
  useEffect(() => { localStorage.setItem('chila_demo_ingredients', JSON.stringify(ingredients)) }, [ingredients])
  useEffect(() => { localStorage.setItem('chila_demo_transactions', JSON.stringify(transactions)) }, [transactions])
  useEffect(() => { localStorage.setItem('chila_demo_shift_states', JSON.stringify(shiftStates)) }, [shiftStates])
  useEffect(() => { localStorage.setItem('chila_demo_recaps', JSON.stringify(recaps)) }, [recaps])

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const change = Math.max(0, Number(cash || 0) - cartTotal)
  const chickenTotal = recapDraft.chicken.reduce((sum, row) => sum + (Number(row.total) || 0), 0)
  const freezerEnd = (row) => [row.start, row.added, row.sold].every((value) => value !== '' && value !== null && value !== undefined) ? Number(row.start) + Number(row.added) - Number(row.sold) : null
  const netCash = chickenTotal - (Number(recapDraft.qris) || 0) - (Number(recapDraft.shopping) || 0)
  const difference = netCash
  const filteredIngredients = ingredients.filter((item) => {
    const matchesFilter = stockFilter === 'Semua' || (stockFilter === 'Perlu restok' ? item.stock <= item.minimum : item.category === stockFilter)
    return matchesFilter && item.name.toLowerCase().includes(search.toLowerCase())
  })

  async function submitLogin(event) {
    event.preventDefault()
    setAuthError('')
    if (!identity.trim() || !password) { setAuthError('Masukkan email/username dan kata sandi.'); return }
    setAuthLoading(true)
    try {
      const result = await loginUser(identity.trim(), password)
      if (result?.token) localStorage.setItem('auth_token', result.token)
      setDemoMode(false)
      setPage('Kasir Penjualan')
    } catch (error) {
      setAuthError(error.message || 'Login gagal. Periksa kembali akun Anda atau gunakan Demo Mode.')
    } finally { setAuthLoading(false) }
  }
  function enterDemo() {
    setDemoMode(true)
    setAuthError('')
    setPage('Kasir Penjualan')
    setNotice('Demo Mode aktif. Semua perubahan disimpan lokal di browser ini.')
  }
  function logout() {
    if (!demoMode) localStorage.removeItem('auth_token')
    setDemoMode(false); setPage('login'); setCart([]); setPassword('')
  }
  function addToCart(product) {
    const qty = cart.find((item) => item.id === product.id)?.qty || 0
    if (qty >= product.stock) { setNotice('Stok menu tidak mencukupi.'); return }
    setCart((current) => current.some((item) => item.id === product.id)
      ? current.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item)
      : [...current, { ...product, qty: 1 }])
  }
  function changeQty(id, delta) {
    setCart((current) => current.map((item) => item.id === id ? { ...item, qty: item.qty + delta } : item).filter((item) => item.qty > 0))
  }
  function checkout(method = payment) {
    if (!cart.length) { setNotice('Keranjang masih kosong.'); return }
    if (!shiftStates[selectedShift]) { setNotice('Mulai Shift ' + selectedShift + ' terlebih dahulu.'); return }
    if (method === 'Tunai' && Number(cash) < cartTotal) { setNotice('Uang tunai belum mencukupi total pembayaran.'); return }
    const order = { id: 'ORD-' + (1023 + transactions.length), date: new Date().toLocaleDateString('id-ID'), time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), shift: selectedShift, branch, item: cart.map((item) => item.name + ' (' + item.qty + ')').join(', '), method, total: cartTotal }
    setTransactions((rows) => [order, ...rows])
    setFood((rows) => rows.map((product) => { const sold = cart.find((item) => item.id === product.id); return sold ? { ...product, stock: Math.max(0, product.stock - sold.qty) } : product }))
    setCart([]); setCash(''); setNotice('Pembayaran berhasil dicatat di Demo Mode.')
  }
  function toggleShift(name) {
    setSelectedShift(name)
    setShiftStates((current) => ({ ...current, [name]: !current[name] }))
    setNotice(shiftStates[name] ? 'Shift ' + name + ' telah diakhiri.' : 'Shift ' + name + ' berhasil dimulai.')
  }
  function openStock(item, type, isNew = false) {
    setStockModal({ type, id: item?.id, isNew })
    setStockForm(item ? { name: item.name, price: item.price || 10000, stock: isNew ? 0 : item.stock, addition: 0, minimum: item.minimum || 0, unit: item.unit || 'kg', category: item.category || 'Bahan utama' } : { name: '', price: 10000, stock: 0, addition: 0, minimum: 0, unit: 'kg', category: 'Bahan utama' })
  }
  function saveStock(event) {
    event.preventDefault()
    if (!stockForm.name.trim() || Number(stockForm.stock) < 0 || Number(stockForm.price) < 0) return
    if (stockModal.type === 'food') {
      setFood((rows) => stockModal.isNew ? [...rows, { id: Math.max(0, ...rows.map((x) => x.id)) + 1, name: stockForm.name.trim(), price: Number(stockForm.price), stock: Number(stockForm.stock) + Number(stockForm.addition || 0) }] : rows.map((x) => x.id === stockModal.id ? { ...x, name: stockForm.name.trim(), price: Number(stockForm.price), stock: Number(x.stock) + Number(stockForm.addition || 0) } : x))
    } else {
      setIngredients((rows) => stockModal.isNew ? [...rows, { id: Math.max(0, ...rows.map((x) => x.id)) + 1, ...stockForm, stock: Number(stockForm.stock) + Number(stockForm.addition || 0), minimum: Number(stockForm.minimum) }] : rows.map((x) => x.id === stockModal.id ? { ...x, ...stockForm, stock: Number(x.stock) + Number(stockForm.addition || 0), minimum: Number(stockForm.minimum) } : x))
    }
    setStockModal(null); setNotice(stockModal.isNew ? 'Data stok berhasil ditambahkan.' : 'Data stok berhasil diperbarui.')
  }
  function confirmDelete() {
    if (deleteTarget.type === 'food') setFood((rows) => rows.filter((x) => x.id !== deleteTarget.id))
    else setIngredients((rows) => rows.filter((x) => x.id !== deleteTarget.id))
    setDeleteTarget(null); setNotice('Data berhasil dihapus dari data demo.')
  }
  function patchChicken(index, key, value) {
    if (value !== '' && (!/^\d+$/.test(value) || Number(value) < 0)) return
    setRecapDraft((draft) => ({ ...draft, chicken: draft.chicken.map((row, i) => {
      if (i !== index) return row
      const next = { ...row, [key]: value }
      const start = Number(next.start) || 0, end = Number(next.end) || 0
      next.sold = next.start !== '' && next.end !== '' && end <= start ? start - end : 0
      next.total = next.sold * chickenPrice(next.size, food)
      return next
    }) }))
  }
  function patchFreezer(index, key, value) {
    if (value !== '' && (!/^\d+$/.test(value) || Number(value) < 0)) return
    setRecapDraft((draft) => ({ ...draft, freezer: draft.freezer.map((row, i) => i === index ? { ...row, [key]: value } : row) }))
  }
  function openRecap(mode, row) {
    setRecapMode(mode)
    setActiveRecapId(row?.id || null)
    setRecapDraft(row ? JSON.parse(JSON.stringify(row.data)) : freshRecap(selectedShift, branch))
    setReportTab('Rekap Penjualan')
  }
  function saveRecap(event) {
    event.preventDefault()
    const invalidChicken = recapDraft.chicken.some((row) => row.start !== '' && row.end !== '' && Number(row.end) > Number(row.start))
    const invalidFreezer = recapDraft.freezer.some((row) => freezerEnd(row) !== null && freezerEnd(row) < 0)
    if (invalidChicken || invalidFreezer || recapDraft.qris === '' || recapDraft.shopping === '' || netCash < 0) { setNotice('Isi QRIS dan Belanja (boleh 0), serta periksa kembali stok dan pembayaran.'); return }
    const payload = { ...recapDraft, chicken: recapDraft.chicken.map((row) => ({ ...row, sold: row.start !== '' && row.end !== '' ? Number(row.start) - Number(row.end) : 0, total: (row.start !== '' && row.end !== '' ? Number(row.start) - Number(row.end) : 0) * chickenPrice(row.size, food) })), freezer: recapDraft.freezer.map((row) => ({ ...row, end: freezerEnd(row) })) }
    const row = { id: activeRecapId || 'REK-' + Date.now(), date: payload.date, shift: payload.shift, person: payload.person, branch: payload.branch, total: chickenTotal, status: 'Tersimpan', data: payload }
    setRecaps((current) => recapMode === 'edit' ? current.map((item) => item.id === activeRecapId ? row : item) : [row, ...current])
    setReportTab('Riwayat Rekapan'); setNotice(recapMode === 'edit' ? 'Perubahan rekapan berhasil disimpan.' : 'Rekapan baru berhasil disimpan.')
  }
  function deleteRecap() {
    setRecaps((rows) => rows.filter((row) => row.id !== deleteTarget.id))
    setDeleteTarget(null); setNotice('Rekapan berhasil dihapus.')
  }
  const shiftRows = (name) => transactions.filter((row) => row.shift === name && row.branch === branch)
  const shiftSummary = (name) => ({ rows: shiftRows(name), total: shiftRows(name).reduce((sum, row) => sum + row.total, 0), cash: shiftRows(name).filter((row) => row.method === 'Tunai').reduce((sum, row) => sum + row.total, 0) })

  if (page === 'login') return (
    <main className="login-screen">
      <section className="login-brand-panel"><div className="brand-mark">CC</div><h1>ChiLa-Chilo</h1><p>KULINER &amp; MANAJEMEN</p><div className="login-illustration"><Store size={58} strokeWidth={1.2}/></div><span>Sistem Kasir &amp; Manajemen Cabang</span></section>
      <section className="login-content"><div className="login-card"><span className="eyebrow">AKSES KARYAWAN</span><h2>Selamat datang kembali</h2><p className="login-subtitle">Masuk untuk mulai mengelola operasional ChiLa-Chilo hari ini.</p>
        <form onSubmit={submitLogin} className="login-form"><label>Email atau username<input value={identity} onChange={(e) => setIdentity(e.target.value)} autoComplete="username" placeholder="Masukkan email atau username"/></label><label>Kata sandi<span className="password-wrap"><input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="Masukkan kata sandi"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Tampilkan atau sembunyikan kata sandi">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label><div className="login-extras"><label className="remember"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}/> Ingat saya</label><button type="button" className="text-button" onClick={() => setAuthError('Hubungi admin cabang untuk bantuan pengaturan ulang kata sandi.')}>Lupa kata sandi?</button></div>{authError && <p className="auth-error">{authError}</p>}<button className="button-primary login-submit" disabled={authLoading}>{authLoading ? 'Memproses...' : 'Masuk'}</button><button type="button" className="button-outline login-submit" onClick={enterDemo}>Masuk sebagai Demo</button></form><p className="login-footer">Belum memiliki akun? <b>Hubungi admin cabang untuk mendapatkan akun.</b></p></div></section>
    </main>
  )

  const nav = [
    { label: 'Kasir Penjualan', icon: ShoppingCart },
    { label: 'Stok Makanan', icon: Package },
    { label: 'Stok Bahan Baku', icon: Boxes },
    { label: 'Rekap & Shift', icon: ClipboardList },
  ]
  const title = page === 'Stok Makanan' ? 'Manajemen Stok Makanan' : page === 'Stok Bahan Baku' ? 'Manajemen Stok Bahan Baku' : page === 'Rekap & Shift' ? 'Rekap Penjualan & Shift' : 'Kasir Penjualan'

  return (
    <div className="app-shell">
      <aside className="sidebar"><div className="brand"><div className="brand-mark small">CC</div><div><b>ChiLa-Chilo</b><small>KULINER &amp; MANAJEMEN</small></div></div><div className="nav-caption">MENU UTAMA</div><nav>{nav.map(({ label, icon: Icon }) => <button key={label} className={'nav-link ' + (page === label ? 'active' : '')} onClick={() => { setPage(label); setNotice('') }}><Icon size={17}/><span>{label}</span></button>)}</nav><div className="sidebar-bottom"><div className="profile-avatar">A</div><div className="profile-copy"><b>Admin</b><small>Administrator</small></div><button className="logout-button" onClick={logout} title="Keluar"><LogOut size={17}/></button></div></aside>
      <main className="main-panel"><header className="topbar"><div className="topbar-title"><b>{title}</b><span>ChiLa-Chilo <i>/</i> {title}</span></div><div className="topbar-right"><label className="branch-select"><Store size={15}/><span>Cabang</span><select value={branch} onChange={(e) => setBranch(e.target.value)}><option>Pusat</option><option>Alun-alun</option></select><ChevronDown size={14}/></label><div className="top-profile"><span className="profile-avatar mini">A</span><span><b>Admin</b><small>Administrator</small></span></div></div></header>
        {notice && <button className="notice-bar" onClick={() => setNotice('')} role="status">{notice}<X size={14}/></button>}
        <div className="page-wrap">
          {page === 'Kasir Penjualan' && <><div className="page-intro"><div><span className="eyebrow">POINT OF SALES</span><h1>Kasir Penjualan</h1><p>Pilih menu, masukkan pesanan, dan selesaikan pembayaran.</p></div><span className={'shift-indicator ' + (shiftStates[selectedShift] ? 'is-active' : '')}>{shiftStates[selectedShift] ? '● Shift ' + selectedShift + ' Aktif' : '○ Shift belum aktif'}</span></div><div className="pos-layout"><section className="menu-section"><div className="section-heading"><div><h2>Menu tersedia</h2><p>Pilih ukuran Chickenroll untuk menambahkan ke keranjang.</p></div><span className="count-pill">{food.length} menu</span></div><div className="food-grid">{food.map((item) => <article className="food-card" key={item.id}><div className="food-art"><span>🍗</span><small>CHICKENROLL</small></div><div className="food-info"><div><h3>{item.name}</h3><span className={'stock-label ' + (item.stock < 5 ? 'low' : '')}>Stok {item.stock} porsi</span></div><b>{rupiah(item.price)}</b></div><button className="button-outline add-cart" disabled={!item.stock} onClick={() => addToCart(item)}><Plus size={15}/> Tambah</button></article>)}</div><div className="section-heading recent-heading"><div><h2>Transaksi terbaru</h2><p>Aktivitas penjualan terkini.</p></div><button className="text-button" onClick={() => { setPage('Rekap & Shift'); setReportTab('Riwayat Transaksi') }}>Lihat semua</button></div><TransactionTable rows={transactions.slice(0, 4)}/></section>
            <aside className="cart-card"><div className="cart-title"><div><h2>Keranjang pesanan</h2><p>{cart.length} jenis menu dipilih</p></div><span className="cart-icon"><ShoppingCart size={19}/></span></div>{cart.length === 0 ? <div className="empty-cart"><div><ShoppingCart size={28}/></div><b>Keranjang masih kosong</b><p>Pilih menu di sebelah kiri untuk memulai pesanan.</p></div> : <div className="cart-list">{cart.map((item) => <div className="cart-row" key={item.id}><div><b>{item.name}</b><small>{rupiah(item.price)}</small></div><div className="quantity"><button onClick={() => changeQty(item.id, -1)}><Minus size={13}/></button><b>{item.qty}</b><button onClick={() => changeQty(item.id, 1)}><Plus size={13}/></button></div><strong>{rupiah(item.price * item.qty)}</strong></div>)}</div>}<div className="cart-bottom"><div className="money-line"><span>Subtotal</span><b>{rupiah(cartTotal)}</b></div><label className="field-label">Uang tunai diterima<input type="number" min="0" value={cash} onChange={(e) => setCash(e.target.value)} placeholder="Masukkan nominal uang"/></label><div className="change-box"><span>Kembalian</span><b>{rupiah(change)}</b></div><div className="payment-toggle"><button className={payment === 'Tunai' ? 'selected' : ''} onClick={() => setPayment('Tunai')}>Bayar Tunai</button><button className={payment === 'QRIS' ? 'selected' : ''} onClick={() => setPayment('QRIS')}>QRIS</button></div><button className="button-primary pay-button" disabled={!cart.length} onClick={() => checkout(payment)}>Proses Pembayaran <ArrowLeft size={15}/></button><small className="demo-note">Transaksi demo tersimpan di browser ini.</small></div></aside></div></>}

          {page === 'Stok Makanan' && <><PageHeading eyebrow="INVENTARIS MENU" title="Manajemen Stok Makanan" subtitle="Atur ketersediaan, harga jual, dan jumlah stok makanan." action={<button className="button-primary" onClick={() => openStock(null, 'food', true)}><Plus size={16}/> Tambah Stok</button>}/><div className="summary-strip"><Summary label="Total menu" value={food.length + ' menu'}/><Summary label="Total stok tersedia" value={food.reduce((s, x) => s + x.stock, 0) + ' porsi'}/><Summary label="Stok perlu diperhatikan" value={food.filter((x) => x.stock < 5).length + ' menu'}/></div><div className="data-card"><div className="data-card-head"><div><h2>Daftar Stok Makanan</h2><p>Kelola menu dan persediaan produk.</p></div><label className="search-box"><Search size={15}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari makanan..."/></label></div><div className="table-scroll"><table><thead><tr><th>NAMA MAKANAN</th><th>HARGA JUAL</th><th>STOK SAAT INI</th><th>HAPUS</th><th>AKSI</th></tr></thead><tbody>{food.filter((x) => x.name.toLowerCase().includes(search.toLowerCase())).map((item) => <tr key={item.id}><td><b className="table-name">{item.name}</b></td><td>{rupiah(item.price)}</td><td><span className={'stock-pill ' + (item.stock < 5 ? 'warning' : 'safe')}>{item.stock} porsi</span></td><td><button className="delete-button" onClick={() => setDeleteTarget({ type: 'food', id: item.id, name: item.name })}><Trash2 size={14}/> Hapus</button></td><td><button className="edit-button" onClick={() => openStock(item, 'food')}><Pencil size={13}/> Edit Stok</button></td></tr>)}</tbody></table></div>{food.length === 0 && <EmptyState text="Belum ada data makanan."/>}</div></>}

          {page === 'Stok Bahan Baku' && <><PageHeading eyebrow="INVENTARIS BAHAN" title="Manajemen Stok Bahan Baku" subtitle="Pantau jumlah bahan, batas minimum, dan kebutuhan restok." action={<button className="button-primary" onClick={() => openStock(null, 'ingredient', true)}><Plus size={16}/> Tambah Stok</button>}/><div className="summary-strip two"><Summary label="Total bahan baku" value={ingredients.length + ' bahan'}/><Summary label="Perlu restok" value={ingredients.filter((x) => x.stock <= x.minimum).length + ' bahan'}/></div><div className="filter-row">{['Semua', 'Bahan utama', 'Bahan pendukung', 'Bumbu & pelengkap', 'Perlu restok'].map((item) => <button key={item} className={stockFilter === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setStockFilter(item)}>{item}</button>)}</div><div className="data-card"><div className="data-card-head"><div><h2>Daftar Stok Bahan Baku</h2><p>Perbarui persediaan dan batas minimum bahan.</p></div><label className="search-box"><Search size={15}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari bahan..."/></label></div><div className="table-scroll"><table><thead><tr><th>NAMA BAHAN</th><th>STOK SAAT INI</th><th>STOK MINIMUM</th><th>STATUS</th><th>HAPUS</th><th>AKSI</th></tr></thead><tbody>{filteredIngredients.map((item) => <tr key={item.id}><td><b className="table-name">{item.name}</b><small className="table-sub">{item.category}</small></td><td>{item.stock} {item.unit}</td><td>{item.minimum} {item.unit}</td><td><StatusBadge stock={item.stock} minimum={item.minimum}/></td><td><button className="delete-button" onClick={() => setDeleteTarget({ type: 'ingredient', id: item.id, name: item.name })}><Trash2 size={14}/> Hapus</button></td><td><button className="edit-button" onClick={() => openStock(item, 'ingredient')}><Pencil size={13}/> Edit Stok</button></td></tr>)}</tbody></table></div>{filteredIngredients.length === 0 && <EmptyState text="Tidak ada bahan pada kategori ini."/>}</div></>}

          {page === 'Rekap & Shift' && <><PageHeading eyebrow="LAPORAN OPERASIONAL" title="Rekap Penjualan & Shift" subtitle="Pantau transaksi, laporan penjualan, dan rekapan setiap shift."/><div className="report-tabs">{['Riwayat Transaksi', 'Rekap Penjualan', 'Riwayat Rekapan'].map((tab) => <button key={tab} className={reportTab === tab ? 'active' : ''} onClick={() => setReportTab(tab)}>{tab}</button>)}</div>
            {reportTab === 'Riwayat Transaksi' && <><div className="shift-cards">{['Pagi', 'Siang'].map((name) => { const rows = shiftSummary(name); const active = shiftStates[name]; return <article className={'shift-card ' + (active ? 'active' : '')} key={name}><div className="shift-card-top"><div className="shift-symbol">{name === 'Pagi' ? <Sun size={19}/> : <Sunset size={19}/>}</div><span className={'status-badge ' + (active ? 'green' : rows.rows.length ? 'gray' : 'amber')}>{active ? 'AKTIF' : rows.rows.length ? 'SELESAI' : 'BELUM DIMULAI'}</span></div><h3>Shift {name}</h3><p>{rows.rows.length} transaksi tercatat</p><div className="shift-total"><span>Total omzet</span><b>{rupiah(rows.total)}</b></div><div className="shift-total"><span>Kas tunai</span><b>{rupiah(rows.cash)}</b></div><button className={active ? 'button-outline full' : 'button-primary full'} onClick={() => toggleShift(name)}>{active ? 'Akhiri Shift' : 'Mulai Shift ' + name}</button></article> })}</div><div className="data-card transaction-card"><div className="data-card-head"><div><h2>Riwayat Transaksi Lengkap</h2><p>Daftar pesanan berdasarkan cabang aktif.</p></div><span className="count-pill">{transactions.filter((x) => x.branch === branch).length} transaksi</span></div><TransactionTable rows={transactions.filter((x) => x.branch === branch)}/></div></>}
            {reportTab === 'Rekap Penjualan' && <div className="report-landing"><div className="report-action-card"><div className="report-action-icon"><FilePlus2 size={22}/></div><div><h2>Buat rekapan baru</h2><p>Isi rekap penjualan, pembayaran, pengeluaran, dan stok freezer.</p></div><button className="button-primary" onClick={() => openRecap('create')}><Plus size={15}/> Buat Rekapan Baru</button></div><div className="report-action-card"><div className="report-action-icon pale"><ReceiptText size={22}/></div><div><h2>Riwayat rekapan</h2><p>Lihat seluruh rekapan shift yang pernah disimpan.</p></div><button className="button-outline" onClick={() => setReportTab('Riwayat Rekapan')}>Buka Riwayat</button></div></div>}
            {reportTab === 'Riwayat Rekapan' && <div className="data-card"><div className="data-card-head"><div><h2>Riwayat rekapan</h2><p>Daftar laporan shift yang telah disimpan.</p></div><button className="button-primary" onClick={() => openRecap('create')}><Plus size={15}/> Buat Rekapan</button></div><div className="table-scroll"><table><thead><tr><th>TANGGAL</th><th>SHIFT</th><th>PETUGAS</th><th>CABANG</th><th>TOTAL PENJUALAN</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{recaps.map((row) => <tr key={row.id}><td>{row.date}</td><td>{row.shift}</td><td>{row.person}</td><td>{row.branch}</td><td><b>{rupiah(row.total)}</b></td><td><span className="status-badge green">Tersimpan</span></td><td><div className="table-actions"><button className="text-button" onClick={() => openRecap('view', row)}>Lihat detail</button><button className="text-button" onClick={() => openRecap('edit', row)}>Edit rekapan</button><button className="icon-danger" title="Hapus rekapan" onClick={() => setDeleteTarget({ type: 'recap', id: row.id, name: row.id })}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div>{recaps.length === 0 && <EmptyState text="Belum ada rekapan tersimpan. Buat rekapan baru untuk memulai."/>}</div>}
          </>}
        </div>
      </main>

      {stockModal && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setStockModal(null)}><form className="modal-card stock-form" onSubmit={saveStock}><div className="modal-head"><div><span className="eyebrow">{stockModal.type === 'food' ? 'MANAJEMEN MENU' : 'MANAJEMEN BAHAN'}</span><h2>{stockModal.isNew ? 'Tambah stok' : 'Edit stok'} {stockModal.type === 'food' ? 'makanan' : 'bahan baku'}</h2></div><button type="button" className="icon-button" onClick={() => setStockModal(null)}><X size={18}/></button></div><label>Nama {stockModal.type === 'food' ? 'makanan' : 'bahan'}<input required value={stockForm.name} onChange={(e) => setStockForm({ ...stockForm, name: e.target.value })} placeholder="Masukkan nama"/></label>{stockModal.type === 'food' && <label>Harga jual (Rp)<input type="number" min="0" required value={stockForm.price} onChange={(e) => setStockForm({ ...stockForm, price: e.target.value })}/></label>}<div className="form-grid"><label>Stok saat ini<input type="number" min="0" required value={stockForm.stock} onChange={(e) => setStockForm({ ...stockForm, stock: e.target.value })} disabled={!stockModal.isNew}/></label><label>Stok penambahan<input type="number" min="0" value={stockForm.addition} onChange={(e) => setStockForm({ ...stockForm, addition: e.target.value })}/></label>{stockModal.type === 'ingredient' && <label>Stok minimum<input type="number" min="0" required value={stockForm.minimum} onChange={(e) => setStockForm({ ...stockForm, minimum: e.target.value })}/></label>}</div>{stockModal.type === 'ingredient' && <div className="form-grid"><label>Satuan<input value={stockForm.unit} onChange={(e) => setStockForm({ ...stockForm, unit: e.target.value })}/></label><label>Kategori<select value={stockForm.category} onChange={(e) => setStockForm({ ...stockForm, category: e.target.value })}><option>Bahan utama</option><option>Bahan pendukung</option><option>Bumbu &amp; pelengkap</option></select></label></div>}<div className="modal-actions"><button type="button" className="button-outline" onClick={() => setStockModal(null)}>Batal</button><button className="button-primary"><Check size={15}/> Simpan Perubahan</button></div></form></div>}

      {deleteTarget && <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setDeleteTarget(null)}><div className="modal-card confirm-card"><div className="confirm-icon"><AlertTriangle size={22}/></div><h2>{deleteTarget.type === 'recap' ? 'Hapus rekapan?' : 'Hapus menu?'}</h2><p>{deleteTarget.name} akan dihapus. Tindakan ini tidak dapat dibatalkan.</p><div className="modal-actions"><button className="button-outline" onClick={() => setDeleteTarget(null)}>Batal</button><button className="button-danger" onClick={deleteTarget.type === 'recap' ? deleteRecap : confirmDelete}>Hapus</button></div></div></div>}

      {page === 'Rekap & Shift' && reportTab === 'Rekap Penjualan' && recapMode !== 'view' && <RecapModal draft={recapDraft} setDraft={setRecapDraft} patchChicken={patchChicken} patchFreezer={patchFreezer} chickenTotal={chickenTotal} netCash={netCash} difference={difference} freezerEnd={freezerEnd} food={food} isShiftActive={Boolean(shiftStates[recapDraft.shift])} onSave={saveRecap} onClose={() => setReportTab('Riwayat Rekapan')} mode={recapMode}/>}
      {page === 'Rekap & Shift' && reportTab === 'Rekap Penjualan' && recapMode === 'view' && <RecapDetail recap={recapDraft} onEdit={() => setRecapMode('edit')} onBack={() => setReportTab('Riwayat Rekapan')} chickenTotal={chickenTotal} netCash={netCash} difference={difference} freezerEnd={freezerEnd}/>}
    </div>
  )
}

function PageHeading({ eyebrow, title, subtitle, action }) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div> }
function Summary({ label, value }) { return <div className="summary-card"><span>{label}</span><b>{value}</b></div> }
function EmptyState({ text }) { return <div className="empty-state">{text}</div> }
function StatusBadge({ stock, minimum }) { const status = stock === 0 ? 'Habis' : stock <= minimum ? 'Menipis' : 'Aman'; return <span className={'status-badge ' + (status === 'Aman' ? 'green' : status === 'Menipis' ? 'amber' : 'red')}>{status}</span> }
function TransactionTable({ rows }) { return <div className="table-scroll"><table><thead><tr><th>ID PESANAN</th><th>WAKTU &amp; SHIFT</th><th>DETAIL MAKANAN</th><th>METODE BAYAR</th><th>TOTAL</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td><b>{row.id}</b></td><td>{row.time}<small className="table-sub">Shift {row.shift}</small></td><td>{row.item}</td><td>{row.method}</td><td><b className="amount">{rupiah(row.total)}</b></td></tr>)}</tbody></table>{rows.length === 0 && <EmptyState text="Belum ada transaksi pada shift ini."/>}</div> }

function RecapModal({ draft, setDraft, patchChicken, patchFreezer, chickenTotal, netCash, difference, freezerEnd, onSave, onClose, mode, food, isShiftActive }) {
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }))
  const view = (key, value) => <label>{key}<input type="number" min="0" step="1" inputMode="numeric" autoComplete="off" aria-label={key} value={value ?? ''} placeholder="0" onChange={(e) => update(key, e.target.value)}/></label>
  const stockEndTotal = draft.freezer.reduce((sum, row) => sum + (freezerEnd(row) === null || freezerEnd(row) < 0 ? 0 : freezerEnd(row)), 0)
  return <div className="recap-overlay"><form className="recap-modal" onSubmit={onSave}><div className="recap-modal-head"><div><span className="eyebrow">LAPORAN SHIFT</span><h2>{mode === 'edit' ? 'Ubah Rekapan' : 'Buat Rekapan'}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18}/></button></div><div className="recap-meta"><label>Hari / Tanggal<input type="date" value={draft.date} onChange={(e) => update('date', e.target.value)}/></label><label>Person / Petugas<input value={draft.person} onChange={(e) => update('person', e.target.value)}/></label><label>Shift<select value={draft.shift} onChange={(e) => update('shift', e.target.value)}><option>Pagi</option><option>Siang</option></select></label><label>Cabang<select value={draft.branch} onChange={(e) => update('branch', e.target.value)}><option>Pusat</option><option>Alun-alun</option></select></label></div>
    <section className="recap-section"><div className="recap-section-title"><div><b>01</b><h3>Rekap Penjualan Chickenroll</h3></div><small>Jumlah terjual dan nominal dalam rupiah</small></div><div className="table-scroll"><table className="recap-table"><thead><tr><th>SIZE</th><th>STOK AWAL</th><th>STOK AKHIR</th><th>TERJUAL</th><th>TOTAL (Rp)</th></tr></thead><tbody>{draft.chicken.map((row, i) => <tr key={row.size}><td><b>{row.size}</b></td>{['start','end'].map((key) => <td><input type="number" min="0" value={row[key]} placeholder="-" step="1" className={key === 'end' && row.start !== '' && row[key] !== '' && Number(row[key]) > Number(row.start) ? 'input-invalid' : ''} onChange={(e) => patchChicken(i, key, e.target.value)}/></td>)}<td><span className={'calculated ' + (row.start !== '' && row.end !== '' && Number(row.end) > Number(row.start) ? 'text-invalid' : '')}>{row.start !== '' && row.end !== '' && Number(row.end) <= Number(row.start) ? Number(row.start) - Number(row.end) : 0}</span></td><td><span className="calculated currency-cell">{rupiah(row.start !== '' && row.end !== '' && Number(row.end) <= Number(row.start) ? (Number(row.start) - Number(row.end)) * chickenPrice(row.size, food) : 0)}</span></td></tr>)}</tbody></table></div><div className="recap-total-row"><span>Total penjualan chickenroll</span><b>{rupiah(chickenTotal)}</b></div></section>
    <section className="recap-section"><div className="recap-section-title"><div><b>02</b><h3>Pembayaran &amp; Setoran</h3></div><small>Selisih setoran {rupiah(difference)}</small></div><div className="payment-fields four"><div className="calculated-field"><span>Total Penjualan</span><b className="readonly-money">{rupiah(chickenTotal)}</b></div>{view('QRIS', draft.qris)}{view('Belanja', draft.shopping)}<div className="calculated-field"><span>Tunai Bersih</span><b className={netCash < 0 ? 'negative-money' : ''}>{rupiah(netCash)}</b></div></div><div className={'difference-banner ' + (difference < 0 ? 'negative' : 'positive')}><span>Selisih setoran</span><b>{rupiah(difference)}</b></div></section>
    <section className="recap-section"><div className="recap-section-title"><div><b>03</b><h3>Stok Barang Freezer</h3></div><small>Stok akhir = stok awal + penambahan − terjual</small></div><div className="table-scroll"><table className="recap-table"><thead><tr><th>SIZE</th><th>STOK AWAL</th><th>PENAMBAHAN</th><th>TERJUAL</th><th>STOK AKHIR</th></tr></thead><tbody>{draft.freezer.map((row, i) => <tr key={row.size}><td><b>{row.size}</b></td>{['start','added','sold'].map((key) => <td><input type="number" min="0" step="1" placeholder="-" value={row[key]} className={freezerEnd(row) !== null && freezerEnd(row) < 0 ? 'input-invalid' : ''} onChange={(e) => patchFreezer(i, key, e.target.value)}/></td>)}<td><span className={'calculated ' + (freezerEnd(row) !== null && freezerEnd(row) < 0 ? 'text-invalid' : '')}>{freezerEnd(row) === null ? '–' : freezerEnd(row)}</span></td></tr>)}</tbody></table></div></section>
    <footer className="recap-footer"><div className="recap-footer-status"><span className={"status-dot " + (isShiftActive ? "" : "inactive")}/><span>Shift {draft.shift} · {draft.branch}</span></div><div className="recap-footer-stats"><span><small>TOTAL</small><b>{rupiah(chickenTotal)}</b></span><span><small>SELISIH</small><b>{rupiah(difference)}</b></span><span><small>STOK AKHIR</small><b>{stockEndTotal} item</b></span></div><div className="modal-actions"><button type="button" className="button-outline" onClick={onClose}>Batal</button><button className="button-primary"><Check size={15}/> {mode === 'edit' ? 'Simpan Perubahan' : 'Simpan Rekapan'}</button></div></footer></form></div>
}
function RecapDetail({ recap, onEdit, onBack, chickenTotal, netCash, difference, freezerEnd }) { return <div className="detail-report"><div className="detail-toolbar"><button className="button-outline" onClick={onBack}><ArrowLeft size={15}/> Kembali</button><button className="button-primary" onClick={onEdit}><Pencil size={14}/> Edit rekapan</button></div><div className="data-card"><div className="recap-meta read-only">{[['HARI / TANGGAL', recap.date],['PERSON / PETUGAS', recap.person],['SHIFT', recap.shift],['CABANG', recap.branch]].map(([a,b]) => <div><small>{a}</small><b>{b}</b></div>)}</div><RecapTable title="Rekap Penjualan Chickenroll" columns={['SIZE','STOK AWAL','STOK AKHIR','TERJUAL','TOTAL']} rows={recap.chicken.map((r) => [r.size,r.start,r.end,Math.max(0,Number(r.start||0)-Number(r.end||0)),rupiah(r.total)])}/><div className="recap-summary"><span>Total penjualan <b>{rupiah(chickenTotal)}</b></span><span>QRIS <b>{rupiah(recap.qris)}</b></span><span>Belanja <b>{rupiah(recap.shopping)}</b></span><span>Tunai bersih <b>{rupiah(netCash)}</b></span><span>Selisih <b>{rupiah(difference)}</b></span></div><RecapTable title="Stok Barang Freezer" columns={['SIZE','STOK AWAL','PENAMBAHAN','TERJUAL','STOK AKHIR']} rows={recap.freezer.map((r) => [r.size,r.start,r.added,r.sold,freezerEnd(r)])}/></div></div> }
function RecapTable({ title, columns, rows }) { return <section className="detail-table-section"><h3>{title}</h3><div className="table-scroll"><table><thead><tr>{columns.map((x) => <th>{x}</th>)}</tr></thead><tbody>{rows.map((row) => <tr>{row.map((cell) => <td>{cell}</td>)}</tr>)}</tbody></table></div></section> }

export default App

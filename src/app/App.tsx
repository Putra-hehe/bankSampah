import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Coins,
  Download,
  Edit2,
  Gift,
  History,
  LayoutDashboard,
  Leaf,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';

type MenuId = 'dashboard' | 'input' | 'history' | 'users' | 'redeem' | 'settings';

type WasteType = 'Plastik' | 'Kardus' | 'Kaleng' | 'Kaca' | 'Kertas' | 'Botol';
type BenefitCategory = 'Primer' | 'Sekunder';

interface User {
  id: string;
  nama: string;
  noHp: string;
  alamat: string;
}

interface Transaction {
  id: string;
  userId: string;
  tanggal: string;
  jenis: WasteType;
  berat: number;
  poin: number;
}

interface Benefit {
  id: string;
  name: string;
  category: BenefitCategory;
  cost: number;
  stock: number;
  description: string;
}

interface Redemption {
  id: string;
  userId: string;
  benefitId: string;
  benefitName: string;
  category: BenefitCategory;
  cost: number;
  tanggal: string;
  status: 'Diambil';
}

interface AppState {
  users: User[];
  transactions: Transaction[];
  redemptions: Redemption[];
  benefits: Benefit[];
  pointRules: Record<WasteType, number>;
}

const STORAGE_KEY = 'ecopoint-app-state-v2';

const defaultPointRules: Record<WasteType, number> = {
  Plastik: 10,
  Kardus: 7,
  Kaleng: 12,
  Kaca: 15,
  Kertas: 5,
  Botol: 10,
};

const defaultBenefits: Benefit[] = [
  { id: 'beras-1kg', name: 'Beras 1 kg', category: 'Primer', cost: 160, stock: 8, description: 'Bantuan kebutuhan pokok untuk rumah tangga.' },
  { id: 'minyak-1l', name: 'Minyak goreng 1 liter', category: 'Primer', cost: 140, stock: 6, description: 'Kebutuhan dapur harian.' },
  { id: 'telur-1pak', name: 'Telur 1/2 kg', category: 'Primer', cost: 130, stock: 7, description: 'Protein dasar untuk keluarga.' },
  { id: 'sabun-paket', name: 'Paket sabun mandi dan cuci', category: 'Primer', cost: 100, stock: 10, description: 'Kebutuhan kebersihan harian.' },
  { id: 'alat-tulis', name: 'Paket alat tulis', category: 'Sekunder', cost: 70, stock: 12, description: 'Buku tulis, pulpen, dan pensil.' },
  { id: 'voucher-kantin', name: 'Voucher kantin Rp10.000', category: 'Sekunder', cost: 80, stock: 15, description: 'Voucher konsumsi di kantin.' },
  { id: 'bibit', name: 'Bibit tanaman', category: 'Sekunder', cost: 50, stock: 20, description: 'Bibit untuk penghijauan rumah atau sekolah.' },
  { id: 'tumbler', name: 'Tumbler reusable', category: 'Sekunder', cost: 220, stock: 5, description: 'Botol minum pakai ulang untuk mengurangi plastik.' },
];

const initialState: AppState = {
  pointRules: defaultPointRules,
  benefits: defaultBenefits,
  users: [
    { id: 'u-1', nama: 'Rani', noHp: '08123456789', alamat: 'Kelas A' },
    { id: 'u-2', nama: 'Bima', noHp: '08234567890', alamat: 'Kelas B' },
    { id: 'u-3', nama: 'Sinta', noHp: '08345678901', alamat: 'Kelas C' },
    { id: 'u-4', nama: 'Andi', noHp: '08456789012', alamat: 'Kelas A' },
  ],
  transactions: [
    { id: 't-1', tanggal: '2026-05-20', userId: 'u-1', jenis: 'Plastik', berat: 2, poin: 20 },
    { id: 't-2', tanggal: '2026-05-20', userId: 'u-2', jenis: 'Kardus', berat: 3, poin: 21 },
    { id: 't-3', tanggal: '2026-05-19', userId: 'u-3', jenis: 'Kaleng', berat: 4, poin: 48 },
    { id: 't-4', tanggal: '2026-05-19', userId: 'u-4', jenis: 'Kaca', berat: 2.5, poin: 38 },
    { id: 't-5', tanggal: '2026-05-18', userId: 'u-1', jenis: 'Kertas', berat: 5, poin: 25 },
  ],
  redemptions: [],
};

const menuItems: { id: MenuId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'input', label: 'Input Setoran', icon: Plus },
  { id: 'history', label: 'Riwayat Setoran', icon: History },
  { id: 'users', label: 'Data Pengguna', icon: Users },
  { id: 'redeem', label: 'Tukar Poin', icon: Gift },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

function today() {
  return new Date().toISOString().split('T')[0];
}

function moneyNumber(value: number) {
  return value.toLocaleString('id-ID');
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed = JSON.parse(saved) as AppState;
    return {
      pointRules: { ...defaultPointRules, ...parsed.pointRules },
      users: Array.isArray(parsed.users) ? parsed.users : initialState.users,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : initialState.transactions,
      redemptions: Array.isArray(parsed.redemptions)
        ? parsed.redemptions.map((item: any) => ({
            id: item.id || makeId('r'),
            userId: item.userId,
            benefitId: item.benefitId || item.rewardId || 'legacy',
            benefitName: item.benefitName || item.rewardName || 'Benefit lama',
            category: item.category || 'Sekunder',
            cost: item.cost || 0,
            tanggal: item.tanggal || today(),
            status: item.status || 'Diambil',
          }))
        : [],
      benefits: Array.isArray(parsed.benefits) ? parsed.benefits : defaultBenefits,
    };
  } catch {
    return initialState;
  }
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-border bg-card shadow-sm ${className}`}>{children}</div>;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="mb-2 block text-sm text-muted-foreground">{children}</label>;
}

function inputClass() {
  return 'w-full rounded-lg border border-border bg-input-background px-4 py-2.5 outline-none focus:ring-2 focus:ring-ring';
}

function PrimaryButton({ children, className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function SecondaryButton({ children, className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-card-foreground transition hover:bg-muted ${className}`}
    >
      {children}
    </button>
  );
}

function App() {
  const [activeItem, setActiveItem] = useState<MenuId>('dashboard');
  const [state, setState] = useState<AppState>(loadState);
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const userMap = useMemo(() => new Map(state.users.map((user) => [user.id, user])), [state.users]);

  const userStats = useMemo(() => {
    const earned = new Map<string, number>();
    const redeemed = new Map<string, number>();
    const weight = new Map<string, number>();

    state.transactions.forEach((item) => {
      earned.set(item.userId, (earned.get(item.userId) || 0) + item.poin);
      weight.set(item.userId, (weight.get(item.userId) || 0) + item.berat);
    });

    state.redemptions.forEach((item) => {
      redeemed.set(item.userId, (redeemed.get(item.userId) || 0) + item.cost);
    });

    return state.users.map((user) => {
      const totalEarned = earned.get(user.id) || 0;
      const totalRedeemed = redeemed.get(user.id) || 0;
      return {
        ...user,
        totalEarned,
        totalRedeemed,
        availablePoints: totalEarned - totalRedeemed,
        totalWeight: weight.get(user.id) || 0,
      };
    });
  }, [state.users, state.transactions, state.redemptions]);

  const totalSampah = useMemo(() => state.transactions.reduce((sum, item) => sum + item.berat, 0), [state.transactions]);
  const totalPoin = useMemo(() => state.transactions.reduce((sum, item) => sum + item.poin, 0), [state.transactions]);
  const totalRedeemed = useMemo(() => state.redemptions.reduce((sum, item) => sum + item.cost, 0), [state.redemptions]);

  const sampahTerbanyak = useMemo(() => {
    const byType = state.transactions.reduce<Record<string, number>>((acc, item) => {
      acc[item.jenis] = (acc[item.jenis] || 0) + item.berat;
      return acc;
    }, {});

    return Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
  }, [state.transactions]);

  const leaderboard = useMemo(
    () => [...userStats].sort((a, b) => b.totalEarned - a.totalEarned).map((user, index) => ({ ...user, rank: index + 1 })),
    [userStats]
  );

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2200);
  }

  function saveTransaction(data: Omit<Transaction, 'id' | 'poin'>) {
    const poin = Math.round(data.berat * state.pointRules[data.jenis]);

    setState((current) => {
      if (editingTransactionId) {
        return {
          ...current,
          transactions: current.transactions.map((item) =>
            item.id === editingTransactionId ? { ...data, id: item.id, poin } : item
          ),
        };
      }

      return {
        ...current,
        transactions: [{ ...data, id: makeId('t'), poin }, ...current.transactions],
      };
    });

    flash(editingTransactionId ? 'Setoran berhasil diperbarui.' : 'Setoran berhasil disimpan.');
    setEditingTransactionId(null);
    setActiveItem('history');
  }

  function deleteTransaction(id: string) {
    setState((current) => ({ ...current, transactions: current.transactions.filter((item) => item.id !== id) }));
    flash('Setoran dihapus.');
  }

  function startEditTransaction(id: string) {
    setEditingTransactionId(id);
    setActiveItem('input');
  }

  function saveUser(data: Omit<User, 'id'>) {
    setState((current) => ({ ...current, users: [{ ...data, id: makeId('u') }, ...current.users] }));
    flash('Pengguna baru ditambahkan.');
  }

  function deleteUser(id: string) {
    setState((current) => ({
      ...current,
      users: current.users.filter((user) => user.id !== id),
      transactions: current.transactions.filter((item) => item.userId !== id),
      redemptions: current.redemptions.filter((item) => item.userId !== id),
    }));
    flash('Pengguna dan semua datanya dihapus.');
  }

  function redeemBenefit(userId: string, benefitId: string) {
    const benefit = state.benefits.find((item) => item.id === benefitId);
    const user = userStats.find((item) => item.id === userId);

    if (!benefit || !user) {
      flash('Benefit atau pengguna tidak ditemukan.');
      return;
    }

    if (benefit.stock <= 0) {
      flash('Stok benefit sedang kosong.');
      return;
    }

    if (user.availablePoints < benefit.cost) {
      flash('Poin belum cukup untuk benefit ini.');
      return;
    }

    setState((current) => ({
      ...current,
      benefits: current.benefits.map((item) =>
        item.id === benefit.id ? { ...item, stock: Math.max(0, item.stock - 1) } : item
      ),
      redemptions: [
        {
          id: makeId('r'),
          userId,
          benefitId: benefit.id,
          benefitName: benefit.name,
          category: benefit.category,
          cost: benefit.cost,
          tanggal: today(),
          status: 'Diambil',
        },
        ...current.redemptions,
      ],
    }));
    flash('Benefit berhasil ditukar dan stok diperbarui.');
  }

  function updateRule(type: WasteType, value: number) {
    setState((current) => ({
      ...current,
      pointRules: { ...current.pointRules, [type]: value },
    }));
  }

  function resetDemo() {
    setState(initialState);
    setEditingTransactionId(null);
    flash('Data demo dikembalikan.');
  }

  function clearAll() {
    setState({ ...initialState, users: [], transactions: [], redemptions: [], benefits: defaultBenefits });
    setEditingTransactionId(null);
    flash('Semua data dikosongkan.');
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecopoint-backup-${today()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    flash('File backup JSON diunduh.');
  }

  const editingTransaction = editingTransactionId
    ? state.transactions.find((item) => item.id === editingTransactionId) || null
    : null;

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="border-b border-sidebar-border bg-sidebar md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="border-b border-sidebar-border p-5">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Leaf className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <p className="text-xl font-semibold text-sidebar-foreground">EcoPoint</p>
              <p className="text-xs text-muted-foreground">Bank sampah digital</p>
            </div>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-3 md:block md:space-y-1 md:overflow-visible md:p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveItem(item.id)}
                className={`flex min-w-max items-center gap-3 rounded-lg px-4 py-3 text-left transition md:w-full ${
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="mx-auto max-w-7xl p-5 md:p-8">
          {notice && (
            <div className="fixed right-5 top-5 z-50 flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 text-white shadow-lg">
              <CheckCircle2 className="h-5 w-5" /> {notice}
            </div>
          )}

          {activeItem === 'dashboard' && (
            <DashboardPage
              totalSampah={totalSampah}
              totalPoin={totalPoin}
              totalRedeemed={totalRedeemed}
              totalUsers={state.users.length}
              sampahTerbanyak={sampahTerbanyak}
              transactions={state.transactions}
              userMap={userMap}
              leaderboard={leaderboard}
              onGoInput={() => setActiveItem('input')}
            />
          )}

          {activeItem === 'input' && (
            <InputPage
              users={state.users}
              pointRules={state.pointRules}
              editingTransaction={editingTransaction}
              onCancelEdit={() => setEditingTransactionId(null)}
              onSubmit={saveTransaction}
            />
          )}

          {activeItem === 'history' && (
            <HistoryPage
              transactions={state.transactions}
              users={state.users}
              userMap={userMap}
              onEdit={startEditTransaction}
              onDelete={deleteTransaction}
            />
          )}

          {activeItem === 'users' && (
            <UsersPage users={userStats} onSubmit={saveUser} onDelete={deleteUser} />
          )}

          {activeItem === 'redeem' && (
            <RedeemPage
              users={userStats}
              redemptions={state.redemptions}
              benefits={state.benefits}
              userMap={userMap}
              onRedeem={redeemBenefit}
            />
          )}

          {activeItem === 'settings' && (
            <SettingsPage
              pointRules={state.pointRules}
              onUpdateRule={updateRule}
              onExport={exportJson}
              onReset={resetDemo}
              onClear={clearAll}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h1 className="mb-2 text-3xl font-semibold text-foreground">{title}</h1>
      <p className="text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon }: { title: string; value: string; icon: typeof Package }) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-muted-foreground">{title}</p>
          <h3 className="text-3xl font-semibold text-card-foreground">{value}</h3>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}

function DashboardPage({
  totalSampah,
  totalPoin,
  totalRedeemed,
  totalUsers,
  sampahTerbanyak,
  transactions,
  userMap,
  leaderboard,
  onGoInput,
}: {
  totalSampah: number;
  totalPoin: number;
  totalRedeemed: number;
  totalUsers: number;
  sampahTerbanyak: string;
  transactions: Transaction[];
  userMap: Map<string, User>;
  leaderboard: (User & { rank: number; totalEarned: number; availablePoints: number })[];
  onGoInput: () => void;
}) {
  return (
    <>
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <PageHeader title="Dashboard EcoPoint" subtitle="Pantau setoran sampah dan poin pengguna secara real-time." />
        <PrimaryButton onClick={onGoInput} className="md:mb-8">
          <Plus className="h-5 w-5" /> Input Setoran
        </PrimaryButton>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title="Total Sampah" value={`${totalSampah.toFixed(1)} kg`} icon={Package} />
        <SummaryCard title="Total Pengguna" value={String(totalUsers)} icon={Users} />
        <SummaryCard title="Total Poin" value={moneyNumber(totalPoin)} icon={Coins} />
        <SummaryCard title="Sampah Terbanyak" value={sampahTerbanyak} icon={TrendingUp} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Setoran Terbaru</h2>
          </div>
          <div className="space-y-3">
            {transactions.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg bg-muted/70 p-4">
                <div>
                  <p className="font-medium">{userMap.get(item.userId)?.nama || 'Pengguna dihapus'}</p>
                  <p className="text-sm text-muted-foreground">{item.tanggal} · {item.jenis} · {item.berat} kg</p>
                </div>
                <span className="rounded-md bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">{item.poin} poin</span>
              </div>
            ))}
            {transactions.length === 0 && <p className="text-muted-foreground">Belum ada setoran.</p>}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Peringkat Pengguna</h2>
          </div>
          <div className="space-y-3">
            {leaderboard.slice(0, 5).map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-lg bg-secondary p-4">
                <div>
                  <p className="font-semibold">#{user.rank} {user.nama}</p>
                  <p className="text-sm text-muted-foreground">Sisa {user.availablePoints} poin</p>
                </div>
                <span className="font-semibold text-primary">{user.totalEarned}</span>
              </div>
            ))}
            <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
              Poin ditukar: <span className="font-semibold text-foreground">{moneyNumber(totalRedeemed)}</span>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function InputPage({
  users,
  pointRules,
  editingTransaction,
  onCancelEdit,
  onSubmit,
}: {
  users: User[];
  pointRules: Record<WasteType, number>;
  editingTransaction: Transaction | null;
  onCancelEdit: () => void;
  onSubmit: (data: Omit<Transaction, 'id' | 'poin'>) => void;
}) {
  const [userId, setUserId] = useState(editingTransaction?.userId || users[0]?.id || '');
  const [jenis, setJenis] = useState<WasteType>(editingTransaction?.jenis || 'Plastik');
  const [berat, setBerat] = useState(editingTransaction?.berat.toString() || '');
  const [tanggal, setTanggal] = useState(editingTransaction?.tanggal || today());

  useEffect(() => {
    setUserId(editingTransaction?.userId || users[0]?.id || '');
    setJenis(editingTransaction?.jenis || 'Plastik');
    setBerat(editingTransaction?.berat.toString() || '');
    setTanggal(editingTransaction?.tanggal || today());
  }, [editingTransaction, users]);

  const estimatedPoin = Math.round((Number(berat) || 0) * pointRules[jenis]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const weight = Number(berat);
    if (!userId || !jenis || !tanggal || !weight || weight <= 0) return;
    onSubmit({ userId, jenis, tanggal, berat: weight });
    setBerat('');
    setTanggal(today());
  }

  return (
    <>
      <PageHeader
        title={editingTransaction ? 'Edit Setoran' : 'Input Setoran'}
        subtitle="Catat sampah yang masuk, lalu sistem menghitung poin otomatis."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <FieldLabel>Nama Pengguna</FieldLabel>
              <select value={userId} onChange={(e) => setUserId(e.target.value)} className={inputClass()} required>
                {users.map((user) => <option key={user.id} value={user.id}>{user.nama}</option>)}
              </select>
              {users.length === 0 && <p className="mt-2 text-sm text-destructive">Tambahkan pengguna dulu di menu Data Pengguna.</p>}
            </div>

            <div>
              <FieldLabel>Jenis Sampah</FieldLabel>
              <select value={jenis} onChange={(e) => setJenis(e.target.value as WasteType)} className={inputClass()} required>
                {(Object.keys(pointRules) as WasteType[]).map((type) => (
                  <option key={type} value={type}>{type} · {pointRules[type]} poin/kg</option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel>Berat Sampah / kg</FieldLabel>
                <input type="number" min="0.1" step="0.1" value={berat} onChange={(e) => setBerat(e.target.value)} className={inputClass()} placeholder="2.5" required />
              </div>
              <div>
                <FieldLabel>Tanggal Setoran</FieldLabel>
                <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={inputClass()} required />
              </div>
            </div>

            <div className="rounded-lg bg-secondary p-5">
              <p className="text-sm text-secondary-foreground">Estimasi Poin</p>
              <p className="mt-1 text-3xl font-semibold text-primary">{estimatedPoin} poin</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <PrimaryButton type="submit" disabled={users.length === 0} className="flex-1">
                <Save className="h-5 w-5" /> {editingTransaction ? 'Update Setoran' : 'Simpan Setoran'}
              </PrimaryButton>
              {editingTransaction && (
                <SecondaryButton type="button" onClick={onCancelEdit}>
                  <X className="h-5 w-5" /> Batal
                </SecondaryButton>
              )}
            </div>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">Aturan Poin Aktif</h2>
          <div className="space-y-3">
            {(Object.keys(pointRules) as WasteType[]).map((type) => (
              <div key={type} className="flex items-center justify-between rounded-lg bg-muted p-4">
                <span>{type}</span>
                <span className="font-semibold text-primary">{pointRules[type]} poin/kg</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

function HistoryPage({
  transactions,
  users,
  userMap,
  onEdit,
  onDelete,
}: {
  transactions: Transaction[];
  users: User[];
  userMap: Map<string, User>;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [filterUser, setFilterUser] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const filtered = transactions.filter((item) => {
    const userName = userMap.get(item.userId)?.nama || '';
    const matchSearch = userName.toLowerCase().includes(search.toLowerCase()) || item.jenis.toLowerCase().includes(search.toLowerCase());
    const matchUser = filterUser === 'all' || item.userId === filterUser;
    const matchType = filterType === 'all' || item.jenis === filterType;
    return matchSearch && matchUser && matchType;
  });

  return (
    <>
      <PageHeader title="Riwayat Setoran" subtitle="Cari, filter, edit, atau hapus data setoran yang sudah masuk." />

      <Card className="overflow-hidden">
        <div className="grid gap-3 border-b border-border p-5 md:grid-cols-[1fr_220px_220px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} className={`${inputClass()} pl-10`} placeholder="Cari nama atau jenis sampah" />
          </div>
          <select value={filterUser} onChange={(e) => setFilterUser(e.target.value)} className={inputClass()}>
            <option value="all">Semua pengguna</option>
            {users.map((user) => <option key={user.id} value={user.id}>{user.nama}</option>)}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className={inputClass()}>
            <option value="all">Semua jenis</option>
            {Object.keys(defaultPointRules).map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-sm text-muted-foreground">Tanggal</th>
                <th className="px-6 py-3 text-left text-sm text-muted-foreground">Nama</th>
                <th className="px-6 py-3 text-left text-sm text-muted-foreground">Jenis</th>
                <th className="px-6 py-3 text-left text-sm text-muted-foreground">Berat</th>
                <th className="px-6 py-3 text-left text-sm text-muted-foreground">Poin</th>
                <th className="px-6 py-3 text-left text-sm text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30">
                  <td className="px-6 py-4 text-sm">{item.tanggal}</td>
                  <td className="px-6 py-4 text-sm font-medium">{userMap.get(item.userId)?.nama || 'Pengguna dihapus'}</td>
                  <td className="px-6 py-4 text-sm">{item.jenis}</td>
                  <td className="px-6 py-4 text-sm">{item.berat} kg</td>
                  <td className="px-6 py-4"><span className="rounded-md bg-accent px-2.5 py-1 text-sm font-medium text-accent-foreground">{item.poin} poin</span></td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => onEdit(item.id)} className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground" aria-label="Edit setoran"><Edit2 className="h-4 w-4" /></button>
                      <button onClick={() => onDelete(item.id)} className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-destructive" aria-label="Hapus setoran"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="p-10 text-center text-muted-foreground">Data tidak ditemukan.</div>}
        </div>
      </Card>
    </>
  );
}

function UsersPage({
  users,
  onSubmit,
  onDelete,
}: {
  users: (User & { totalEarned: number; availablePoints: number; totalWeight: number })[];
  onSubmit: (data: Omit<User, 'id'>) => void;
  onDelete: (id: string) => void;
}) {
  const [nama, setNama] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nama.trim()) return;
    onSubmit({ nama: nama.trim(), noHp, alamat });
    setNama('');
    setNoHp('');
    setAlamat('');
  }

  return (
    <>
      <PageHeader title="Data Pengguna" subtitle="Tambahkan anggota bank sampah dan lihat total kontribusinya." />
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr]">
        <Card className="p-6">
          <h2 className="mb-5 text-lg font-semibold">Tambah Pengguna</h2>
          <form onSubmit={submit} className="space-y-4">
            <div><FieldLabel>Nama</FieldLabel><input value={nama} onChange={(e) => setNama(e.target.value)} className={inputClass()} required /></div>
            <div><FieldLabel>No HP</FieldLabel><input value={noHp} onChange={(e) => setNoHp(e.target.value)} className={inputClass()} placeholder="08..." /></div>
            <div><FieldLabel>Alamat / Kelas</FieldLabel><input value={alamat} onChange={(e) => setAlamat(e.target.value)} className={inputClass()} placeholder="RT 01 / Kelas A" /></div>
            <PrimaryButton type="submit" className="w-full"><Plus className="h-5 w-5" /> Tambah Pengguna</PrimaryButton>
          </form>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-border p-6"><h2 className="text-lg font-semibold">Daftar Pengguna</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted"><tr><th className="px-6 py-3 text-left text-sm text-muted-foreground">Nama</th><th className="px-6 py-3 text-left text-sm text-muted-foreground">Kontak</th><th className="px-6 py-3 text-left text-sm text-muted-foreground">Sampah</th><th className="px-6 py-3 text-left text-sm text-muted-foreground">Poin</th><th className="px-6 py-3 text-left text-sm text-muted-foreground">Aksi</th></tr></thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4"><p className="font-medium">{user.nama}</p><p className="text-sm text-muted-foreground">{user.alamat || '-'}</p></td>
                    <td className="px-6 py-4 text-sm">{user.noHp || '-'}</td>
                    <td className="px-6 py-4 text-sm">{user.totalWeight.toFixed(1)} kg</td>
                    <td className="px-6 py-4 text-sm"><span className="font-semibold text-primary">{user.availablePoints}</span> / {user.totalEarned}</td>
                    <td className="px-6 py-4"><button onClick={() => onDelete(user.id)} className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-destructive"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <div className="p-10 text-center text-muted-foreground">Belum ada pengguna.</div>}
          </div>
        </Card>
      </div>
    </>
  );
}

function RedeemPage({
  users,
  redemptions,
  benefits,
  userMap,
  onRedeem,
}: {
  users: (User & { availablePoints: number })[];
  redemptions: Redemption[];
  benefits: Benefit[];
  userMap: Map<string, User>;
  onRedeem: (userId: string, benefitId: string) => void;
}) {
  const [userId, setUserId] = useState(users[0]?.id || '');
  const [category, setCategory] = useState<'Semua' | BenefitCategory>('Semua');
  const [benefitId, setBenefitId] = useState(benefits[0]?.id || '');

  const selectedUser = users.find((user) => user.id === userId);
  const filteredBenefits = benefits.filter((benefit) => category === 'Semua' || benefit.category === category);
  const selectedBenefit = filteredBenefits.find((benefit) => benefit.id === benefitId) || filteredBenefits[0] || benefits[0];
  const enough = Boolean(selectedUser && selectedBenefit && selectedUser.availablePoints >= selectedBenefit.cost);
  const inStock = Boolean(selectedBenefit && selectedBenefit.stock > 0);
  const canRedeem = enough && inStock;

  const benefitSummary = useMemo(() => {
    return benefits.reduce(
      (acc, benefit) => {
        acc[benefit.category].count += 1;
        acc[benefit.category].stock += benefit.stock;
        return acc;
      },
      {
        Primer: { count: 0, stock: 0 },
        Sekunder: { count: 0, stock: 0 },
      } as Record<BenefitCategory, { count: number; stock: number }>
    );
  }, [benefits]);

  useEffect(() => {
    if (!userId && users[0]) setUserId(users[0].id);
  }, [users, userId]);

  useEffect(() => {
    if (selectedBenefit && selectedBenefit.id !== benefitId) setBenefitId(selectedBenefit.id);
  }, [selectedBenefit, benefitId]);

  function submitRedeem() {
    if (!selectedBenefit) return;
    onRedeem(userId, selectedBenefit.id);
  }

  return (
    <>
      <PageHeader
        title="Tukar Poin"
        subtitle="Tukar poin pengguna dengan benefit nyata: kebutuhan primer dan sekunder."
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Kebutuhan Primer</p>
          <p className="mt-1 text-2xl font-semibold text-card-foreground">{benefitSummary.Primer.count} benefit</p>
          <p className="mt-1 text-sm text-muted-foreground">Sisa stok {benefitSummary.Primer.stock} item</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Kebutuhan Sekunder</p>
          <p className="mt-1 text-2xl font-semibold text-card-foreground">{benefitSummary.Sekunder.count} benefit</p>
          <p className="mt-1 text-sm text-muted-foreground">Sisa stok {benefitSummary.Sekunder.stock} item</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="space-y-6">
          <Card className="p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h2 className="text-lg font-semibold">Katalog Benefit</h2>
                <p className="text-sm text-muted-foreground">Pilih benefit yang akan diklaim oleh pengguna.</p>
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value as 'Semua' | BenefitCategory)} className={`${inputClass()} md:w-48`}>
                <option value="Semua">Semua kategori</option>
                <option value="Primer">Primer</option>
                <option value="Sekunder">Sekunder</option>
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredBenefits.map((benefit) => {
                const active = selectedBenefit?.id === benefit.id;
                return (
                  <button
                    key={benefit.id}
                    onClick={() => setBenefitId(benefit.id)}
                    className={`rounded-xl border p-5 text-left transition hover:border-primary hover:bg-secondary/70 ${
                      active ? 'border-primary bg-secondary' : 'border-border bg-card'
                    }`}
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${benefit.category === 'Primer' ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'}`}>
                          {benefit.category}
                        </span>
                        <h3 className="mt-3 font-semibold text-card-foreground">{benefit.name}</h3>
                      </div>
                      <span className="rounded-lg bg-muted px-3 py-1 text-sm font-semibold text-primary">{benefit.cost} poin</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                    <p className={`mt-4 text-sm font-medium ${benefit.stock > 0 ? 'text-foreground' : 'text-destructive'}`}>
                      Stok: {benefit.stock} item
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-border p-6">
              <h2 className="text-lg font-semibold">Riwayat Penukaran Benefit</h2>
              <p className="text-sm text-muted-foreground">Setiap klaim tercatat di sini sebagai bukti penukaran.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm text-muted-foreground">Tanggal</th>
                    <th className="px-6 py-3 text-left text-sm text-muted-foreground">Nama</th>
                    <th className="px-6 py-3 text-left text-sm text-muted-foreground">Benefit</th>
                    <th className="px-6 py-3 text-left text-sm text-muted-foreground">Kategori</th>
                    <th className="px-6 py-3 text-left text-sm text-muted-foreground">Poin</th>
                    <th className="px-6 py-3 text-left text-sm text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {redemptions.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 text-sm">{item.tanggal}</td>
                      <td className="px-6 py-4 text-sm font-medium">{userMap.get(item.userId)?.nama || 'Pengguna dihapus'}</td>
                      <td className="px-6 py-4 text-sm">{item.benefitName}</td>
                      <td className="px-6 py-4 text-sm">{item.category}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-primary">{item.cost}</td>
                      <td className="px-6 py-4 text-sm"><span className="rounded-md bg-secondary px-2.5 py-1">{item.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {redemptions.length === 0 && <div className="p-10 text-center text-muted-foreground">Belum ada penukaran.</div>}
            </div>
          </Card>
        </section>

        <aside className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-5 text-lg font-semibold">Form Klaim Benefit</h2>
            <div className="space-y-4">
              <div>
                <FieldLabel>Pengguna</FieldLabel>
                <select value={userId} onChange={(e) => setUserId(e.target.value)} className={inputClass()}>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>{user.nama} · {user.availablePoints} poin tersedia</option>
                  ))}
                </select>
                {users.length === 0 && <p className="mt-2 text-sm text-destructive">Tambahkan pengguna dulu sebelum tukar poin.</p>}
              </div>

              <div className="rounded-xl bg-muted p-5">
                <p className="text-sm text-muted-foreground">Benefit dipilih</p>
                <h3 className="mt-1 text-xl font-semibold">{selectedBenefit?.name || '-'}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{selectedBenefit?.description || 'Pilih benefit dari katalog.'}</p>
                {selectedBenefit && (
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-card p-3"><p className="text-muted-foreground">Biaya</p><p className="font-semibold text-primary">{selectedBenefit.cost} poin</p></div>
                    <div className="rounded-lg bg-card p-3"><p className="text-muted-foreground">Stok</p><p className="font-semibold">{selectedBenefit.stock}</p></div>
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-secondary p-5">
                <p className="text-sm text-secondary-foreground">Status Klaim</p>
                <p className={`mt-1 font-semibold ${canRedeem ? 'text-primary' : 'text-destructive'}`}>
                  {!selectedUser
                    ? 'Pilih pengguna dulu.'
                    : !selectedBenefit
                      ? 'Pilih benefit dulu.'
                      : !inStock
                        ? 'Stok benefit kosong.'
                        : enough
                          ? 'Poin cukup, benefit bisa diklaim.'
                          : `Kurang ${selectedBenefit.cost - selectedUser.availablePoints} poin untuk klaim benefit ini.`}
                </p>
              </div>

              <PrimaryButton disabled={!canRedeem} onClick={submitRedeem} className="w-full">
                <Gift className="h-5 w-5" /> Klaim Benefit
              </PrimaryButton>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Cara Kerja</h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>1. Pengguna mengumpulkan poin dari setoran sampah.</p>
              <p>2. Petugas memilih benefit primer atau sekunder.</p>
              <p>3. Sistem mengecek poin dan stok.</p>
              <p>4. Setelah klaim, poin pengguna berkurang dan stok benefit ikut berkurang.</p>
            </div>
          </Card>
        </aside>
      </div>
    </>
  );
}

function SettingsPage({
  pointRules,
  onUpdateRule,
  onExport,
  onReset,
  onClear,
}: {
  pointRules: Record<WasteType, number>;
  onUpdateRule: (type: WasteType, value: number) => void;
  onExport: () => void;
  onReset: () => void;
  onClear: () => void;
}) {
  return (
    <>
      <PageHeader title="Pengaturan" subtitle="Atur nilai poin, backup data, atau kembalikan data demo." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-5 text-lg font-semibold">Aturan Poin per Kg</h2>
          <div className="space-y-4">
            {(Object.keys(pointRules) as WasteType[]).map((type) => (
              <div key={type} className="grid grid-cols-[1fr_140px] items-center gap-4">
                <label>{type}</label>
                <input type="number" min="1" value={pointRules[type]} onChange={(e) => onUpdateRule(type, Number(e.target.value) || 1)} className={inputClass()} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="mb-5 text-lg font-semibold">Manajemen Data</h2>
          <div className="space-y-3">
            <SecondaryButton onClick={onExport} className="w-full justify-start"><Download className="h-5 w-5" /> Download backup JSON</SecondaryButton>
            <SecondaryButton onClick={onReset} className="w-full justify-start"><RotateCcw className="h-5 w-5" /> Kembalikan data demo</SecondaryButton>
            <button onClick={onClear} className="inline-flex w-full items-center justify-start gap-2 rounded-lg border border-destructive/30 bg-card px-4 py-2.5 text-destructive transition hover:bg-destructive/10"><Trash2 className="h-5 w-5" /> Kosongkan semua data</button>
          </div>
          <div className="mt-6 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
            Semua data masih disimpan di browser menggunakan localStorage. Ini sengaja untuk MVP. Nanti bisa dipindahkan ke Firebase, Supabase, atau backend Express.
          </div>
        </Card>
      </div>
    </>
  );
}

export default App;

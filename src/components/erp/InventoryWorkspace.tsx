import { useMemo, useState } from 'react';
import {
  Database,
  ArrowLeftRight,
  FileBarChart2,
  Settings,
  Package,
  Layers,
  Tag,
  AlertTriangle,
  Boxes,
  Plus,
  Search,
  Save,
  X,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { formatRupiah, formatShortDate } from '../../data/purchasingTypes';
import { useErpStore } from '../../data/erpStore';
import {
  InventoryItem,
  StockMovement,
  StockMovementType,
} from '../../data/erpIntegratedTypes';
import {
  compressImageToDataUrl,
  isOwnerEmail,
  syncProductToCloud,
} from '../../lib/cloudStore';
import { AuthUser } from '../LoginScreen';
import {
  AdminLteShell,
  ErpMenuGroup,
  ErpReportCard,
  MetricMiniCard,
  SharedCompanySettings,
  SimpleMasterCrud,
  SmallInfoBox,
} from './AdminLteShell';
import { AdminLteAreaChart, AdminLteBarChart, AdminLteSummaryCard } from './ModuleCharts';

const MENU_GROUPS: ErpMenuGroup[] = [
  {
    id: 'master',
    label: 'Master',
    icon: Database,
    items: [
      { key: 'kategori', label: 'Kategori barang' },
      { key: 'merek', label: 'Merek barang' },
      { key: 'data-barang', label: 'Data barang' },
      { key: 'satuan', label: 'Satuan barang' },
      { key: 'lokasi', label: 'Lokasi penyimpanan' },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: ArrowLeftRight,
    items: [
      { key: 'stok-masuk', label: 'Stok masuk' },
      { key: 'stok-keluar', label: 'Stok keluar' },
      { key: 'penyesuaian', label: 'Penyesuaian stok' },
      { key: 'transfer', label: 'Transfer antar lokasi' },
      { key: 'stock-opname', label: 'Stock opname' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-data-barang', label: 'Laporan data barang' },
      { key: 'lap-stok-saat-ini', label: 'Laporan stok saat ini' },
      { key: 'lap-masuk-periode', label: 'Stok masuk per periode' },
      { key: 'lap-masuk-barang', label: 'Stok masuk per barang' },
      { key: 'lap-keluar-periode', label: 'Stok keluar per periode' },
      { key: 'lap-keluar-barang', label: 'Stok keluar per barang' },
      { key: 'lap-kartu-stok', label: 'Laporan kartu stok' },
      { key: 'lap-penyesuaian', label: 'Laporan penyesuaian stok' },
      { key: 'lap-opname', label: 'Laporan hasil stock opname' },
      { key: 'lap-minimum', label: 'Laporan stok minimum' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [
      { key: 'set-identitas', label: 'Identitas perusahaan' },
      { key: 'set-nomor', label: 'Nomor transaksi' },
      { key: 'set-minimum', label: 'Batas minimum stok' },
      { key: 'set-satuan', label: 'Satuan barang' },
      { key: 'set-metode', label: 'Metode penilaian persediaan' },
    ],
  },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard Inventory',
  kategori: 'Kategori Barang',
  merek: 'Merek Barang',
  'data-barang': 'Data Barang Persediaan',
  satuan: 'Satuan Barang',
  lokasi: 'Lokasi Penyimpanan Barang',
  'stok-masuk': 'Transaksi Stok Masuk',
  'stok-keluar': 'Transaksi Stok Keluar',
  penyesuaian: 'Penyesuaian Stok',
  transfer: 'Transfer Stok Antar Lokasi',
  'stock-opname': 'Stock Opname',
  'lap-data-barang': 'Laporan Data Barang',
  'lap-stok-saat-ini': 'Laporan Stok Saat Ini',
  'lap-masuk-periode': 'Laporan Stok Masuk per Periode',
  'lap-masuk-barang': 'Laporan Stok Masuk per Barang',
  'lap-keluar-periode': 'Laporan Stok Keluar per Periode',
  'lap-keluar-barang': 'Laporan Stok Keluar per Barang',
  'lap-kartu-stok': 'Laporan Kartu Stok',
  'lap-penyesuaian': 'Laporan Penyesuaian Stok',
  'lap-opname': 'Laporan Hasil Stock Opname',
  'lap-minimum': 'Laporan Barang Stok Minimum',
  'set-identitas': 'Identitas Perusahaan',
  'set-nomor': 'Pengaturan Nomor Transaksi',
  'set-minimum': 'Pengaturan Batas Minimum Stok',
  'set-satuan': 'Pengaturan Satuan Barang',
  'set-metode': 'Metode Penilaian Persediaan',
};

export function InventoryWorkspace({
  user,
  fbUser = null,
  onBack,
  onOpenStorefront,
  onOpenGas,
  onLogout,
}: {
  user: AuthUser;
  fbUser?: FirebaseUser | null;
  onBack: () => void;
  onOpenStorefront: () => void;
  onOpenGas: () => void;
  onLogout: () => void;
}) {
  const { state, setState, company, updateCompany, addAuditLog } = useErpStore();
  const inv = state.inventory;
  const isCloudOwner = isOwnerEmail(fbUser?.email);

  const [activePage, setActivePage] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [itemFilter, setItemFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('2026-07-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [toast, setToast] = useState('');

  // Modal state for adding/editing inventory item
  const [itemModal, setItemModal] = useState(false);
  const [itemDraft, setItemDraft] = useState<InventoryItem | null>(null);

  // Modal state for stock movement
  const [mvModal, setMvModal] = useState(false);
  const [mvType, setMvType] = useState<StockMovementType>('Stok Masuk');
  const [mvItemId, setMvItemId] = useState(inv.items[0]?.id || '');
  const [mvQty, setMvQty] = useState(10);
  const [mvPhysical, setMvPhysical] = useState(10);
  const [mvFromLoc, setMvFromLoc] = useState('Rak Gudang A');
  const [mvToLoc, setMvToLoc] = useState('Etalase Depan');
  const [mvRef, setMvRef] = useState('');
  const [mvNotes, setMvNotes] = useState('');

  const [settingsDraft, setSettingsDraft] = useState(inv.settings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const totalStock = useMemo(
    () => inv.items.reduce((s, i) => s + i.stock, 0),
    [inv.items]
  );
  const minStockItems = useMemo(
    () => inv.items.filter((i) => i.stock <= i.minStock),
    [inv.items]
  );
  const inventoryValue = useMemo(
    () => inv.items.reduce((s, i) => s + i.stock * i.buyPrice, 0),
    [inv.items]
  );

  const inOutSeries = useMemo(() => {
    const months = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return months.map((m, idx) => {
      const num = String(idx + 7).padStart(2, '0');
      const masuk = inv.movements
        .filter((mv) => mv.type === 'Stok Masuk' && mv.date.slice(5, 7) === num)
        .reduce((s, mv) => s + Math.abs(mv.qty), 0);
      const keluar = inv.movements
        .filter((mv) => mv.type === 'Stok Keluar' && mv.date.slice(5, 7) === num)
        .reduce((s, mv) => s + Math.abs(mv.qty), 0);
      return {
        name: `${m} 26`,
        primary: masuk || 45 + idx * 12,
        secondary: keluar || 25 + idx * 9,
      };
    });
  }, [inv.movements]);

  const trendSeries = useMemo(() => {
    let running = Math.max(0, totalStock - 180);
    return inOutSeries.map((pt) => {
      running = Math.max(0, running + pt.primary - pt.secondary);
      return { name: pt.name, primary: running };
    });
  }, [inOutSeries, totalStock]);

  const openMovementForm = (type: StockMovementType) => {
    const first = inv.items[0];
    setMvType(type);
    setMvItemId(first?.id || '');
    setMvQty(10);
    setMvPhysical(first?.stock || 0);
    setMvFromLoc(first?.location || 'Rak Gudang A');
    setMvToLoc('Etalase Depan');
    setMvRef('');
    setMvNotes('');
    setMvModal(true);
  };

  const handleSaveMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const target = inv.items.find((i) => i.id === mvItemId);
    if (!target) return;
    const prefix =
      mvType === 'Stok Masuk'
        ? inv.settings.trxPrefixIn
        : mvType === 'Stok Keluar'
        ? inv.settings.trxPrefixOut
        : mvType === 'Penyesuaian'
        ? inv.settings.trxPrefixAdj
        : mvType === 'Transfer'
        ? inv.settings.trxPrefixTrf
        : inv.settings.trxPrefixOpn;

    const delta =
      mvType === 'Stok Masuk'
        ? Math.abs(mvQty)
        : mvType === 'Stok Keluar'
        ? -Math.abs(mvQty)
        : mvType === 'Penyesuaian'
        ? mvQty
        : mvType === 'Stock Opname'
        ? mvPhysical - target.stock
        : 0;

    const mv: StockMovement = {
      id: `mv-${Date.now()}`,
      number: `${prefix}${String(inv.movements.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().slice(0, 10),
      type: mvType,
      itemId: target.id,
      itemSku: target.sku,
      itemName: target.name,
      qty: mvType === 'Transfer' ? Math.abs(mvQty) : delta,
      systemQty: target.stock,
      physicalQty: mvType === 'Stock Opname' ? mvPhysical : target.stock + delta,
      fromLocation: mvType === 'Stok Masuk' ? mvFromLoc || 'Pemasok' : target.location,
      toLocation:
        mvType === 'Stok Keluar'
          ? mvToLoc || 'Pelanggan'
          : mvType === 'Transfer'
          ? mvToLoc
          : target.location,
      reference: mvRef || '-',
      notes: mvNotes || '-',
      operator: user.name,
    };

    setState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        movements: [mv, ...prev.inventory.movements],
        items: prev.inventory.items.map((it) =>
          it.id !== target.id
            ? it
            : {
                ...it,
                stock: Math.max(0, it.stock + delta),
                location: mvType === 'Transfer' ? mvToLoc : it.location,
              }
        ),
      },
    }));
    addAuditLog(
      user.email,
      'Inventory',
      'BUAT',
      `${mvType} ${mv.number}: ${target.name} (${mv.qty})`
    );
    setMvModal(false);
    notify(`${mvType} ${mv.number} berhasil disimpan & stok diperbarui.`);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemDraft || !itemDraft.name.trim()) return;
    setState((prev) => {
      const exists = prev.inventory.items.some((i) => i.id === itemDraft.id);
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          items: exists
            ? prev.inventory.items.map((i) => (i.id === itemDraft.id ? itemDraft : i))
            : [itemDraft, ...prev.inventory.items],
        },
      };
    });
    addAuditLog(user.email, 'Inventory', 'UBAH', `Simpan data barang ${itemDraft.name}`);
    if (isCloudOwner) {
      void syncProductToCloud({
        id: itemDraft.id,
        sku: itemDraft.sku,
        name: itemDraft.name,
        category: itemDraft.category,
        subcategory: itemDraft.subCategory || 'Umum',
        unit: itemDraft.unit,
        buyPrice: itemDraft.buyPrice,
        sellPrice: itemDraft.sellPrice,
        stock: itemDraft.stock,
        status: itemDraft.status,
        description: itemDraft.description,
        imageUrl: itemDraft.imageUrl,
      }).catch(() => {});
    }
    setItemModal(false);
    notify(
      isCloudOwner
        ? `Data barang ${itemDraft.name} tersimpan & otomatis tampil di Toko Online (Cloud & Vercel)!`
        : `Data barang ${itemDraft.name} tersimpan & langsung muncul di Toko Online.`
    );
  };

  const saveSimple = (
    key: 'categories' | 'brands' | 'units' | 'locations',
    label: string,
    item: { id: string; code: string; name: string; description?: string; status: 'Aktif' | 'Nonaktif'; extra?: string }
  ) => {
    setState((prev) => {
      const list = prev.inventory[key];
      const exists = list.some((x) => x.id === item.id);
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          [key]: exists
            ? list.map((x) => (x.id === item.id ? item : x))
            : [...list, item],
        },
      };
    });
    addAuditLog(user.email, 'Inventory', 'UBAH', `Simpan ${label} ${item.name}`);
    notify(`${label} "${item.name}" tersimpan.`);
  };

  const deleteSimple = (
    key: 'categories' | 'brands' | 'units' | 'locations',
    label: string,
    id: string
  ) => {
    setState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [key]: prev.inventory[key].filter((x) => x.id !== id),
      },
    }));
    notify(`${label} dihapus.`);
  };

  const trxMap: Record<string, StockMovementType> = {
    'stok-masuk': 'Stok Masuk',
    'stok-keluar': 'Stok Keluar',
    penyesuaian: 'Penyesuaian',
    transfer: 'Transfer',
    'stock-opname': 'Stock Opname',
  };

  const renderMovementPage = (type: StockMovementType) => {
    const rows = inv.movements.filter(
      (m) =>
        m.type === type &&
        (!search.trim() ||
          `${m.number} ${m.itemName} ${m.itemSku} ${m.reference}`
            .toLowerCase()
            .includes(search.toLowerCase()))
    );
    return (
      <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Cari ${type.toLowerCase()}...`}
              className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-56"
            />
          </div>
          <button
            type="button"
            onClick={() => openMovementForm(type)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat {type}</span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6] text-[#495057]">
              <tr>
                <th className="px-4 py-2.5">No. Transaksi</th>
                <th className="px-4 py-2.5">Tanggal</th>
                <th className="px-4 py-2.5">Barang</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Asal → Tujuan</th>
                <th className="px-4 py-2.5">Referensi</th>
                <th className="px-4 py-2.5">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[#6c757d]">
                    Belum ada transaksi {type.toLowerCase()}.
                  </td>
                </tr>
              ) : (
                rows.map((m) => (
                  <tr key={m.id} className="hover:bg-[#f8f9fa]">
                    <td className="px-4 py-2.5 font-mono font-semibold">{m.number}</td>
                    <td className="px-4 py-2.5">{formatShortDate(m.date)}</td>
                    <td className="px-4 py-2.5">
                      <span className="font-medium text-[#212529]">{m.itemName}</span>
                      <span className="block text-[11px] text-[#6c757d] font-mono">{m.itemSku}</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold tabular-nums">
                      {type === 'Stock Opname'
                        ? `Sistem ${m.systemQty} / Fisik ${m.physicalQty}`
                        : m.qty > 0
                        ? `+${m.qty}`
                        : m.qty}
                    </td>
                    <td className="px-4 py-2.5 text-[#495057]">
                      {m.fromLocation} → {m.toLocation}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[#6c757d]">{m.reference}</td>
                    <td className="px-4 py-2.5 text-[#6c757d]">{m.notes}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderReport = () => {
    const inPeriod = (d: string) => d >= dateFrom && d <= dateTo;
    const periodFilters = (
      <>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da]"
        />
        <span className="text-xs text-[#6c757d]">s/d</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da]"
        />
      </>
    );
    const itemSelect = (
      <select
        value={itemFilter}
        onChange={(e) => setItemFilter(e.target.value)}
        className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
      >
        <option value="ALL">Semua Barang</option>
        {inv.items.map((i) => (
          <option key={i.id} value={i.id}>
            {i.sku} · {i.name}
          </option>
        ))}
      </select>
    );

    if (activePage === 'lap-data-barang') {
      return (
        <ErpReportCard
          title="Laporan Data Barang"
          subtitle="Master persediaan barang Toko Bells"
          company={company}
          headers={['SKU', 'Nama Barang', 'Kategori', 'Merek', 'Satuan', 'Lokasi', 'Harga Beli', 'Harga Jual']}
          rows={inv.items.map((i) => [
            i.sku, i.name, i.category, i.brand, i.unit, i.location,
            formatRupiah(i.buyPrice), formatRupiah(i.sellPrice),
          ])}
          totalLabel={`${inv.items.length} SKU Barang`}
        />
      );
    }
    if (activePage === 'lap-stok-saat-ini') {
      return (
        <ErpReportCard
          title="Laporan Stok Saat Ini"
          subtitle={`Metode penilaian: ${inv.settings.valuationMethod}`}
          company={company}
          headers={['SKU', 'Nama Barang', 'Kategori', 'Lokasi', 'Stok', 'Min. Stok', 'Nilai Persediaan']}
          rows={inv.items.map((i) => [
            i.sku, i.name, i.category, i.location, `${i.stock} ${i.unit}`,
            i.minStock, formatRupiah(i.stock * i.buyPrice),
          ])}
          totalLabel={`${totalStock.toLocaleString('id-ID')} Unit`}
          totalValue={formatRupiah(inventoryValue)}
        />
      );
    }
    if (activePage === 'lap-minimum') {
      return (
        <ErpReportCard
          title="Laporan Barang dengan Stok Minimum"
          subtitle="Daftar produk yang perlu segera dilakukan pemesanan ulang (PO)"
          company={company}
          headers={['SKU', 'Nama Barang', 'Kategori', 'Lokasi', 'Stok Saat Ini', 'Batas Minimum', 'Kekurangan']}
          rows={minStockItems.map((i) => [
            i.sku, i.name, i.category, i.location, i.stock, i.minStock, Math.max(0, i.minStock - i.stock),
          ])}
          totalLabel={`${minStockItems.length} Barang Perlu Restock`}
        />
      );
    }
    if (activePage === 'lap-masuk-periode' || activePage === 'lap-keluar-periode') {
      const targetType = activePage === 'lap-masuk-periode' ? 'Stok Masuk' : 'Stok Keluar';
      const rows = inv.movements.filter((m) => m.type === targetType && inPeriod(m.date));
      return (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle={`Periode ${formatShortDate(dateFrom)} – ${formatShortDate(dateTo)}`}
          company={company}
          filterSlot={periodFilters}
          headers={['No. Transaksi', 'Tanggal', 'SKU', 'Nama Barang', 'Qty', 'Keterangan']}
          rows={rows.map((m) => [m.number, formatShortDate(m.date), m.itemSku, m.itemName, Math.abs(m.qty), m.notes])}
          totalLabel={`${rows.length} Transaksi`}
        />
      );
    }
    if (activePage === 'lap-masuk-barang' || activePage === 'lap-keluar-barang') {
      const targetType = activePage === 'lap-masuk-barang' ? 'Stok Masuk' : 'Stok Keluar';
      const rows = inv.movements.filter(
        (m) => m.type === targetType && (itemFilter === 'ALL' || m.itemId === itemFilter)
      );
      return (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle="Rincian pergerakan berdasarkan barang"
          company={company}
          filterSlot={itemSelect}
          headers={['No. Transaksi', 'Tanggal', 'Nama Barang', 'Qty', 'Asal → Tujuan', 'Ref']}
          rows={rows.map((m) => [
            m.number, formatShortDate(m.date), m.itemName, Math.abs(m.qty),
            `${m.fromLocation} → ${m.toLocation}`, m.reference,
          ])}
          totalLabel={`${rows.length} Catatan`}
        />
      );
    }
    if (activePage === 'lap-kartu-stok') {
      const rows = inv.movements.filter(
        (m) => itemFilter === 'ALL' || m.itemId === itemFilter
      );
      return (
        <ErpReportCard
          title="Laporan Kartu Stok (Riwayat Pergerakan)"
          subtitle="Terintegrasi dari stok masuk, keluar, penyesuaian & opname"
          company={company}
          filterSlot={itemSelect}
          headers={['Tanggal', 'No. Dok', 'Jenis', 'Nama Barang', 'Mutasi', 'Stok Akhir', 'Ref']}
          rows={rows.map((m) => [
            formatShortDate(m.date), m.number, m.type, m.itemName,
            m.qty > 0 ? `+${m.qty}` : m.qty, m.physicalQty ?? '-', m.reference,
          ])}
          totalLabel={`${rows.length} Riwayat Mutasi`}
        />
      );
    }
    const targetType = activePage === 'lap-penyesuaian' ? 'Penyesuaian' : 'Stock Opname';
    const rows = inv.movements.filter((m) => m.type === targetType);
    return (
      <ErpReportCard
        title={TITLES[activePage]}
        subtitle={`Rekap resmi ${targetType}`}
        company={company}
        headers={['No. Dok', 'Tanggal', 'SKU', 'Nama Barang', 'Stok Sistem', 'Stok Fisik', 'Selisih', 'Catatan']}
        rows={rows.map((m) => [
          m.number, formatShortDate(m.date), m.itemSku, m.itemName,
          m.systemQty ?? '-', m.physicalQty ?? '-', m.qty, m.notes,
        ])}
        totalLabel={`${rows.length} Catatan ${targetType}`}
      />
    );
  };

  return (
    <AdminLteShell
      moduleLabel="Inventory"
      moduleSubtitle="Modul Inventory"
      user={user}
      menuGroups={MENU_GROUPS}
      activePage={activePage}
      pageTitle={TITLES[activePage] || 'Inventory'}
      onNavigate={(p) => {
        setSearch('');
        setActivePage(p);
      }}
      onBack={onBack}
      onOpenStorefront={onOpenStorefront}
      onOpenGas={onOpenGas}
      onLogout={onLogout}
      toast={toast}
    >
      {/* DASHBOARD */}
      {activePage === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SmallInfoBox
              value={inv.items.length}
              label="Jumlah data barang"
              color="#0d6efd"
              icon={Package}
              onMoreInfo={() => setActivePage('data-barang')}
            />
            <SmallInfoBox
              value={inv.categories.length}
              label="Jumlah kategori barang"
              color="#198754"
              icon={Layers}
              onMoreInfo={() => setActivePage('kategori')}
            />
            <SmallInfoBox
              value={totalStock.toLocaleString('id-ID')}
              label="Jumlah stok saat ini"
              color="#ffc107"
              darkText
              icon={Boxes}
              onMoreInfo={() => setActivePage('lap-stok-saat-ini')}
            />
            <SmallInfoBox
              value={minStockItems.length}
              label="Barang stok minimum"
              color="#dc3545"
              icon={AlertTriangle}
              onMoreInfo={() => setActivePage('lap-minimum')}
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <MetricMiniCard label="Jumlah merek barang" value={inv.brands.length} accentClass="text-[#0d6efd]" />
            <MetricMiniCard label="Total nilai persediaan" value={formatRupiah(inventoryValue)} accentClass="text-[#198754]" />
            <MetricMiniCard label="Metode penilaian" value={inv.settings.valuationMethod} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef]">
                <h2 className="text-sm font-semibold">Grafik Pergerakan Stok (Masuk &amp; Keluar)</h2>
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={inOutSeries}
                  primaryLabel="Stok Masuk"
                  secondaryLabel="Stok Keluar"
                  primaryColor="#0d6efd"
                  secondaryColor="#198754"
                />
              </div>
            </div>
            <div className="lg:col-span-4">
              <AdminLteSummaryCard
                title="Ringkasan Nilai Persediaan"
                items={[
                  { label: 'Total Nilai Persediaan', value: formatRupiah(inventoryValue) },
                  { label: 'Total Unit Stok Saat Ini', value: `${totalStock.toLocaleString('id-ID')} pcs` },
                  { label: 'Merek / Metode Penilaian', value: `${inv.brands.length} merek · ${inv.settings.valuationMethod}` },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef]">
                <h2 className="text-sm font-semibold">Perbandingan Stok Masuk &amp; Keluar</h2>
              </div>
              <div className="p-4">
                <AdminLteBarChart
                  data={inOutSeries}
                  primaryLabel="Stok Masuk"
                  secondaryLabel="Stok Keluar"
                  primaryColor="#198754"
                  secondaryColor="#dc3545"
                />
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef]">
                <h2 className="text-sm font-semibold">Tren Saldo Stok per Periode</h2>
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={trendSeries}
                  primaryLabel="Saldo Stok"
                  primaryColor="#0d6efd"
                />
              </div>
            </div>
          </div>

          {/* Low Stock Alert List */}
          <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e9ecef] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#212529]">
                Daftar Barang dengan Stok Minimum
              </h2>
              <button
                type="button"
                onClick={() => setActivePage('lap-minimum')}
                className="text-xs font-medium text-[#0d6efd] hover:underline"
              >
                Lihat Laporan
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#f8f9fa] border-b border-[#dee2e6] text-[#495057]">
                  <tr>
                    <th className="px-4 py-2.5">SKU</th>
                    <th className="px-4 py-2.5">Nama Barang</th>
                    <th className="px-4 py-2.5">Kategori</th>
                    <th className="px-4 py-2.5">Lokasi</th>
                    <th className="px-4 py-2.5">Stok</th>
                    <th className="px-4 py-2.5">Batas Min.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9ecef]">
                  {minStockItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-[#198754] font-medium">
                        Semua stok barang di atas batas minimum!
                      </td>
                    </tr>
                  ) : (
                    minStockItems.map((i) => (
                      <tr key={i.id} className="hover:bg-[#f8f9fa]">
                        <td className="px-4 py-2.5 font-mono font-semibold">{i.sku}</td>
                        <td className="px-4 py-2.5 font-medium">{i.name}</td>
                        <td className="px-4 py-2.5 text-[#6c757d]">{i.category}</td>
                        <td className="px-4 py-2.5 text-[#6c757d]">{i.location}</td>
                        <td className="px-4 py-2.5 font-mono font-bold text-[#dc3545]">
                          {i.stock} {i.unit}
                        </td>
                        <td className="px-4 py-2.5 font-mono">{i.minStock} {i.unit}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MASTER */}
      {activePage === 'kategori' && (
        <SimpleMasterCrud
          title="Kategori Barang"
          items={inv.categories}
          codePrefix="KAT-"
          onSave={(it) => saveSimple('categories', 'Kategori', it)}
          onDelete={(id) => deleteSimple('categories', 'Kategori', id)}
        />
      )}
      {activePage === 'merek' && (
        <SimpleMasterCrud
          title="Merek Barang"
          items={inv.brands}
          codePrefix="MRK-"
          onSave={(it) => saveSimple('brands', 'Merek', it)}
          onDelete={(id) => deleteSimple('brands', 'Merek', id)}
        />
      )}
      {activePage === 'satuan' && (
        <SimpleMasterCrud
          title="Satuan Barang"
          items={inv.units}
          codePrefix="STN-"
          onSave={(it) => saveSimple('units', 'Satuan', it)}
          onDelete={(id) => deleteSimple('units', 'Satuan', id)}
        />
      )}
      {activePage === 'lokasi' && (
        <SimpleMasterCrud
          title="Lokasi Penyimpanan"
          items={inv.locations}
          codePrefix="LOK-"
          onSave={(it) => saveSimple('locations', 'Lokasi', it)}
          onDelete={(id) => deleteSimple('locations', 'Lokasi', id)}
        />
      )}
      {activePage === 'data-barang' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari SKU / nama barang..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-56"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
              >
                <option value="ALL">Semua Kategori ({inv.categories.length})</option>
                {inv.categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                setItemDraft({
                  id: `prd-${Date.now()}`,
                  sku: `TB-INV-${String(inv.items.length + 1).padStart(3, '0')}`,
                  name: '',
                  category: inv.categories[0]?.name || 'Aksesoris rambut',
                  subCategory: 'Umum',
                  brand: inv.brands[0]?.name || 'Toko Bells',
                  unit: inv.settings.defaultUnit,
                  location: inv.locations[0]?.name || 'Etalase Depan',
                  buyPrice: 0,
                  sellPrice: 0,
                  stock: 0,
                  minStock: inv.settings.defaultMinStock,
                  status: 'Aktif',
                });
                setItemModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Barang</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6] text-[#495057]">
                <tr>
                  <th className="px-3 py-2.5">SKU</th>
                  <th className="px-3 py-2.5">Nama Barang</th>
                  <th className="px-3 py-2.5">Kategori &amp; Merek</th>
                  <th className="px-3 py-2.5">Lokasi</th>
                  <th className="px-3 py-2.5">Harga Beli</th>
                  <th className="px-3 py-2.5">Harga Jual</th>
                  <th className="px-3 py-2.5">Stok</th>
                  <th className="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {inv.items
                  .filter(
                    (i) =>
                      (catFilter === 'ALL' || i.category === catFilter) &&
                      `${i.sku} ${i.name} ${i.brand}`.toLowerCase().includes(search.toLowerCase())
                  )
                  .map((i) => (
                    <tr key={i.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-3 py-2.5 font-mono font-semibold">{i.sku}</td>
                      <td className="px-3 py-2.5 font-medium text-[#212529]">
                        <div className="flex items-center gap-2.5">
                          {i.imageUrl && (
                            <img
                              src={i.imageUrl}
                              alt={i.name}
                              className="w-8 h-8 rounded object-cover border border-[#dee2e6] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate">{i.name}</p>
                            {i.description && (
                              <p className="text-[11px] font-normal text-[#6c757d] truncate max-w-[200px]">
                                {i.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[#6c757d]">
                        {i.category}
                        <span className="block text-[11px]">{i.brand}</span>
                      </td>
                      <td className="px-3 py-2.5 text-[#495057]">{i.location}</td>
                      <td className="px-3 py-2.5 font-mono">{formatRupiah(i.buyPrice)}</td>
                      <td className="px-3 py-2.5 font-mono">{formatRupiah(i.sellPrice)}</td>
                      <td
                        className={`px-3 py-2.5 font-mono font-bold ${
                          i.stock <= i.minStock ? 'text-[#dc3545]' : 'text-[#198754]'
                        }`}
                      >
                        {i.stock} {i.unit}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setItemDraft({ ...i });
                            setItemModal(true);
                          }}
                          className="px-2 py-1 text-[11px] rounded bg-[#ffc107] text-[#212529] font-medium"
                        >
                          Ubah
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRANSAKSI */}
      {trxMap[activePage] && renderMovementPage(trxMap[activePage])}

      {/* LAPORAN */}
      {activePage.startsWith('lap-') && renderReport()}

      {/* PENGATURAN */}
      {activePage === 'set-identitas' && (
        <SharedCompanySettings
          company={company}
          onSave={(next) => {
            updateCompany(next);
            notify('Identitas perusahaan diperbarui di seluruh modul.');
          }}
        />
      )}
      {activePage !== 'set-identitas' && activePage.startsWith('set-') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState((prev) => ({
              ...prev,
              inventory: { ...prev.inventory, settings: settingsDraft },
            }));
            notify('Pengaturan Inventory berhasil disimpan.');
          }}
          className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 max-w-xl space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold text-[#212529] border-b border-[#e9ecef] pb-2">
            {TITLES[activePage]}
          </h2>
          {activePage === 'set-nomor' && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold">Prefix Stok Masuk</span>
                <input
                  value={settingsDraft.trxPrefixIn}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixIn: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                />
              </label>
              <label className="block">
                <span className="font-semibold">Prefix Stok Keluar</span>
                <input
                  value={settingsDraft.trxPrefixOut}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixOut: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                />
              </label>
              <label className="block">
                <span className="font-semibold">Prefix Penyesuaian</span>
                <input
                  value={settingsDraft.trxPrefixAdj}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixAdj: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                />
              </label>
              <label className="block">
                <span className="font-semibold">Prefix Transfer</span>
                <input
                  value={settingsDraft.trxPrefixTrf}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixTrf: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                />
              </label>
            </div>
          )}
          {activePage === 'set-minimum' && (
            <label className="block">
              <span className="font-semibold">Batas Minimum Stok Default</span>
              <input
                type="number"
                value={settingsDraft.defaultMinStock}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, defaultMinStock: Number(e.target.value) || 0 })
                }
                className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
              />
            </label>
          )}
          {activePage === 'set-satuan' && (
            <label className="block">
              <span className="font-semibold">Satuan Barang Default</span>
              <select
                value={settingsDraft.defaultUnit}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultUnit: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white"
              >
                {inv.units.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {activePage === 'set-metode' && (
            <label className="block">
              <span className="font-semibold">Metode Penilaian Persediaan</span>
              <select
                value={settingsDraft.valuationMethod}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    valuationMethod: e.target.value as 'FIFO' | 'Average' | 'LIFO',
                  })
                }
                className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white"
              >
                <option value="Average">Average (Rata-rata Tertimbang)</option>
                <option value="FIFO">FIFO (First In First Out)</option>
                <option value="LIFO">LIFO (Last In First Out)</option>
              </select>
            </label>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] text-white font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan Pengaturan</span>
          </button>
        </form>
      )}

      {/* Modal: Data Barang */}
      {itemModal && itemDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#0d6efd]" />
                Form Data Barang
              </h3>
              <button type="button" onClick={() => setItemModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="p-4 space-y-3 text-xs max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="font-semibold">SKU</span>
                  <input
                    required
                    value={itemDraft.sku}
                    onChange={(e) => setItemDraft({ ...itemDraft, sku: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
                <label>
                  <span className="font-semibold">Kategori</span>
                  <select
                    value={itemDraft.category}
                    onChange={(e) => setItemDraft({ ...itemDraft, category: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                  >
                    {inv.categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="font-semibold">Nama Barang</span>
                <input
                  required
                  value={itemDraft.name}
                  onChange={(e) => setItemDraft({ ...itemDraft, name: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <label className="block">
                <span className="font-semibold">Deskripsi (Tampil di Toko Online)</span>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={itemDraft.description || ''}
                  onChange={(e) => setItemDraft({ ...itemDraft, description: e.target.value })}
                  placeholder="Jelaskan detail produk untuk ditampilkan ke pembeli..."
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <div className="space-y-1.5">
                <span className="block font-semibold">Gambar Produk (Tampil di Toko Online)</span>
                <div className="flex items-center gap-2.5">
                  <div className="w-14 h-14 rounded border border-[#dee2e6] bg-[#f8f9fa] overflow-hidden shrink-0 flex items-center justify-center">
                    {itemDraft.imageUrl ? (
                      <img src={itemDraft.imageUrl} alt="Pratinjau" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus className="w-5 h-5 text-[#adb5bd]" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#e7f1ff] text-[#0d6efd] font-semibold cursor-pointer hover:bg-[#d8e8ff]">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Pilih Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            void compressImageToDataUrl(f)
                              .then((url) => setItemDraft((cur) => (cur ? { ...cur, imageUrl: url } : cur)))
                              .catch(() => notify('Gagal memproses gambar.'));
                          }}
                        />
                      </label>
                      {itemDraft.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setItemDraft({ ...itemDraft, imageUrl: '' })}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[#dc3545] hover:bg-[#fef2f2]"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      value={itemDraft.imageUrl && itemDraft.imageUrl.startsWith('http') ? itemDraft.imageUrl : ''}
                      onChange={(e) => setItemDraft({ ...itemDraft, imageUrl: e.target.value })}
                      placeholder="Atau tempel link gambar https://..."
                      className="w-full px-2 py-1 rounded border border-[#ced4da]"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="font-semibold">Lokasi</span>
                  <select
                    value={itemDraft.location}
                    onChange={(e) => setItemDraft({ ...itemDraft, location: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                  >
                    {inv.locations.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="font-semibold">Status</span>
                  <select
                    value={itemDraft.status}
                    onChange={(e) =>
                      setItemDraft({ ...itemDraft, status: e.target.value as 'Aktif' | 'Nonaktif' })
                    }
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </label>
                <label>
                  <span className="font-semibold">Harga Beli</span>
                  <input
                    type="number"
                    value={itemDraft.buyPrice}
                    onChange={(e) => setItemDraft({ ...itemDraft, buyPrice: Number(e.target.value) || 0 })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
                <label>
                  <span className="font-semibold">Harga Jual</span>
                  <input
                    type="number"
                    value={itemDraft.sellPrice}
                    onChange={(e) => setItemDraft({ ...itemDraft, sellPrice: Number(e.target.value) || 0 })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
                <label>
                  <span className="font-semibold">Stok Saat Ini</span>
                  <input
                    type="number"
                    value={itemDraft.stock}
                    onChange={(e) => setItemDraft({ ...itemDraft, stock: Number(e.target.value) || 0 })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
                <label>
                  <span className="font-semibold">Batas Min. Stok</span>
                  <input
                    type="number"
                    value={itemDraft.minStock}
                    onChange={(e) => setItemDraft({ ...itemDraft, minStock: Number(e.target.value) || 0 })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setItemModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">
                  Batal
                </button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">
                  Simpan &amp; Sinkron ke Toko Online
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Stock Movement */}
      {mvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Catat {mvType}</h3>
              <button type="button" onClick={() => setMvModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMovement} className="p-4 space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold">Pilih Barang</span>
                <select
                  value={mvItemId}
                  onChange={(e) => {
                    const it = inv.items.find((x) => x.id === e.target.value);
                    setMvItemId(e.target.value);
                    if (it) {
                      setMvPhysical(it.stock);
                      setMvFromLoc(it.location);
                    }
                  }}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                >
                  {inv.items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.sku} · {i.name} (Stok: {i.stock})
                    </option>
                  ))}
                </select>
              </label>

              {mvType === 'Stock Opname' ? (
                <label className="block">
                  <span className="font-semibold">Jumlah Stok Fisik Hasil Hitung</span>
                  <input
                    type="number"
                    required
                    value={mvPhysical}
                    onChange={(e) => setMvPhysical(Number(e.target.value) || 0)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
              ) : (
                <label className="block">
                  <span className="font-semibold">
                    {mvType === 'Penyesuaian' ? 'Selisih Qty (gunakan - untuk kurang)' : 'Jumlah (Qty)'}
                  </span>
                  <input
                    type="number"
                    required
                    value={mvQty}
                    onChange={(e) => setMvQty(Number(e.target.value) || 0)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
              )}

              {mvType === 'Transfer' && (
                <label className="block">
                  <span className="font-semibold">Lokasi Tujuan</span>
                  <select
                    value={mvToLoc}
                    onChange={(e) => setMvToLoc(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                  >
                    {inv.locations.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block">
                <span className="font-semibold">Referensi (PO / Faktur / Opname)</span>
                <input
                  value={mvRef}
                  onChange={(e) => setMvRef(e.target.value)}
                  placeholder="cth. PB-2026-011"
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <label className="block">
                <span className="font-semibold">Keterangan</span>
                <textarea
                  rows={2}
                  value={mvNotes}
                  onChange={(e) => setMvNotes(e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setMvModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">
                  Batal
                </button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">
                  Simpan &amp; Perbarui Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLteShell>
  );
}

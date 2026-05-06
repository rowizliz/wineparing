'use client';

import { useState, useEffect, useMemo } from 'react';

interface Wine {
  id: string;
  name: string;
  country: string;
  countryFlag: string | null;
  region: string;
  type: string;
  grapes: string[];
  vintage: string | null;
  abv: string | null;
  price: number;
  description: string | null;
  imageUrl: string | null;
  servingTemp: string | null;
  tastingNotes: string[];
  characteristics: Record<string, number> | null;
  foodPairing: string[];
  pairingTags: string[];
  isPairingWine: boolean;
  isActive: boolean;
}

function formatPrice(p: number): string { return p.toLocaleString('vi-VN') + ' ₫'; }

const typeLabels: Record<string, string> = { red: 'Vang đỏ', white: 'Vang trắng', rosé: 'Rosé', sparkling: 'Sủi bọt' };
const typeColors: Record<string, string> = { red: 'bg-[#7b2d4e]/10 text-[#7b2d4e]', white: 'bg-amber-100 text-amber-800', rosé: 'bg-pink-100 text-pink-700', sparkling: 'bg-sky-100 text-sky-700' };

export default function AdminWinesPage() {
  const [wines, setWines] = useState<Wine[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [editWine, setEditWine] = useState<Wine | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '', country: '', countryFlag: '', region: '', type: 'red',
    grapes: '', vintage: '', abv: '', price: '', description: '',
    imageUrl: '', servingTemp: '', tastingNotes: '', foodPairing: '',
    pairingTags: '', isPairingWine: false, isActive: true,
    dryness: 3, body: 3, tannin: 3, acidity: 3,
  });

  useEffect(() => { fetchWines(); }, []);

  async function fetchWines() {
    setLoading(true);
    const res = await fetch('/api/admin/wines');
    setWines(await res.json());
    setLoading(false);
  }

  const filtered = useMemo(() => {
    let result = wines;
    if (typeFilter !== 'all') result = result.filter(w => w.type === typeFilter);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(w => w.name.toLowerCase().includes(s) || w.region.toLowerCase().includes(s) || w.country.toLowerCase().includes(s));
    }
    return result;
  }, [wines, typeFilter, search]);

  function openCreate() {
    setEditWine(null);
    setForm({
      name: '', country: '', countryFlag: '', region: '', type: 'red',
      grapes: '', vintage: '', abv: '', price: '', description: '',
      imageUrl: '', servingTemp: '', tastingNotes: '', foodPairing: '',
      pairingTags: '', isPairingWine: false, isActive: true,
      dryness: 3, body: 3, tannin: 3, acidity: 3,
    });
    setShowForm(true);
  }

  function openEdit(w: Wine) {
    setEditWine(w);
    setForm({
      name: w.name, country: w.country, countryFlag: w.countryFlag || '',
      region: w.region, type: w.type, grapes: w.grapes.join(', '),
      vintage: w.vintage || '', abv: w.abv || '', price: String(w.price),
      description: w.description || '', imageUrl: w.imageUrl || '',
      servingTemp: w.servingTemp || '', tastingNotes: w.tastingNotes.join(', '),
      foodPairing: w.foodPairing.join(', '), pairingTags: w.pairingTags.join(', '),
      isPairingWine: w.isPairingWine, isActive: w.isActive,
      dryness: w.characteristics?.dryness ?? 3,
      body: w.characteristics?.body ?? 3,
      tannin: w.characteristics?.tannin ?? 3,
      acidity: w.characteristics?.acidity ?? 3,
    });
    setShowForm(true);
  }

  function splitTags(s: string) { return s ? s.split(',').map(t => t.trim()).filter(Boolean) : []; }

  async function handleSave() {
    setSaving(true);
    const payload = {
      name: form.name, country: form.country, countryFlag: form.countryFlag || null,
      region: form.region, type: form.type, grapes: splitTags(form.grapes),
      vintage: form.vintage || null, abv: form.abv || null, price: Number(form.price),
      description: form.description || null, imageUrl: form.imageUrl || null,
      servingTemp: form.servingTemp || null, tastingNotes: splitTags(form.tastingNotes),
      characteristics: { dryness: form.dryness, body: form.body, tannin: form.tannin, acidity: form.acidity },
      foodPairing: splitTags(form.foodPairing), pairingTags: splitTags(form.pairingTags),
      isPairingWine: form.isPairingWine, isActive: form.isActive,
    };

    if (editWine) {
      await fetch(`/api/admin/wines/${editWine.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } else {
      await fetch('/api/admin/wines', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    }
    setSaving(false);
    setShowForm(false);
    fetchWines();
  }

  async function handleDelete(id: string) {
    if (!confirm('Xoá chai rượu này?')) return;
    await fetch(`/api/admin/wines/${id}`, { method: 'DELETE' });
    fetchWines();
  }

  async function toggleActive(w: Wine) {
    await fetch(`/api/admin/wines/${w.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !w.isActive }) });
    fetchWines();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl text-[#1a1614]">Quản lý rượu vang</h1>
          <p className="text-sm text-[#8a8078] mt-0.5">{wines.length} chai</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 bg-[#7b2d4e] text-white rounded-xl px-5 py-3 text-sm font-medium hover:bg-[#6a2643] transition-colors shadow-sm self-start">
          + Thêm rượu mới
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input type="text" placeholder="Tìm rượu..." value={search} onChange={e => setSearch(e.target.value)} className="flex-1 bg-white border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40 focus:ring-2 focus:ring-[#7b2d4e]/10 transition-all" />
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="bg-white border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40 min-w-[160px]">
          <option value="all">Tất cả loại</option>
          {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 text-[#8a8078]">Đang tải...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#f8f6f3] border-b border-[#e8e3dd]">
                  <th className="px-4 md:px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]">Rượu</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078] hidden md:table-cell">Loại</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078] hidden lg:table-cell">Vùng</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]">Giá</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]">T.Thái</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece6]">
                {filtered.map(w => (
                  <tr key={w.id} className="hover:bg-[#faf8f5] transition-colors">
                    <td className="px-4 md:px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 md:w-11 md:h-14 rounded-lg bg-[#f0ece6] overflow-hidden shrink-0 flex items-center justify-center">
                          {w.imageUrl ? <img src={w.imageUrl} alt="" className="h-10 md:h-12 w-auto object-contain" /> : <span className="text-lg">🍷</span>}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#1a1614] truncate max-w-[220px]">{w.name}</div>
                          <div className="text-[11px] text-[#8a8078]">{w.countryFlag} {w.country} · {w.vintage || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs rounded-full px-2.5 py-1 font-medium ${typeColors[w.type] || 'bg-gray-100 text-gray-600'}`}>
                        {typeLabels[w.type] || w.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-[#5a5550] truncate block max-w-[180px]">{w.region}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-[#7b2d4e]">{formatPrice(w.price)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive(w)} className={`w-10 h-5 rounded-full transition-colors relative ${w.isActive ? 'bg-emerald-500' : 'bg-[#d4d0cb]'}`}>
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${w.isActive ? 'left-[22px]' : 'left-0.5'}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(w)} className="w-8 h-8 rounded-lg hover:bg-[#f0ece6] flex items-center justify-center text-sm" title="Sửa">✏️</button>
                        <button onClick={() => handleDelete(w.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-sm" title="Xoá">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && <div className="text-center py-8 text-[#8a8078] text-sm">Không tìm thấy rượu nào</div>}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto mx-4" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-[#e8e3dd] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-serif text-xl text-[#1a1614]">{editWine ? 'Sửa rượu' : 'Thêm rượu mới'}</h3>
              <button onClick={() => setShowForm(false)} className="w-9 h-9 rounded-full hover:bg-[#f0ece6] flex items-center justify-center">✕</button>
            </div>

            <div className="p-6 space-y-4">
              {/* Name + Country */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Tên rượu *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Quốc gia *</label>
                  <input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
              </div>

              {/* Flag + Region + Type */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Cờ quốc gia</label>
                  <input value={form.countryFlag} onChange={e => setForm({ ...form, countryFlag: e.target.value })} placeholder="🇮🇹" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Vùng *</label>
                  <input value={form.region} onChange={e => setForm({ ...form, region: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Loại rượu *</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40">
                    {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>

              {/* Grapes + Vintage + ABV + Price */}
              <div className="grid sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Giống nho (phẩy)</label>
                  <input value={form.grapes} onChange={e => setForm({ ...form, grapes: e.target.value })} placeholder="Cabernet, Merlot" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Vintage</label>
                  <input value={form.vintage} onChange={e => setForm({ ...form, vintage: e.target.value })} placeholder="2020" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Giá (VNĐ) *</label>
                  <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
              </div>

              {/* ABV + ServingTemp + Image */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">ABV</label>
                  <input value={form.abv} onChange={e => setForm({ ...form, abv: e.target.value })} placeholder="14%" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Nhiệt độ phục vụ</label>
                  <input value={form.servingTemp} onChange={e => setForm({ ...form, servingTemp: e.target.value })} placeholder="16-18°C" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">URL ảnh</label>
                  <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Mô tả</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40 resize-none" />
              </div>

              {/* Tags */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Tasting notes (phẩy)</label>
                  <input value={form.tastingNotes} onChange={e => setForm({ ...form, tastingNotes: e.target.value })} placeholder="cherry, vanilla..." className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Food pairing (phẩy)</label>
                  <input value={form.foodPairing} onChange={e => setForm({ ...form, foodPairing: e.target.value })} placeholder="Bò, Phô mai..." className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Pairing tags (phẩy)</label>
                  <input value={form.pairingTags} onChange={e => setForm({ ...form, pairingTags: e.target.value })} placeholder="rich, grilled..." className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
              </div>

              {/* Characteristics sliders */}
              <div>
                <label className="block text-xs font-medium text-[#5a5550] mb-3">Đặc tính (1-5)</label>
                <div className="grid sm:grid-cols-2 gap-4">
                  {(['dryness', 'body', 'tannin', 'acidity'] as const).map(key => (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-xs text-[#5a5550] w-16 capitalize">{key === 'dryness' ? 'Độ khô' : key === 'body' ? 'Body' : key === 'tannin' ? 'Tannin' : 'Độ chua'}</span>
                      <input
                        type="range" min={1} max={5} step={1}
                        value={form[key]}
                        onChange={e => setForm({ ...form, [key]: Number(e.target.value) })}
                        className="flex-1 accent-[#7b2d4e]"
                      />
                      <span className="text-xs font-semibold text-[#7b2d4e] w-4 text-center">{form[key]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-[#5a5550]">Rượu pairing</label>
                  <button type="button" onClick={() => setForm({ ...form, isPairingWine: !form.isPairingWine })} className={`w-10 h-5 rounded-full transition-colors relative ${form.isPairingWine ? 'bg-emerald-500' : 'bg-[#d4d0cb]'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${form.isPairingWine ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-[#5a5550]">Đang bán</label>
                  <button type="button" onClick={() => setForm({ ...form, isActive: !form.isActive })} className={`w-10 h-5 rounded-full transition-colors relative ${form.isActive ? 'bg-emerald-500' : 'bg-[#d4d0cb]'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${form.isActive ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-[#e8e3dd] px-6 py-4 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm text-[#5a5550] hover:bg-[#f0ece6] rounded-xl transition-colors">Huỷ</button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.country || !form.region || !form.price}
                className="px-6 py-2.5 text-sm font-medium bg-[#7b2d4e] text-white rounded-xl hover:bg-[#6a2643] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Đang lưu...' : editWine ? 'Cập nhật' : 'Tạo mới'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

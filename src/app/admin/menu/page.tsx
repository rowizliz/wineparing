'use client';

import { useState, useEffect, useMemo } from 'react';

interface MenuItem {
  id: string;
  name: string;
  nameEn: string | null;
  category: string;
  categoryIcon: string | null;
  price: number;
  priceUnit: string | null;
  description: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  pairingTags: string[];
  isAvailable: boolean;
  sortOrder: number;
  restaurantId: string;
  restaurant?: { name: string; slug: string };
}

function formatPrice(p: number): string {
  return p.toLocaleString('vi-VN') + ' ₫';
}

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: '', nameEn: '', category: '', categoryIcon: '', price: '',
    priceUnit: '', description: '', descriptionEn: '', imageUrl: '',
    pairingTags: '', isAvailable: true, restaurantId: '',
  });

  useEffect(() => { fetchItems(); }, []);

  async function fetchItems() {
    setLoading(true);
    const res = await fetch('/api/admin/menu');
    const data = await res.json();
    setItems(data);
    setLoading(false);
  }

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map(i => i.category)));
    return cats.sort();
  }, [items]);

  const filtered = useMemo(() => {
    let result = items;
    if (catFilter !== 'all') result = result.filter(i => i.category === catFilter);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(i => i.name.toLowerCase().includes(s) || i.nameEn?.toLowerCase().includes(s));
    }
    return result;
  }, [items, catFilter, search]);

  function openCreate() {
    setEditItem(null);
    const defaultRestId = items[0]?.restaurantId || '';
    setForm({
      name: '', nameEn: '', category: '', categoryIcon: '', price: '',
      priceUnit: '', description: '', descriptionEn: '', imageUrl: '',
      pairingTags: '', isAvailable: true, restaurantId: defaultRestId,
    });
    setShowForm(true);
  }

  function openEdit(item: MenuItem) {
    setEditItem(item);
    setForm({
      name: item.name,
      nameEn: item.nameEn || '',
      category: item.category,
      categoryIcon: item.categoryIcon || '',
      price: String(item.price),
      priceUnit: item.priceUnit || '',
      description: item.description || '',
      descriptionEn: item.descriptionEn || '',
      imageUrl: item.imageUrl || '',
      pairingTags: item.pairingTags.join(', '),
      isAvailable: item.isAvailable,
      restaurantId: item.restaurantId,
    });
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      nameEn: form.nameEn || null,
      categoryIcon: form.categoryIcon || null,
      priceUnit: form.priceUnit || null,
      description: form.description || null,
      descriptionEn: form.descriptionEn || null,
      imageUrl: form.imageUrl || null,
      pairingTags: form.pairingTags ? form.pairingTags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };

    if (editItem) {
      await fetch(`/api/admin/menu/${editItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    } else {
      await fetch('/api/admin/menu', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    }
    setSaving(false);
    setShowForm(false);
    fetchItems();
  }

  async function handleDelete(id: string) {
    if (!confirm('Xoá món ăn này?')) return;
    await fetch(`/api/admin/menu/${id}`, { method: 'DELETE' });
    fetchItems();
  }

  async function toggleAvailable(item: MenuItem) {
    await fetch(`/api/admin/menu/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    fetchItems();
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl text-[#1a1614]">Quản lý thực đơn</h1>
          <p className="text-sm text-[#8a8078] mt-0.5">{items.length} món · {categories.length} danh mục</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#7b2d4e] text-white rounded-xl px-5 py-3 text-sm font-medium hover:bg-[#6a2643] transition-colors shadow-sm self-start"
        >
          + Thêm món mới
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Tìm món ăn..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-white border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40 focus:ring-2 focus:ring-[#7b2d4e]/10 transition-all"
        />
        <select
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
          className="bg-white border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40 min-w-[180px]"
        >
          <option value="all">Tất cả danh mục</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-[#8a8078]">Đang tải...</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#f8f6f3] border-b border-[#e8e3dd]">
                  <th className="px-4 md:px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]">Món ăn</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078] hidden md:table-cell">Danh mục</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]">Giá</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078] hidden lg:table-cell">Tags</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]">T.Thái</th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#8a8078]"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0ece6]">
                {filtered.map(item => (
                  <tr key={item.id} className="hover:bg-[#faf8f5] transition-colors">
                    <td className="px-4 md:px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 md:w-11 md:h-11 rounded-lg bg-[#f0ece6] overflow-hidden shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-sm text-[#c4a882]">{item.name.charAt(0)}</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#1a1614] truncate max-w-[200px]">{item.name}</div>
                          {item.nameEn && <div className="text-[11px] text-[#8a8078] truncate">{item.nameEn}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs bg-[#f0ece6] text-[#5a5550] rounded-full px-2.5 py-1">{item.categoryIcon} {item.category}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-[#7b2d4e]">{formatPrice(item.price)}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {item.pairingTags.slice(0, 3).map(t => (
                          <span key={t} className="text-[10px] bg-[#7b2d4e]/8 text-[#7b2d4e] rounded px-1.5 py-0.5">{t}</span>
                        ))}
                        {item.pairingTags.length > 3 && <span className="text-[10px] text-[#8a8078]">+{item.pairingTags.length - 3}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleAvailable(item)}
                        className={`w-10 h-5 rounded-full transition-colors relative ${item.isAvailable ? 'bg-emerald-500' : 'bg-[#d4d0cb]'}`}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${item.isAvailable ? 'left-[22px]' : 'left-0.5'}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(item)} className="w-8 h-8 rounded-lg hover:bg-[#f0ece6] flex items-center justify-center text-sm transition-colors" title="Sửa">✏️</button>
                        <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-sm transition-colors" title="Xoá">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-8 text-[#8a8078] text-sm">Không tìm thấy món ăn nào</div>
          )}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-[#e8e3dd] px-6 py-4 flex items-center justify-between z-10">
              <h3 className="font-serif text-xl text-[#1a1614]">{editItem ? 'Sửa món ăn' : 'Thêm món mới'}</h3>
              <button onClick={() => setShowForm(false)} className="w-9 h-9 rounded-full hover:bg-[#f0ece6] flex items-center justify-center">✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Tên món *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Tên tiếng Anh</label>
                  <input value={form.nameEn} onChange={e => setForm({ ...form, nameEn: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Danh mục *</label>
                  <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} list="cat-list" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                  <datalist id="cat-list">{categories.map(c => <option key={c} value={c} />)}</datalist>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Icon danh mục</label>
                  <input value={form.categoryIcon} onChange={e => setForm({ ...form, categoryIcon: e.target.value })} placeholder="🍽️" className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Giá (VNĐ) *</label>
                  <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Mô tả</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40 resize-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5a5550] mb-1.5">URL ảnh</label>
                <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5a5550] mb-1.5">Pairing tags (cách nhau bằng dấu phẩy)</label>
                <input value={form.pairingTags} onChange={e => setForm({ ...form, pairingTags: e.target.value })} placeholder="seafood, light, grilled..." className="w-full bg-[#f8f6f3] border border-[#e8e3dd] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#7b2d4e]/40" />
              </div>

              <div className="flex items-center gap-3">
                <label className="text-xs font-medium text-[#5a5550]">Còn phục vụ</label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isAvailable: !form.isAvailable })}
                  className={`w-10 h-5 rounded-full transition-colors relative ${form.isAvailable ? 'bg-emerald-500' : 'bg-[#d4d0cb]'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${form.isAvailable ? 'left-[22px]' : 'left-0.5'}`} />
                </button>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-[#e8e3dd] px-6 py-4 flex justify-end gap-3">
              <button onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm text-[#5a5550] hover:bg-[#f0ece6] rounded-xl transition-colors">Huỷ</button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.category || !form.price}
                className="px-6 py-2.5 text-sm font-medium bg-[#7b2d4e] text-white rounded-xl hover:bg-[#6a2643] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Đang lưu...' : editItem ? 'Cập nhật' : 'Tạo mới'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

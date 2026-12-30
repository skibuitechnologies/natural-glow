import React, { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BarChart3,
  Download,
  ExternalLink,
  Film,
  Gift,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Printer,
  Receipt,
  Scissors,
  Settings,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useSalon } from '../../store/SalonContext';
import { formatINR } from '../../services/api';
import { AdminPosView } from './AdminPosView';

type Tab =
  | 'overview'
  | 'pos'
  | 'invoices'
  | 'services'
  | 'offers'
  | 'customers'
  | 'posters'
  | 'gallery'
  | 'content'
  | 'printers'
  | 'settings';

const MENU: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pos', label: 'POS Billing', icon: ShoppingCart },
  { id: 'invoices', label: 'Invoice History', icon: Receipt },
  { id: 'services', label: 'Services & Prices', icon: Scissors },
  { id: 'offers', label: 'Combos & Coupons', icon: Gift },
  { id: 'posters', label: 'Promo Posters', icon: Tag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'content', label: 'Website & Scenes', icon: Film },
  { id: 'printers', label: 'Printer Settings', icon: Printer },
  { id: 'settings', label: 'Business & Tax', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    isAdminAuthed,
    logoutAdmin,
    settings,
    content,
    services,
    categories,
    combos,
    coupons,
    posters,
    gallery,
    invoices,
    customers,
    printers,
    animations,
    updateService,
    addService,
    addCombo,
    toggleCombo,
    addCoupon,
    toggleCoupon,
    addPoster,
    togglePoster,
    addGalleryItem,
    removeGalleryItem,
    voidInvoice,
    refundInvoice,
    addPrinter,
    updateSettings,
    updateContent,
  } = useSalon();

  const [tab, setTab] = useState<Tab>('overview');
  const [svcFilter, setSvcFilter] = useState<'all' | 'unverified'>('all');

  // Lightweight form states
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcCat, setNewSvcCat] = useState(categories[0]?.id ?? 1);
  const [newSvcPrice, setNewSvcPrice] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponVal, setNewCouponVal] = useState('10');
  const [newComboName, setNewComboName] = useState('');
  const [newComboPrice, setNewComboPrice] = useState('');
  const [newPosterTitle, setNewPosterTitle] = useState('');
  const [newPosterImg, setNewPosterImg] = useState('');
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newPrinterName, setNewPrinterName] = useState('');
  const [newPrinterType, setNewPrinterType] = useState<'usb_spooler' | 'lan_wifi'>('usb_spooler');
  const [newPrinterIp, setNewPrinterIp] = useState('');
  const [newPrinterWidth, setNewPrinterWidth] = useState<'58mm' | '80mm'>('80mm');

  if (!isAdminAuthed) return <Navigate to="/admin/login" replace />;

  const validInvoices = invoices.filter((i) => i.status !== 'voided');
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayInvoices = validInvoices.filter((i) => i.billed_at.slice(0, 10) === todayStr);
  const todayRevenue = todayInvoices.reduce((a, b) => a + (b.grand_total - b.refunded_amount), 0);
  const totalRevenue = validInvoices.reduce((a, b) => a + (b.grand_total - b.refunded_amount), 0);
  const avgBill = validInvoices.length ? totalRevenue / validInvoices.length : 0;
  const unverifiedCount = services.filter((s) => !s.price_verified).length;

  const paymentChartData = useMemo(() => {
    const map: Record<string, number> = { cash: 0, upi: 0, card: 0, mixed: 0 };
    validInvoices.forEach((inv) => {
      map[inv.payment_method] = (map[inv.payment_method] || 0) + (inv.grand_total - inv.refunded_amount);
    });
    return Object.entries(map).map(([method, amount]) => ({ method: method.toUpperCase(), amount }));
  }, [validInvoices]);

  const exportCsvInvoices = () => {
    const header = 'Invoice Number,Date,Customer,Phone,Payment,Status,Subtotal,Discount,Tax,Grand Total\n';
    const rows = invoices
      .map((i) =>
        [
          i.invoice_number,
          i.billed_at,
          `"${i.customer_name_snapshot || ''}"`,
          i.customer_phone_snapshot || '',
          i.payment_method,
          i.status,
          i.subtotal,
          i.discount_total,
          i.tax_amount,
          i.grand_total,
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `nature-glow-invoices-${todayStr}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-ink text-white flex flex-col shrink-0 no-print">
        <div className="p-5 border-b border-white/10">
          <div className="font-editorial text-2xl font-semibold">
            Nature <span className="text-gold">Glow</span>
          </div>
          <div className="text-[10px] uppercase tracking-[0.22em] text-white/55">Admin &amp; POS Suite</div>
        </div>
        <nav className="flex-1 p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {MENU.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs uppercase tracking-[0.12em] whitespace-nowrap transition-colors text-left ${
                  tab === item.id ? 'bg-gold text-ink font-semibold' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 flex lg:flex-col gap-1">
          <Link to="/" className="flex items-center gap-2 px-3.5 py-2 text-xs text-white/70 hover:text-gold">
            <ExternalLink className="w-4 h-4" /> View Website
          </Link>
          <button
            type="button"
            onClick={logoutAdmin}
            className="flex items-center gap-2 px-3.5 py-2 text-xs text-white/70 hover:text-red-400 text-left"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 no-print">
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-ink">
            {MENU.find((m) => m.id === tab)?.label}
          </h1>
          <div className="text-xs text-ink/55">Currency: INR · Timezone: Asia/Kolkata</div>
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Today's Revenue", val: formatINR(todayRevenue) },
                { label: "Today's Invoices", val: String(todayInvoices.length) },
                { label: 'Average Bill Value', val: formatINR(avgBill) },
                { label: 'Unverified Prices', val: String(unverifiedCount), warn: unverifiedCount > 0 },
              ].map((card) => (
                <div key={card.label} className="bg-white border border-ink/10 p-5">
                  <div className="text-xs uppercase tracking-wider text-ink/55">{card.label}</div>
                  <div className={`mt-2 text-2xl sm:text-3xl font-semibold ${card.warn ? 'text-amber-600' : 'text-ink'}`}>
                    {card.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-ink/10 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink mb-4">
                <BarChart3 className="w-4 h-4 text-gold-dark" /> Revenue by Payment Method (Live Data)
              </div>
              {validInvoices.length === 0 ? (
                <div className="py-12 text-center text-sm text-ink/50">
                  No completed bills yet. Use <strong>POS Billing</strong> to create your first real invoice — no fabricated revenue is seeded.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={paymentChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="method" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#D4AF37" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {/* POS BILLING */}
        {tab === 'pos' && <AdminPosView />}

        {/* INVOICE HISTORY */}
        {tab === 'invoices' && (
          <div className="bg-white border border-ink/10 p-5">
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={exportCsvInvoices}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-gold text-xs uppercase tracking-wider hover:bg-gold/10"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
            {invoices.length === 0 ? (
              <div className="py-12 text-center text-sm text-ink/50">No invoices generated yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink/10 text-left text-xs uppercase tracking-wider text-ink/55">
                      <th className="py-2.5 pr-3">Invoice</th>
                      <th className="py-2.5 pr-3">Date</th>
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Method</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3 text-right">Total</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory">
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-3 pr-3 font-mono text-xs">{inv.invoice_number}</td>
                        <td className="py-3 pr-3 text-xs">{new Date(inv.billed_at).toLocaleString('en-IN')}</td>
                        <td className="py-3 pr-3">{inv.customer_name_snapshot || 'Walk-in'}</td>
                        <td className="py-3 pr-3 uppercase text-xs">{inv.payment_method}</td>
                        <td className="py-3 pr-3">
                          <span className={`text-[10px] uppercase px-2 py-0.5 ${inv.status === 'voided' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-right font-semibold">{formatINR(inv.grand_total)}</td>
                        <td className="py-3 text-right space-x-2">
                          {inv.status !== 'voided' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const reason = window.prompt('Reason for voiding invoice?');
                                  if (reason) voidInvoice(inv.id, reason);
                                }}
                                className="text-xs text-red-600 hover:underline"
                              >
                                Void
                              </button>
                              <button
                                type="button"
                                onClick={() => refundInvoice(inv.id, inv.grand_total - inv.refunded_amount)}
                                className="text-xs text-amber-700 hover:underline"
                              >
                                Refund
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SERVICES & PRICE VERIFICATION */}
        {tab === 'services' && (
          <div className="space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSvcName.trim()) return;
                const cat = categories.find((c) => c.id === Number(newSvcCat)) || categories[0];
                const priceNum = newSvcPrice ? Number(newSvcPrice) : null;
                addService({
                  category_id: cat.id,
                  category_slug: cat.slug,
                  category_name: cat.name,
                  name: newSvcName.trim(),
                  gender: 'unisex',
                  base_price: priceNum,
                  is_featured: false,
                  is_active: true,
                  is_published: priceNum !== null,
                  price_verified: priceNum !== null,
                });
                setNewSvcName('');
                setNewSvcPrice('');
              }}
              className="bg-white border border-ink/10 p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
            >
              <input value={newSvcName} onChange={(e) => setNewSvcName(e.target.value)} placeholder="New service name" className="px-3 py-2 text-sm border border-ink/15" />
              <select value={newSvcCat} onChange={(e) => setNewSvcCat(Number(e.target.value))} className="px-3 py-2 text-sm border border-ink/15 bg-white">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input type="number" min="0" value={newSvcPrice} onChange={(e) => setNewSvcPrice(e.target.value)} placeholder="Verified price (INR)" className="px-3 py-2 text-sm border border-ink/15" />
              <button type="submit" className="bg-ink text-white text-xs uppercase tracking-wider hover:bg-gold-dark py-2">Add Service</button>
            </form>

            <div className="bg-white border border-ink/10 p-5">
              <div className="flex gap-2 mb-4">
                <button type="button" onClick={() => setSvcFilter('all')} className={`px-3 py-1.5 text-xs uppercase border ${svcFilter === 'all' ? 'bg-ink text-white border-ink' : 'border-ink/15'}`}>
                  All ({services.length})
                </button>
                <button type="button" onClick={() => setSvcFilter('unverified')} className={`px-3 py-1.5 text-xs uppercase border ${svcFilter === 'unverified' ? 'bg-amber-600 text-white border-amber-600' : 'border-amber-300 text-amber-800'}`}>
                  Needs Verification ({unverifiedCount})
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ink/10 text-left text-xs uppercase tracking-wider text-ink/55">
                      <th className="py-2 pr-3">Service</th>
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Price (INR)</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Verify / Toggle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory">
                    {services
                      .filter((s) => (svcFilter === 'unverified' ? !s.price_verified : true))
                      .map((svc) => (
                        <tr key={svc.id}>
                          <td className="py-2.5 pr-3">
                            <div className="font-medium">{svc.name}</div>
                            {svc.brochure_price_notes && <div className="text-[11px] text-amber-700">{svc.brochure_price_notes}</div>}
                          </td>
                          <td className="py-2.5 pr-3 text-xs text-ink/60">{svc.category_name}</td>
                          <td className="py-2.5 pr-3">
                            <input
                              type="number"
                              defaultValue={svc.base_price ?? ''}
                              placeholder="Enter price"
                              onBlur={(e) => {
                                const val = e.target.value ? Number(e.target.value) : null;
                                if (val !== svc.base_price) {
                                  updateService(svc.id, { base_price: val, price_verified: val !== null, is_published: val !== null });
                                }
                              }}
                              className="w-28 px-2 py-1 text-xs border border-ink/20"
                            />
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className={`text-[10px] uppercase px-2 py-0.5 ${svc.price_verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                              {svc.price_verified ? 'Verified' : 'Unverified'}
                            </span>
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => updateService(svc.id, { is_published: !svc.is_published })}
                              className="text-xs text-gold-dark hover:underline"
                            >
                              {svc.is_published ? 'Unpublish' : 'Publish'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* COMBOS & COUPONS */}
        {tab === 'offers' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-ink/10 p-5 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold">Combos</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newComboName || !newComboPrice) return;
                  addCombo({
                    name: newComboName,
                    original_value: Number(newComboPrice),
                    selling_price: Number(newComboPrice),
                    is_active: true,
                    show_on_website: true,
                    available_in_pos: true,
                    items: [],
                  });
                  setNewComboName('');
                  setNewComboPrice('');
                }}
                className="flex gap-2"
              >
                <input value={newComboName} onChange={(e) => setNewComboName(e.target.value)} placeholder="Combo name" className="flex-1 px-3 py-2 text-xs border border-ink/15" />
                <input type="number" value={newComboPrice} onChange={(e) => setNewComboPrice(e.target.value)} placeholder="Price" className="w-24 px-3 py-2 text-xs border border-ink/15" />
                <button type="submit" className="px-4 py-2 bg-ink text-white text-xs uppercase">Add</button>
              </form>
              {combos.map((c) => (
                <div key={c.id} className="flex justify-between items-center border border-ivory p-3 text-sm">
                  <span>{c.name} — <strong>{formatINR(c.selling_price)}</strong></span>
                  <button type="button" onClick={() => toggleCombo(c.id)} className="text-xs text-gold-dark">{c.is_active ? 'Disable' : 'Enable'}</button>
                </div>
              ))}
            </div>

            <div className="bg-white border border-ink/10 p-5 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold">Coupons</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCouponCode) return;
                  addCoupon({
                    code: newCouponCode.toUpperCase(),
                    name: `${newCouponVal}% off coupon`,
                    discount_type: 'percentage',
                    value: Number(newCouponVal) || 10,
                    min_bill_amount: 0,
                    is_active: true,
                    show_on_website: true,
                  });
                  setNewCouponCode('');
                }}
                className="flex gap-2"
              >
                <input value={newCouponCode} onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())} placeholder="CODE" className="flex-1 px-3 py-2 text-xs border border-ink/15 uppercase" />
                <input type="number" value={newCouponVal} onChange={(e) => setNewCouponVal(e.target.value)} placeholder="%" className="w-20 px-3 py-2 text-xs border border-ink/15" />
                <button type="submit" className="px-4 py-2 bg-ink text-white text-xs uppercase">Add</button>
              </form>
              {coupons.map((cp) => (
                <div key={cp.id} className="flex justify-between items-center border border-ivory p-3 text-sm">
                  <span className="font-mono">{cp.code} ({cp.value}%)</span>
                  <button type="button" onClick={() => toggleCoupon(cp.id)} className="text-xs text-gold-dark">{cp.is_active ? 'Disable' : 'Enable'}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROMO POSTERS */}
        {tab === 'posters' && (
          <div className="bg-white border border-ink/10 p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPosterTitle || !newPosterImg) return;
                addPoster({
                  title: newPosterTitle,
                  image_url: newPosterImg,
                  is_active: true,
                  priority: 1,
                  popup_frequency: 'once_per_session',
                  delay_ms: 1200,
                });
                setNewPosterTitle('');
                setNewPosterImg('');
              }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              <input value={newPosterTitle} onChange={(e) => setNewPosterTitle(e.target.value)} placeholder="Poster title" className="px-3 py-2 text-sm border border-ink/15" />
              <input value={newPosterImg} onChange={(e) => setNewPosterImg(e.target.value)} placeholder="Image URL" className="px-3 py-2 text-sm border border-ink/15" />
              <button type="submit" className="bg-ink text-white text-xs uppercase tracking-wider py-2">Add Poster</button>
            </form>
            {posters.map((p) => (
              <div key={p.id} className="flex items-center justify-between border border-ivory p-3 text-sm">
                <span>{p.title} ({p.popup_frequency})</span>
                <button type="button" onClick={() => togglePoster(p.id)} className="text-xs text-gold-dark">{p.is_active ? 'Disable' : 'Enable'}</button>
              </div>
            ))}
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === 'customers' && (
          <div className="bg-white border border-ink/10 p-5">
            {customers.length === 0 ? (
              <div className="py-12 text-center text-sm text-ink/50">Customer records appear automatically when optional phone numbers are entered during POS billing.</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-left text-xs uppercase text-ink/55">
                    <th className="py-2">Name</th><th className="py-2">Phone</th><th className="py-2 text-right">Visits</th><th className="py-2 text-right">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory">
                  {customers.map((c) => (
                    <tr key={c.id}><td className="py-2.5">{c.name || '—'}</td><td className="py-2.5">{c.phone}</td><td className="py-2.5 text-right">{c.visit_count}</td><td className="py-2.5 text-right font-semibold">{formatINR(c.total_spent)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* GALLERY */}
        {tab === 'gallery' && (
          <div className="bg-white border border-ink/10 p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newGalleryTitle || !newGalleryUrl) return;
                addGalleryItem({ title: newGalleryTitle, image_url: newGalleryUrl, category: 'interior', is_featured: false, is_published: true });
                setNewGalleryTitle('');
                setNewGalleryUrl('');
              }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              <input value={newGalleryTitle} onChange={(e) => setNewGalleryTitle(e.target.value)} placeholder="Photo title" className="px-3 py-2 text-sm border border-ink/15" />
              <input value={newGalleryUrl} onChange={(e) => setNewGalleryUrl(e.target.value)} placeholder="Image URL" className="px-3 py-2 text-sm border border-ink/15" />
              <button type="submit" className="bg-ink text-white text-xs uppercase py-2">Add to Gallery</button>
            </form>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {gallery.map((g) => (
                <div key={g.id} className="border border-ink/10 p-2 text-xs">
                  <img src={g.image_url} alt={g.title} className="w-full h-28 object-cover mb-2" />
                  <div className="flex justify-between"><span>{g.title}</span><button type="button" onClick={() => removeGalleryItem(g.id)} className="text-red-500">Remove</button></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEBSITE & ANIMATION SCENES */}
        {tab === 'content' && (
          <div className="space-y-5">
            <div className="bg-white border border-ink/10 p-5 space-y-3">
              <h2 className="font-editorial text-2xl font-semibold">Hero &amp; About Content</h2>
              <input value={content.heroTitle} onChange={(e) => updateContent({ heroTitle: e.target.value })} placeholder="Hero Title" className="w-full px-3 py-2 text-sm border border-ink/15" />
              <input value={content.heroSubtitle} onChange={(e) => updateContent({ heroSubtitle: e.target.value })} placeholder="Hero Subtitle" className="w-full px-3 py-2 text-sm border border-ink/15" />
              <textarea value={content.aboutBody} onChange={(e) => updateContent({ aboutBody: e.target.value })} rows={3} className="w-full px-3 py-2 text-sm border border-ink/15" />
            </div>
            <div className="bg-white border border-ink/10 p-5">
              <h2 className="font-editorial text-2xl font-semibold mb-3">Animation Sequences ({animations.reduce((a, b) => a + b.frameCount, 0)} WebP Frames)</h2>
              {animations.map((seq) => (
                <div key={seq.id} className="mb-4 border border-ivory p-4">
                  <div className="font-semibold text-sm">{seq.label} — {seq.frameCount} frames ({seq.totalSizeMB} MB)</div>
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {seq.scenes.map((sc) => (
                      <div key={sc.id} className="p-2 bg-ivory">
                        <strong>{sc.title}</strong> · Frames {sc.startFrame}–{sc.endFrame}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRINTER SETTINGS */}
        {tab === 'printers' && (
          <div className="bg-white border border-ink/10 p-5 space-y-4">
            <p className="text-xs text-ink/65">
              Connect local USB/Windows spooler or Wi-Fi/LAN (port 9100) thermal printers via <code>print-bridge/app.py</code> using outbound HTTPS polling.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPrinterName) return;
                addPrinter({
                  name: newPrinterName,
                  connection_type: newPrinterType,
                  ip_address: newPrinterType === 'lan_wifi' ? newPrinterIp : undefined,
                  port: 9100,
                  paper_width: newPrinterWidth,
                  auto_cut: true,
                  is_default: printers.length === 0,
                  is_active: true,
                });
                setNewPrinterName('');
                setNewPrinterIp('');
              }}
              className="grid grid-cols-1 md:grid-cols-4 gap-3"
            >
              <input value={newPrinterName} onChange={(e) => setNewPrinterName(e.target.value)} placeholder="Printer name" className="px-3 py-2 text-sm border border-ink/15" />
              <select value={newPrinterType} onChange={(e) => setNewPrinterType(e.target.value as 'usb_spooler' | 'lan_wifi')} className="px-3 py-2 text-sm border border-ink/15 bg-white">
                <option value="usb_spooler">USB / Windows Spooler</option>
                <option value="lan_wifi">Wi-Fi / LAN (IP:9100)</option>
              </select>
              {newPrinterType === 'lan_wifi' ? (
                <input value={newPrinterIp} onChange={(e) => setNewPrinterIp(e.target.value)} placeholder="IP (e.g. 192.168.1.50)" className="px-3 py-2 text-sm border border-ink/15" />
              ) : (
                <select value={newPrinterWidth} onChange={(e) => setNewPrinterWidth(e.target.value as '58mm' | '80mm')} className="px-3 py-2 text-sm border border-ink/15 bg-white">
                  <option value="80mm">80mm Thermal</option>
                  <option value="58mm">58mm Thermal</option>
                </select>
              )}
              <button type="submit" className="bg-ink text-white text-xs uppercase py-2">Register Printer</button>
            </form>
            {printers.map((p) => (
              <div key={p.id} className="border border-ivory p-3 text-sm flex justify-between items-center">
                <div><strong>{p.name}</strong> · {p.connection_type} · {p.paper_width}</div>
                <span className="text-[10px] uppercase px-2 py-0.5 bg-ivory text-ink/60">{p.status} (Bridge standby)</span>
              </div>
            ))}
          </div>
        )}

        {/* BUSINESS & TAX SETTINGS */}
        {tab === 'settings' && (
          <div className="bg-white border border-ink/10 p-5 space-y-4 max-w-2xl">
            <h2 className="font-editorial text-2xl font-semibold">Business Details &amp; Tax Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><label className="text-xs text-ink/60">Business Address</label><input value={settings.address} onChange={(e) => updateSettings({ address: e.target.value })} placeholder="Add verified street address" className="w-full px-3 py-2 border border-ink/15 mt-1" /></div>
              <div><label className="text-xs text-ink/60">Opening Hours</label><input value={settings.opening_hours} onChange={(e) => updateSettings({ opening_hours: e.target.value })} placeholder="e.g. 9:30 AM – 9:00 PM" className="w-full px-3 py-2 border border-ink/15 mt-1" /></div>
              <div><label className="text-xs text-ink/60">Google Maps Link</label><input value={settings.google_maps_url} onChange={(e) => updateSettings({ google_maps_url: e.target.value })} placeholder="https://maps.google.com/..." className="w-full px-3 py-2 border border-ink/15 mt-1" /></div>
              <div><label className="text-xs text-ink/60">Invoice Prefix</label><input value={settings.invoice_prefix} onChange={(e) => updateSettings({ invoice_prefix: e.target.value })} className="w-full px-3 py-2 border border-ink/15 mt-1" /></div>
            </div>
            <div className="pt-4 border-t border-ivory space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={settings.tax_enabled} onChange={(e) => updateSettings({ tax_enabled: e.target.checked })} />
                Enable GST / Tax on Invoices (Disabled by default)
              </label>
              {settings.tax_enabled && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <select value={settings.tax_mode} onChange={(e) => updateSettings({ tax_mode: e.target.value as 'exclusive' | 'inclusive' })} className="px-3 py-2 border border-ink/15 bg-white">
                    <option value="exclusive">Exclusive</option>
                    <option value="inclusive">Inclusive</option>
                  </select>
                  <input type="number" min="0" value={settings.tax_percent} onChange={(e) => updateSettings({ tax_percent: Number(e.target.value) })} placeholder="Tax %" className="px-3 py-2 border border-ink/15" />
                  <input value={settings.gstin} onChange={(e) => updateSettings({ gstin: e.target.value })} placeholder="GSTIN" className="px-3 py-2 border border-ink/15" />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Minus, Plus, Printer, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';
import { formatINR } from '../../services/api';
import { InvoiceItemRecord, InvoiceRecord, ServiceItem, ServiceVariant } from '../../types/salon';

export const AdminPosView: React.FC = () => {
  const { settings, categories, services, combos, coupons, createInvoice } = useSalon();
  const [search, setSearch] = useState('');
  const [catSlug, setCatSlug] = useState('all');
  const [cart, setCart] = useState<InvoiceItemRecord[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discountType, setDiscountType] = useState<'fixed' | 'percentage'>('fixed');
  const [discountValue, setDiscountValue] = useState<string>('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card' | 'mixed'>('cash');
  const [amountReceived, setAmountReceived] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [receipt, setReceipt] = useState<InvoiceRecord | null>(null);
  const [receiptWidth, setReceiptWidth] = useState<'58mm' | '80mm' | 'a4'>('80mm');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const billableServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (!s.is_active) return false;
      if (catSlug !== 'all' && s.category_slug !== catSlug) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.category_name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [services, search, catSlug]);

  const addServiceToCart = (svc: ServiceItem, variant?: ServiceVariant) => {
    setError('');
    const verified = variant ? variant.price_verified : svc.price_verified;
    const price = variant ? variant.price : svc.base_price;
    if (!verified || price === null) {
      setError(`Cannot bill "${svc.name}" — please verify its price in Services first.`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.item_type === 'service' && i.service_id === svc.id && (i.service_variant_id ?? null) === (variant?.id ?? null)
      );
      if (idx !== -1) {
        return prev.map((it, i) =>
          i === idx ? { ...it, quantity: it.quantity + 1, line_total: Number(((it.quantity + 1) * it.unit_price).toFixed(2)) } : it
        );
      }
      return [
        ...prev,
        {
          item_type: 'service',
          service_id: svc.id,
          service_variant_id: variant?.id ?? null,
          name_snapshot: svc.name,
          variant_snapshot: variant?.name ?? null,
          category_snapshot: svc.category_name,
          quantity: 1,
          unit_price: price,
          line_total: price,
        },
      ];
    });
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((it, i) => {
          if (i !== idx) return it;
          const q = it.quantity + delta;
          if (q <= 0) return null;
          return { ...it, quantity: q, line_total: Number((q * it.unit_price).toFixed(2)) };
        })
        .filter(Boolean) as InvoiceItemRecord[]
    );
  };

  // Integer paise calculations
  const subtotalPaise = cart.reduce((acc, it) => acc + Math.round(it.line_total * 100), 0);
  const manualNum = parseFloat(discountValue) || 0;
  const manualDiscountPaise =
    manualNum > 0
      ? discountType === 'percentage'
        ? Math.min(subtotalPaise, Math.round(subtotalPaise * Math.min(100, manualNum) / 100))
        : Math.min(subtotalPaise, Math.round(manualNum * 100))
      : 0;
  const couponDiscountPaise = appliedCoupon ? Math.min(subtotalPaise - manualDiscountPaise, Math.round(appliedCoupon.discount * 100)) : 0;
  const discountTotalPaise = Math.min(subtotalPaise, manualDiscountPaise + couponDiscountPaise);
  const taxablePaise = Math.max(0, subtotalPaise - discountTotalPaise);

  let taxPaise = 0;
  let grandTotalPaise = taxablePaise;
  if (settings.tax_enabled && settings.tax_percent > 0) {
    if (settings.tax_mode === 'inclusive') {
      taxPaise = Math.round(taxablePaise - taxablePaise / (1 + settings.tax_percent / 100));
      grandTotalPaise = taxablePaise;
    } else {
      taxPaise = Math.round(taxablePaise * settings.tax_percent / 100);
      grandTotalPaise = taxablePaise + taxPaise;
    }
  }

  const grandTotal = grandTotalPaise / 100;
  const receivedNum = amountReceived === '' ? grandTotal : parseFloat(amountReceived) || 0;
  const changeReturned = Math.max(0, Number((receivedNum - grandTotal).toFixed(2)));

  const handleApplyCoupon = () => {
    setError('');
    const code = couponInput.trim().toUpperCase();
    const cp = coupons.find((c) => c.code.toUpperCase() === code && c.is_active);
    if (!cp) {
      setError('Coupon code not found or inactive.');
      return;
    }
    const subtotal = subtotalPaise / 100;
    if (cp.expires_at && new Date(cp.expires_at).getTime() < Date.now()) {
      setError('This coupon has expired.');
      return;
    }
    if (subtotal < cp.min_bill_amount) {
      setError(`Minimum bill of ${formatINR(cp.min_bill_amount)} required.`);
      return;
    }
    let disc = cp.discount_type === 'percentage' ? (subtotal * cp.value) / 100 : cp.value;
    if (cp.max_discount_amount) disc = Math.min(disc, cp.max_discount_amount);
    setAppliedCoupon({ code: cp.code, discount: Number(disc.toFixed(2)) });
  };

  const handleCheckout = () => {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const inv = createInvoice({
        idempotency_key: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        customer_name_snapshot: customerName.trim() || null,
        customer_phone_snapshot: customerPhone.trim() || null,
        subtotal: subtotalPaise / 100,
        discount_total: discountTotalPaise / 100,
        manual_discount_amount: manualDiscountPaise / 100,
        coupon_code_snapshot: appliedCoupon?.code ?? null,
        coupon_discount_amount: couponDiscountPaise / 100,
        tax_enabled: settings.tax_enabled,
        tax_mode: settings.tax_mode,
        tax_rate: settings.tax_enabled ? settings.tax_percent : 0,
        tax_amount: taxPaise / 100,
        grand_total: grandTotal,
        amount_received: receivedNum,
        change_returned: changeReturned,
        payment_method: paymentMethod,
        notes: notes.trim() || null,
        items: cart,
      });
      setReceipt(inv);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setDiscountValue('');
      setCouponInput('');
      setAppliedCoupon(null);
      setAmountReceived('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* LEFT: Searchable Service Catalogue */}
      <div className="xl:col-span-7 bg-white border border-ink/10 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search service..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-ink/15 focus:outline-none focus:border-gold"
            />
          </div>
          <select
            value={catSlug}
            onChange={(e) => setCatSlug(e.target.value)}
            className="px-3 py-2 text-sm border border-ink/15 bg-white focus:outline-none focus:border-gold"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Active Combos quick-add */}
        {combos.filter((c) => c.is_active && c.available_in_pos).length > 0 && (
          <div className="mb-4">
            <div className="text-[11px] uppercase tracking-wider text-gold-dark font-semibold mb-2">Combos</div>
            <div className="flex flex-wrap gap-2">
              {combos
                .filter((c) => c.is_active && c.available_in_pos)
                .map((cb) => (
                  <button
                    key={cb.id}
                    type="button"
                    onClick={() =>
                      setCart((prev) => [
                        ...prev,
                        {
                          item_type: 'combo',
                          combo_id: cb.id,
                          name_snapshot: cb.name,
                          category_snapshot: 'Combo',
                          quantity: 1,
                          unit_price: cb.selling_price,
                          line_total: cb.selling_price,
                        },
                      ])
                    }
                    className="px-3 py-1.5 text-xs bg-gold/15 border border-gold text-ink hover:bg-gold/25"
                  >
                    {cb.name} — {formatINR(cb.selling_price)}
                  </button>
                ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[62vh] overflow-y-auto pr-1">
          {billableServices.map((svc) => (
            <div key={svc.id} className="border border-ink/10 p-3 hover:border-gold transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-medium text-ink leading-snug">{svc.name}</div>
                  <div className="text-[11px] text-ink/50">{svc.category_name}</div>
                </div>
                {!svc.variants?.length && (
                  <button
                    type="button"
                    disabled={!svc.price_verified}
                    onClick={() => addServiceToCart(svc)}
                    className={`px-2.5 py-1 text-xs font-medium shrink-0 ${
                      svc.price_verified
                        ? 'bg-ink text-white hover:bg-gold-dark'
                        : 'bg-amber-50 text-amber-700 border border-amber-200 cursor-not-allowed'
                    }`}
                  >
                    {svc.price_verified ? formatINR(svc.base_price) : 'Verify Price'}
                  </button>
                )}
              </div>
              {svc.variants && svc.variants.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {svc.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!v.price_verified}
                      onClick={() => addServiceToCart(svc, v)}
                      className={`px-2 py-1 text-[11px] border ${
                        v.price_verified
                          ? 'border-gold/50 hover:bg-ink hover:text-white'
                          : 'border-amber-200 text-amber-700 bg-amber-50 cursor-not-allowed'
                      }`}
                    >
                      {v.name}: {v.price_verified ? formatINR(v.price) : 'Verify'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: Current Bill & Checkout */}
      <div className="xl:col-span-5 bg-white border border-gold/40 p-4 sm:p-5 flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-ivory">
          <div className="flex items-center gap-2 font-editorial text-2xl font-semibold text-ink">
            <ShoppingBag className="w-5 h-5 text-gold-dark" /> Current Bill
          </div>
          <span className="text-xs text-ink/55">{cart.reduce((a, b) => a + b.quantity, 0)} items</span>
        </div>

        {error && <div className="mt-3 p-2.5 text-xs bg-red-50 border border-red-200 text-red-700">{error}</div>}

        <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="py-8 text-center text-sm text-ink/45">Select services to begin billing.</div>
          ) : (
            cart.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 text-sm border-b border-ivory pb-2">
                <div className="min-w-0">
                  <div className="font-medium text-ink truncate">{item.name_snapshot}</div>
                  {item.variant_snapshot && <div className="text-xs text-ink/50">{item.variant_snapshot}</div>}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => updateQty(idx, -1)} className="p-1 border border-ink/15 hover:border-gold">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-medium">{item.quantity}</span>
                  <button type="button" onClick={() => updateQty(idx, 1)} className="p-1 border border-ink/15 hover:border-gold">
                    <Plus className="w-3 h-3" />
                  </button>
                  <span className="w-16 text-right font-semibold text-xs">{formatINR(item.line_total)}</span>
                  <button type="button" onClick={() => updateQty(idx, -item.quantity)} className="p-1 text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Optional Customer Details */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer name (optional)"
            className="px-3 py-2 text-xs border border-ink/15 focus:outline-none focus:border-gold"
          />
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Phone number (optional)"
            className="px-3 py-2 text-xs border border-ink/15 focus:outline-none focus:border-gold"
          />
        </div>

        {/* Discount & Coupon */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'fixed' | 'percentage')}
            className="px-2 py-2 text-xs border border-ink/15 bg-white"
          >
            <option value="fixed">Discount ₹</option>
            <option value="percentage">Discount %</option>
          </select>
          <input
            type="number"
            min="0"
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Value"
            className="col-span-2 px-3 py-2 text-xs border border-ink/15 focus:outline-none focus:border-gold"
          />
        </div>

        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
            placeholder="Coupon code"
            className="flex-1 px-3 py-2 text-xs border border-ink/15 uppercase"
          />
          <button type="button" onClick={handleApplyCoupon} className="px-3 py-2 text-xs border border-gold hover:bg-gold/10">
            Apply
          </button>
        </div>

        {/* Totals */}
        <div className="mt-4 pt-3 border-t border-gold/25 space-y-1.5 text-sm">
          <div className="flex justify-between text-ink/70"><span>Subtotal</span><span>{formatINR(subtotalPaise / 100)}</span></div>
          {discountTotalPaise > 0 && (
            <div className="flex justify-between text-accent-rose">
              <span>Discount {appliedCoupon ? `(${appliedCoupon.code})` : ''}</span>
              <span>-{formatINR(discountTotalPaise / 100)}</span>
            </div>
          )}
          {settings.tax_enabled && settings.tax_percent > 0 && (
            <div className="flex justify-between text-ink/70">
              <span>Tax ({settings.tax_percent}% {settings.tax_mode})</span>
              <span>{formatINR(taxPaise / 100)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold text-ink pt-2 border-t border-ink/10">
            <span>Grand Total</span>
            <span>{formatINR(grandTotal)}</span>
          </div>
        </div>

        {/* Payment */}
        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {(['cash', 'upi', 'card', 'mixed'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPaymentMethod(m)}
              className={`py-2 text-[11px] uppercase tracking-wider border font-medium ${
                paymentMethod === m ? 'bg-ink text-white border-ink' : 'border-ink/15 text-ink/70 hover:border-gold'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={amountReceived}
            onChange={(e) => setAmountReceived(e.target.value)}
            placeholder={`Received (${grandTotal})`}
            className="px-3 py-2 text-xs border border-ink/15"
          />
          <div className="px-3 py-2 text-xs bg-ivory flex items-center justify-between">
            <span className="text-ink/55">Change</span>
            <span className="font-semibold">{formatINR(changeReturned)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={cart.length === 0 || submitting}
          onClick={handleCheckout}
          className="mt-4 w-full py-3.5 bg-ink text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-gold-dark disabled:opacity-40 transition-colors"
        >
          {submitting ? 'Generating...' : `Generate Invoice (${formatINR(grandTotal)})`}
        </button>
      </div>

      {/* Thermal / A4 Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-[80] bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white max-w-md w-full border border-gold p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3 no-print">
              <div className="flex gap-1.5">
                {(['58mm', '80mm', 'a4'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setReceiptWidth(w)}
                    className={`px-2.5 py-1 text-[11px] uppercase border ${
                      receiptWidth === w ? 'bg-ink text-white border-ink' : 'border-ink/20'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setReceipt(null)} className="p-1"><X className="w-4 h-4" /></button>
            </div>

            <div className={`mx-auto border border-dashed border-ink/30 p-4 font-mono text-xs ${receiptWidth === '58mm' ? 'max-w-[230px]' : receiptWidth === '80mm' ? 'max-w-[310px]' : 'w-full'}`}>
              <div className="text-center font-bold text-sm">{settings.business_name}</div>
              <div className="text-center text-[10px] text-ink/60">{settings.tagline}</div>
              <div className="text-center text-[10px]">{settings.phone_primary}</div>
              <div className="border-t border-dashed border-ink/30 my-2" />
              <div>Bill: {receipt.invoice_number}</div>
              <div>Date: {new Date(receipt.billed_at).toLocaleString('en-IN')}</div>
              {receipt.customer_name_snapshot && <div>Cust: {receipt.customer_name_snapshot}</div>}
              <div className="border-t border-dashed border-ink/30 my-2" />
              {receipt.items.map((it, i) => (
                <div key={i} className="flex justify-between gap-2">
                  <span>{it.quantity}x {it.name_snapshot}{it.variant_snapshot ? ` (${it.variant_snapshot})` : ''}</span>
                  <span>{formatINR(it.line_total)}</span>
                </div>
              ))}
              <div className="border-t border-dashed border-ink/30 my-2" />
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(receipt.subtotal)}</span></div>
              {receipt.discount_total > 0 && <div className="flex justify-between"><span>Discount</span><span>-{formatINR(receipt.discount_total)}</span></div>}
              {receipt.tax_enabled && receipt.tax_amount > 0 && <div className="flex justify-between"><span>Tax ({receipt.tax_rate}%)</span><span>{formatINR(receipt.tax_amount)}</span></div>}
              <div className="flex justify-between font-bold text-sm mt-1"><span>TOTAL</span><span>{formatINR(receipt.grand_total)}</span></div>
              <div className="flex justify-between text-[10px] mt-1"><span>Paid ({receipt.payment_method.toUpperCase()})</span><span>{formatINR(receipt.amount_received)}</span></div>
              <div className="border-t border-dashed border-ink/30 my-2" />
              <div className="text-center text-[10px]">{settings.invoice_footer_message}</div>
            </div>

            <div className="mt-4 flex gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-ink text-white text-xs uppercase tracking-wider hover:bg-gold-dark"
              >
                <Printer className="w-4 h-4" /> Browser Print
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="px-4 py-2.5 border border-ink/20 text-xs uppercase"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_CONTENT,
  DEFAULT_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_SERVICES,
} from '../data/brochureCatalog';
import {
  AnimationSequence,
  BusinessSettings,
  ComboOffer,
  CouponOffer,
  CustomerRecord,
  GalleryEntry,
  InvoiceRecord,
  PrinterDevice,
  PromotionalPoster,
  ServiceCategory,
  ServiceItem,
  WebsiteContentState,
} from '../types/salon';
import { fetchAnimationManifest, getAdminToken, setAdminToken } from '../services/api';

interface SalonContextValue {
  settings: BusinessSettings;
  content: WebsiteContentState;
  categories: ServiceCategory[];
  services: ServiceItem[];
  combos: ComboOffer[];
  coupons: CouponOffer[];
  posters: PromotionalPoster[];
  gallery: GalleryEntry[];
  invoices: InvoiceRecord[];
  customers: CustomerRecord[];
  printers: PrinterDevice[];
  animations: AnimationSequence[];
  isAdminAuthed: boolean;
  loginAdmin: (email: string, password: string) => boolean;
  logoutAdmin: () => void;
  updateSettings: (patch: Partial<BusinessSettings>) => void;
  updateContent: (patch: Partial<WebsiteContentState>) => void;
  addService: (svc: Omit<ServiceItem, 'id' | 'slug'>) => void;
  updateService: (id: number, patch: Partial<ServiceItem>) => void;
  archiveService: (id: number) => void;
  addCategory: (cat: Omit<ServiceCategory, 'id' | 'service_count' | 'starting_price'>) => void;
  addCombo: (combo: Omit<ComboOffer, 'id'>) => void;
  toggleCombo: (id: number) => void;
  addCoupon: (coupon: Omit<CouponOffer, 'id' | 'used_count'>) => void;
  toggleCoupon: (id: number) => void;
  addPoster: (poster: Omit<PromotionalPoster, 'id'>) => void;
  togglePoster: (id: number) => void;
  addGalleryItem: (item: Omit<GalleryEntry, 'id'>) => void;
  removeGalleryItem: (id: number) => void;
  createInvoice: (inv: Omit<InvoiceRecord, 'id' | 'invoice_number' | 'billed_at' | 'status' | 'refunded_amount'>) => InvoiceRecord;
  voidInvoice: (id: number, reason: string) => void;
  refundInvoice: (id: number, amount: number) => void;
  addPrinter: (p: Omit<PrinterDevice, 'id' | 'status'>) => void;
  updateAnimationScenes: (seqId: string, scenes: AnimationSequence['scenes']) => void;
}

const SalonContext = createContext<SalonContextValue | null>(null);

const STORAGE_KEY = 'nature_glow_salon_state_v1';

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const persisted = loadPersisted();

  const [settings, setSettings] = useState<BusinessSettings>(persisted?.settings ?? DEFAULT_SETTINGS);
  const [content, setContent] = useState<WebsiteContentState>(persisted?.content ?? DEFAULT_CONTENT);
  const [categories, setCategories] = useState<ServiceCategory[]>(persisted?.categories ?? INITIAL_CATEGORIES);
  const [services, setServices] = useState<ServiceItem[]>(persisted?.services ?? INITIAL_SERVICES);
  const [combos, setCombos] = useState<ComboOffer[]>(persisted?.combos ?? []);
  const [coupons, setCoupons] = useState<CouponOffer[]>(persisted?.coupons ?? []);
  const [posters, setPosters] = useState<PromotionalPoster[]>(persisted?.posters ?? []);
  const [gallery, setGallery] = useState<GalleryEntry[]>(persisted?.gallery ?? []);
  // Real billing starts empty — NO fabricated invoices or customers
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(persisted?.invoices ?? []);
  const [customers, setCustomers] = useState<CustomerRecord[]>(persisted?.customers ?? []);
  const [printers, setPrinters] = useState<PrinterDevice[]>(persisted?.printers ?? []);
  const [animations, setAnimations] = useState<AnimationSequence[]>([]);
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(Boolean(getAdminToken()));

  // Load real generated animation manifest from /animations/manifest.json
  useEffect(() => {
    fetchAnimationManifest()
      .then((m) => {
        const savedScenes = persisted?.customScenes as Record<string, AnimationSequence['scenes']> | undefined;
        setAnimations(
          m.sequences.map((seq) => ({
            ...seq,
            scenes: savedScenes?.[seq.id] ?? seq.scenes,
          }))
        );
      })
      .catch(() => setAnimations([]));
  }, []);

  // Persist changes locally so Admin edits immediately reflect on Public site in dev/preview
  useEffect(() => {
    try {
      const customScenes: Record<string, AnimationSequence['scenes']> = {};
      animations.forEach((a) => {
        customScenes[a.id] = a.scenes;
      });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings,
          content,
          categories,
          services,
          combos,
          coupons,
          posters,
          gallery,
          invoices,
          customers,
          printers,
          customScenes,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [settings, content, categories, services, combos, coupons, posters, gallery, invoices, customers, printers, animations]);

  const loginAdmin = (email: string, password: string): boolean => {
    // Client-side preview auth only; production enforces Laravel Sanctum /api/v1/auth/login
    if (email.trim() && password.length >= 6) {
      setAdminToken('local_session_' + Date.now());
      setIsAdminAuthed(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    setIsAdminAuthed(false);
  };

  const updateSettings = (patch: Partial<BusinessSettings>) => setSettings((s) => ({ ...s, ...patch }));
  const updateContent = (patch: Partial<WebsiteContentState>) => setContent((c) => ({ ...c, ...patch }));

  const addService = (svc: Omit<ServiceItem, 'id' | 'slug'>) => {
    const id = Math.max(0, ...services.map((s) => s.id)) + 1;
    const slug = `${svc.category_slug}-${svc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${id}`;
    setServices((prev) => [...prev, { ...svc, id, slug }]);
  };

  const updateService = (id: number, patch: Partial<ServiceItem>) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const archiveService = (id: number) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, is_active: false, is_published: false } : s)));
  };

  const addCategory = (cat: Omit<ServiceCategory, 'id' | 'service_count' | 'starting_price'>) => {
    const id = Math.max(0, ...categories.map((c) => c.id)) + 1;
    setCategories((prev) => [...prev, { ...cat, id, service_count: 0, starting_price: null }]);
  };

  const addCombo = (combo: Omit<ComboOffer, 'id'>) => {
    setCombos((prev) => [...prev, { ...combo, id: Date.now() }]);
  };
  const toggleCombo = (id: number) => {
    setCombos((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: !c.is_active } : c)));
  };

  const addCoupon = (coupon: Omit<CouponOffer, 'id' | 'used_count'>) => {
    setCoupons((prev) => [...prev, { ...coupon, id: Date.now(), used_count: 0 }]);
  };
  const toggleCoupon = (id: number) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, is_active: !c.is_active } : c)));
  };

  const addPoster = (poster: Omit<PromotionalPoster, 'id'>) => {
    setPosters((prev) => [...prev, { ...poster, id: Date.now() }]);
  };
  const togglePoster = (id: number) => {
    setPosters((prev) => prev.map((p) => (p.id === id ? { ...p, is_active: !p.is_active } : p)));
  };

  const addGalleryItem = (item: Omit<GalleryEntry, 'id'>) => {
    setGallery((prev) => [...prev, { ...item, id: Date.now() }]);
  };
  const removeGalleryItem = (id: number) => {
    setGallery((prev) => prev.filter((g) => g.id !== id));
  };

  const createInvoice: SalonContextValue['createInvoice'] = (inv) => {
    // Idempotency check
    if (inv.idempotency_key) {
      const existing = invoices.find((i) => i.idempotency_key === inv.idempotency_key);
      if (existing) return existing;
    }
    const year = new Date().getFullYear();
    const seq = invoices.length + 1;
    const invoice_number = `${settings.invoice_prefix || 'NG'}-${year}-${String(seq).padStart(6, '0')}`;
    const record: InvoiceRecord = {
      ...inv,
      id: Date.now(),
      invoice_number,
      status: 'completed',
      refunded_amount: 0,
      billed_at: new Date().toISOString(),
    };
    setInvoices((prev) => [record, ...prev]);

    if (inv.coupon_code_snapshot) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.code.toUpperCase() === inv.coupon_code_snapshot?.toUpperCase()
            ? { ...c, used_count: c.used_count + 1 }
            : c
        )
      );
    }

    if (inv.customer_phone_snapshot) {
      const phone = inv.customer_phone_snapshot.replace(/\D+/g, '');
      setCustomers((prev) => {
        const found = prev.find((c) => c.phone === phone);
        if (found) {
          return prev.map((c) =>
            c.phone === phone
              ? {
                  ...c,
                  name: inv.customer_name_snapshot || c.name,
                  visit_count: c.visit_count + 1,
                  total_spent: Number((c.total_spent + inv.grand_total).toFixed(2)),
                  last_visit_at: record.billed_at,
                }
              : c
          );
        }
        return [
          {
            id: Date.now(),
            name: inv.customer_name_snapshot || undefined,
            phone,
            visit_count: 1,
            total_spent: inv.grand_total,
            last_visit_at: record.billed_at,
          },
          ...prev,
        ];
      });
    }
    return record;
  };

  const voidInvoice = (id: number, reason: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: 'voided', void_reason: reason } : inv))
    );
  };

  const refundInvoice = (id: number, amount: number) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        const refunded = Math.min(inv.grand_total, inv.refunded_amount + amount);
        return {
          ...inv,
          refunded_amount: Number(refunded.toFixed(2)),
          status: refunded >= inv.grand_total ? 'refunded' : 'partially_refunded',
        };
      })
    );
  };

  const addPrinter = (p: Omit<PrinterDevice, 'id' | 'status'>) => {
    setPrinters((prev) => {
      const cleaned = p.is_default ? prev.map((x) => ({ ...x, is_default: false })) : prev;
      return [...cleaned, { ...p, id: Date.now(), status: 'offline' }];
    });
  };

  const updateAnimationScenes = (seqId: string, scenes: AnimationSequence['scenes']) => {
    setAnimations((prev) => prev.map((a) => (a.id === seqId ? { ...a, scenes } : a)));
  };

  return (
    <SalonContext.Provider
      value={{
        settings,
        content,
        categories,
        services,
        combos,
        coupons,
        posters,
        gallery,
        invoices,
        customers,
        printers,
        animations,
        isAdminAuthed,
        loginAdmin,
        logoutAdmin,
        updateSettings,
        updateContent,
        addService,
        updateService,
        archiveService,
        addCategory,
        addCombo,
        toggleCombo,
        addCoupon,
        toggleCoupon,
        addPoster,
        togglePoster,
        addGalleryItem,
        removeGalleryItem,
        createInvoice,
        voidInvoice,
        refundInvoice,
        addPrinter,
        updateAnimationScenes,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
}

export function useSalon() {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}

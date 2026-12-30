"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AzaireLogo } from "./AzaireLogo";
import { ThemeToggle } from "./ThemeToggle";
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  ComboOffer,
  FeedbackEntry,
  Fragrance,
  Order,
  OrderStatus,
  StoreDatabase,
  WaitlistEntry,
} from "@/data/azaire";

type AdminTab =
  | "overview"
  | "fragrances"
  | "combos"
  | "orders"
  | "feedback"
  | "waitlist";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Hand-Poured",
  "Dispatched",
  "Delivered",
  "Cancelled",
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  Pending: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  "Hand-Poured": "border-[#d4af6a]/50 bg-[#d4af6a]/15 text-[#ebd09b]",
  Dispatched: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  Delivered: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  Cancelled: "border-red-500/40 bg-red-500/10 text-red-300",
};

const EMPTY_FRAGRANCE_FORM: Omit<Fragrance, "id"> = {
  name: "",
  eyebrow: "ATELIER · UNISEX",
  category: "UNISEX",
  format: "Solid Extrait · 15g",
  price: 549,
  description: "",
  visualType: "tin",
  imageUrl: "",
  monogramLetter: "",
  accentNote: "",
  inStock: true,
  notes: {
    top: "",
    heart: "",
    base: "",
  },
  longevity: "9–11 Hours on skin",
  intensity: "Moderate to Rich Sillage",
};

export function AdminPortal() {
  const [authChecking, setAuthChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [db, setDb] = useState<StoreDatabase | null>(null);
  const [loadingDb, setLoadingDb] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Fragrance modal state
  const [fragranceModalOpen, setFragranceModalOpen] = useState(false);
  const [editingFragranceId, setEditingFragranceId] = useState<string | null>(
    null
  );
  const [fragranceForm, setFragranceForm] = useState<Omit<Fragrance, "id">>(
    EMPTY_FRAGRANCE_FORM
  );

  // Combo modal state
  const [comboModalOpen, setComboModalOpen] = useState(false);
  const [editingComboId, setEditingComboId] = useState<string | null>(null);
  const [comboForm, setComboForm] = useState<Omit<ComboOffer, "id">>({
    name: "",
    pair: "",
    price: 899,
    originalPrice: 998,
    description: "",
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const maxSide = 720;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);

        let dataUrl = canvas.toDataURL("image/webp", 0.85);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        }
        if (dataUrl.length > 350000) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.72);
        }
        setFragranceForm((prev) => ({ ...prev, imageUrl: dataUrl }));
        showToast("Image ready to save");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const fetchAdminData = useCallback(async () => {
    setLoadingDb(true);
    try {
      const res = await fetch("/api/store?scope=admin", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as StoreDatabase;
        setDb(data);
      }
    } finally {
      setLoadingDb(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/store?scope=admin", { cache: "no-store" })
      .then(async (res) => {
        if (res.ok) {
          const data = (await res.json()) as StoreDatabase;
          setAuthenticated(true);
          setDb(data);
        } else {
          setAuthenticated(false);
        }
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecking(false));
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Sign in failed.");
      }
      setAuthenticated(true);
      await fetchAdminData();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setDb(null);
    setEmail("");
    setPassword("");
  };

  // Fragrance CRUD
  const openCreateFragrance = () => {
    setEditingFragranceId(null);
    setFragranceForm(EMPTY_FRAGRANCE_FORM);
    setFragranceModalOpen(true);
  };

  const openEditFragrance = (item: Fragrance) => {
    setEditingFragranceId(item.id);
    setFragranceForm({
      name: item.name,
      eyebrow: item.eyebrow,
      category: item.category,
      format: item.format,
      price: item.price,
      description: item.description,
      visualType: item.visualType,
      imageUrl: item.imageUrl ?? "",
      monogramLetter: item.monogramLetter ?? "",
      accentNote: item.accentNote,
      inStock: item.inStock,
      notes: { ...item.notes },
      longevity: item.longevity,
      intensity: item.intensity,
    });
    setFragranceModalOpen(true);
  };

  const handleSaveFragrance = async (e: FormEvent) => {
    e.preventDefault();
    const url = editingFragranceId
      ? `/api/products/${editingFragranceId}`
      : "/api/products";
    const method = editingFragranceId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fragranceForm),
    });

    if (res.ok) {
      setFragranceModalOpen(false);
      await fetchAdminData();
      showToast(
        editingFragranceId ? "Fragrance updated" : "New fragrance published"
      );
    } else {
      const errData = (await res.json().catch(() => ({}))) as {
        error?: string;
      };
      showToast(errData.error || `Failed (${res.status})`);
    }
  };

  const handleToggleStock = async (item: Fragrance) => {
    const res = await fetch(`/api/products/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !item.inStock }),
    });
    if (res.ok) {
      await fetchAdminData();
      showToast(
        `${item.name} marked ${!item.inStock ? "In Stock" : "Out of Stock"}`
      );
    }
  };

  const handleDeleteFragrance = async (item: Fragrance) => {
    const res = await fetch(`/api/products/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      await fetchAdminData();
      showToast(`${item.name} removed from catalog`);
    }
  };

  // Combos CRUD
  const openCreateCombo = () => {
    setEditingComboId(null);
    setComboForm({
      name: "",
      pair: "",
      price: 899,
      originalPrice: 998,
      description: "",
    });
    setComboModalOpen(true);
  };

  const openEditCombo = (combo: ComboOffer) => {
    setEditingComboId(combo.id);
    setComboForm({
      name: combo.name,
      pair: combo.pair,
      price: combo.price,
      originalPrice: combo.originalPrice,
      description: combo.description,
    });
    setComboModalOpen(true);
  };

  const handleSaveCombo = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/combos", {
      method: editingComboId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingComboId ? { id: editingComboId, ...comboForm } : comboForm
      ),
    });
    if (res.ok) {
      setComboModalOpen(false);
      await fetchAdminData();
      showToast(editingComboId ? "Combo updated" : "New combo created");
    }
  };

  const handleDeleteCombo = async (id: string) => {
    const res = await fetch(`/api/combos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchAdminData();
      showToast("Combo removed");
    }
  };

  // Order Status
  const handleOrderStatus = async (order: Order, status: OrderStatus) => {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status }),
    });
    if (res.ok) {
      await fetchAdminData();
      showToast(`Order ${order.id} updated to ${status}`);
    }
  };

  // Feedback Moderation
  const handleToggleFeedback = async (entry: FeedbackEntry) => {
    const res = await fetch("/api/feedback", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entry.id, approved: !entry.approved }),
    });
    if (res.ok) {
      await fetchAdminData();
      showToast(
        !entry.approved ? "Review approved for storefront" : "Review hidden"
      );
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    const res = await fetch(`/api/feedback?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await fetchAdminData();
      showToast("Review deleted");
    }
  };

  // Waitlist
  const handleDeleteWaitlist = async (entry: WaitlistEntry) => {
    const res = await fetch(
      `/api/waitlist?id=${encodeURIComponent(entry.id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await fetchAdminData();
      showToast(`Removed ${entry.email} from waitlist`);
    }
  };

  const handleCopyWaitlist = async () => {
    if (!db?.waitlist.length) return;
    const emails = db.waitlist.map((w) => w.email).join(", ");
    await navigator.clipboard.writeText(emails);
    showToast("Waitlist emails copied to clipboard");
  };

  // Derived Metrics
  const stats = useMemo(() => {
    if (!db) {
      return { revenue: 0, ordersCount: 0, pendingOrders: 0, activeScents: 0 };
    }
    const revenue = db.orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = db.orders.filter(
      (o) => o.status === "Pending" || o.status === "Hand-Poured"
    ).length;
    const activeScents = db.fragrances.filter((f) => f.inStock).length;
    return {
      revenue,
      ordersCount: db.orders.length,
      pendingOrders,
      activeScents,
    };
  }, [db]);

  if (authChecking) {
    return (
      <div className="flex min-h-screen flex-col bg-[#080706] text-[#f4eee4] lg:flex-row">
        <aside className="w-full border-b border-[#d4af6a]/15 bg-[#0c0a08] p-5 lg:w-64 lg:border-b-0 lg:border-r">
          <div className="az-skeleton h-9 w-36 rounded-sm" />
          <div className="mt-8 space-y-2.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="az-skeleton h-9 w-full rounded-sm" />
            ))}
          </div>
        </aside>
        <main className="flex-1 p-5 sm:p-8">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="az-skeleton h-12 w-64 rounded-sm" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="az-skeleton h-28 w-full rounded-sm" />
              ))}
            </div>
            <div className="az-skeleton h-64 w-full rounded-sm" />
          </div>
        </main>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#080706] px-4 py-12 text-[#f4eee4]">
        <div className="ambient-gold-glow pointer-events-none fixed inset-x-0 top-0 h-[420px]" />
        <div className="relative z-10 w-full max-w-md border border-[#d4af6a]/25 bg-[#100e0c] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-14 w-14 overflow-hidden rounded-full">
              <AzaireLogo variant="compact" className="h-full w-full" />
            </div>
            <p className="mt-4 text-[10px] uppercase tracking-[0.32em] text-[#d4af6a]">
              HOUSE OF AZAIRE
            </p>
            <h1 className="mt-1 font-serif text-3xl text-[#f4eee4]">
              Atelier Admin Portal
            </h1>
            <p className="mt-2 text-xs text-[#9e9485]">
              Sign in to manage fragrances, duos, orders, and collector reviews.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            {authError && (
              <div className="border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-300">
                {authError}
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                Atelier Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@azaireperfume.com"
                className="mt-1.5 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] focus:border-[#d4af6a] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                Passkey
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                className="mt-1.5 w-full border border-[#d4af6a]/25 bg-[#080706] px-3.5 py-2.5 text-xs text-[#f4eee4] focus:border-[#d4af6a] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="flex w-full items-center justify-center gap-2 bg-[#d4af6a] py-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#080706] transition-colors hover:bg-[#ebd09b] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{signingIn ? "AUTHENTICATING..." : "ENTER ATELIER"}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#d4af6a]/15 pt-4 text-center">
            <Link
              href="/"
              className="text-[10px] uppercase tracking-[0.22em] text-[#9e9485] hover:text-[#ebd09b]"
            >
              ← Return to AZAIRE Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "fragrances",
      label: "Fragrances",
      icon: Sparkles,
      badge: db?.fragrances.length,
    },
    {
      id: "combos",
      label: "Signature Combos",
      icon: Package,
      badge: db?.combos.length,
    },
    {
      id: "orders",
      label: "Orders",
      icon: ShoppingBag,
      badge: stats.pendingOrders || undefined,
    },
    {
      id: "feedback",
      label: "Guestbook",
      icon: MessageSquare,
      badge: db?.feedback.length,
    },
    {
      id: "waitlist",
      label: "Liquid Waitlist",
      icon: Mail,
      badge: db?.waitlist.length,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#080706] text-[#f4eee4] lg:flex-row">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 border border-[#d4af6a]/50 bg-[#141210] px-4 py-3 text-xs text-[#ebd09b] shadow-2xl">
          <Check className="h-3.5 w-3.5 text-[#d4af6a]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className="flex w-full flex-col justify-between border-b border-[#d4af6a]/15 bg-[#0c0a08] p-5 lg:w-64 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between lg:justify-start lg:gap-3">
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 overflow-hidden rounded-full">
                <AzaireLogo variant="compact" className="h-full w-full" />
              </div>
              <div>
                <p className="font-serif text-lg tracking-[0.18em] text-[#ebd09b]">
                  AZAIRE
                </p>
                <p className="text-[9px] uppercase tracking-[0.24em] text-[#9e9485]">
                  ATELIER ADMIN
                </p>
              </div>
            </div>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-[#d4af6a]/30 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#ebd09b] lg:hidden"
            >
              <span>Store</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>

          <nav className="mt-6 flex flex-wrap gap-1.5 lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-sm px-3 py-2.5 text-left text-xs transition-colors ${
                    active
                      ? "border border-[#d4af6a]/40 bg-[#d4af6a]/15 text-[#ebd09b]"
                      : "border border-transparent text-[#9e9485] hover:bg-[#141210] hover:text-[#f4eee4]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#d4af6a]" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="rounded-sm bg-[#1a1713] px-1.5 py-0.5 text-[10px] text-[#d4af6a]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 hidden space-y-2 border-t border-[#d4af6a]/15 pt-4 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center justify-between border border-[#d4af6a]/30 px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#ebd09b] transition-colors hover:bg-[#d4af6a]/10"
          >
            <span>Open Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#9e9485] transition-colors hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="mx-auto max-w-6xl">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d4af6a]/15 pb-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#d4af6a]">
                AZAIRE MANAGEMENT CONSOLE
              </p>
              <h1 className="mt-1 font-serif text-3xl text-[#f4eee4]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => void fetchAdminData()}
                className="inline-flex items-center gap-2 border border-[#d4af6a]/25 bg-[#100e0c] px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#9e9485] hover:border-[#d4af6a]/50 hover:text-[#ebd09b]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingDb ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>

              {activeTab === "fragrances" && (
                <button
                  type="button"
                  onClick={openCreateFragrance}
                  className="inline-flex items-center gap-2 bg-[#d4af6a] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#080706] hover:bg-[#ebd09b]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Fragrance</span>
                </button>
              )}

              {activeTab === "combos" && (
                <button
                  type="button"
                  onClick={openCreateCombo}
                  className="inline-flex items-center gap-2 bg-[#d4af6a] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#080706] hover:bg-[#ebd09b]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Combo</span>
                </button>
              )}
            </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="mt-8 space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-[#d4af6a]/20 bg-[#100e0c] p-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                    GROSS REVENUE
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#ebd09b]">
                    ₹{stats.revenue.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="border border-[#d4af6a]/20 bg-[#100e0c] p-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                    TOTAL ORDERS
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#f4eee4]">
                    {stats.ordersCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#d4af6a]">
                    {stats.pendingOrders} awaiting dispatch
                  </p>
                </div>
                <div className="border border-[#d4af6a]/20 bg-[#100e0c] p-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                    ACTIVE EXTRAITS
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#f4eee4]">
                    {stats.activeScents} / {db?.fragrances.length ?? 0}
                  </p>
                </div>
                <div className="border border-[#d4af6a]/20 bg-[#100e0c] p-5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#9e9485]">
                    LIQUID WAITLIST
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#f4eee4]">
                    {db?.waitlist.length ?? 0}
                  </p>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="border border-[#d4af6a]/20 bg-[#100e0c] p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl text-[#ebd09b]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-[10px] uppercase tracking-[0.2em] text-[#9e9485] hover:text-[#ebd09b]"
                  >
                    Manage All →
                  </button>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#d4af6a]/15 text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                      <tr>
                        <th className="py-3 pr-4">Order</th>
                        <th className="py-3 pr-4">Customer</th>
                        <th className="py-3 pr-4">Items</th>
                        <th className="py-3 pr-4">Total</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#d4af6a]/10">
                      {(db?.orders ?? []).slice(0, 5).map((order) => (
                        <tr key={order.id}>
                          <td className="py-3.5 pr-4 font-medium text-[#ebd09b]">
                            {order.id}
                          </td>
                          <td className="py-3.5 pr-4">{order.customerName}</td>
                          <td className="py-3.5 pr-4 text-[#9e9485]">
                            {order.items
                              .map((i) => `${i.name} ×${i.quantity}`)
                              .join(", ")}
                          </td>
                          <td className="py-3.5 pr-4">₹{order.total}</td>
                          <td className="py-3.5">
                            <span
                              className={`inline-block border px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] ${STATUS_STYLES[order.status]}`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FRAGRANCES TAB */}
          {activeTab === "fragrances" && (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {(db?.fragrances ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between border border-[#d4af6a]/20 bg-[#100e0c] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.25em] text-[#d4af6a]">
                          {item.eyebrow}
                        </p>
                        <h3 className="mt-1 font-serif text-2xl text-[#f4eee4]">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#9e9485]">
                          {item.format} · ₹{item.price}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleStock(item)}
                        className={`border px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] ${
                          item.inStock
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-red-500/40 bg-red-500/10 text-red-300"
                        }`}
                      >
                        {item.inStock ? "In Stock" : "Out of Stock"}
                      </button>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#9e9485]">
                      {item.description}
                    </p>
                    <p className="mt-2 text-[11px] text-[#9e9485]">
                      <strong className="text-[#ebd09b]">Notes:</strong>{" "}
                      {item.notes.top} / {item.notes.heart} / {item.notes.base}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-t border-[#d4af6a]/10 pt-4">
                    <button
                      type="button"
                      onClick={() => openEditFragrance(item)}
                      className="inline-flex items-center gap-1.5 border border-[#d4af6a]/35 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#ebd09b] hover:bg-[#d4af6a] hover:text-[#080706]"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFragrance(item)}
                      className="inline-flex items-center gap-1.5 border border-red-500/30 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-red-300 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* COMBOS TAB */}
          {activeTab === "combos" && (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {(db?.combos ?? []).map((combo) => (
                <div
                  key={combo.id}
                  className="flex flex-col justify-between border border-[#d4af6a]/20 bg-[#100e0c] p-5"
                >
                  <div>
                    <h3 className="font-serif text-2xl text-[#f4eee4]">
                      {combo.name}
                    </h3>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                      {combo.pair}
                    </p>
                    <p className="mt-3 font-serif text-xl text-[#ebd09b]">
                      ₹{combo.price}{" "}
                      <span className="text-xs text-[#9e9485] line-through">
                        ₹{combo.originalPrice}
                      </span>
                    </p>
                    <p className="mt-2 text-xs text-[#9e9485]">
                      {combo.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-t border-[#d4af6a]/10 pt-4">
                    <button
                      type="button"
                      onClick={() => openEditCombo(combo)}
                      className="inline-flex items-center gap-1.5 border border-[#d4af6a]/35 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#ebd09b] hover:bg-[#d4af6a] hover:text-[#080706]"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCombo(combo.id)}
                      className="inline-flex items-center gap-1.5 border border-red-500/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-red-300 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === "orders" && (
            <div className="mt-8 space-y-4">
              {(db?.orders ?? []).map((order) => (
                <div
                  key={order.id}
                  className="border border-[#d4af6a]/20 bg-[#100e0c] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-serif text-xl text-[#ebd09b]">
                          {order.id}
                        </span>
                        <span
                          className={`border px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] ${STATUS_STYLES[order.status]}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#f4eee4]">
                        {order.customerName} ·{" "}
                        <span className="text-[#9e9485]">
                          {order.customerEmail} · {order.customerPhone}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[#9e9485]">
                        {order.shippingAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="font-serif text-2xl text-[#ebd09b]">
                        ₹{order.total.toLocaleString("en-IN")}
                      </span>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleOrderStatus(
                            order,
                            e.target.value as OrderStatus
                          )
                        }
                        className="border border-[#d4af6a]/30 bg-[#080706] px-3 py-1.5 text-xs text-[#f4eee4] focus:border-[#d4af6a] focus:outline-none"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#d4af6a]/10 pt-3">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                      Items
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-[#f4eee4]/90">
                      {order.items.map((item, idx) => (
                        <li key={`${order.id}-${item.id}-${idx}`}>
                          {item.name} ({item.subtitle}) × {item.quantity} — ₹
                          {item.price * item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* FEEDBACK TAB */}
          {activeTab === "feedback" && (
            <div className="mt-8 space-y-4">
              {(db?.feedback ?? []).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-4 border border-[#d4af6a]/20 bg-[#100e0c] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em]">
                      <span className="text-[#d4af6a]">{entry.rating}</span>
                      <span className="text-[#9e9485]">• {entry.date}</span>
                      <span
                        className={
                          entry.approved ? "text-emerald-300" : "text-amber-300"
                        }
                      >
                        {entry.approved ? "Visible on Storefront" : "Hidden"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-[#f4eee4]">
                      &ldquo;{entry.message}&rdquo;
                    </p>
                    <p className="mt-1 text-[11px] text-[#9e9485]">
                      — {entry.name}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleToggleFeedback(entry)}
                      className="inline-flex items-center gap-1.5 border border-[#d4af6a]/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#ebd09b] hover:bg-[#d4af6a]/15"
                    >
                      {entry.approved ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>Approve</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFeedback(entry.id)}
                      className="inline-flex items-center gap-1.5 border border-red-500/30 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-red-300 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* WAITLIST TAB */}
          {activeTab === "waitlist" && (
            <div className="mt-8 border border-[#d4af6a]/20 bg-[#100e0c] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-xl text-[#ebd09b]">
                    Liquid Perfume Early-Access Waitlist
                  </h2>
                  <p className="text-xs text-[#9e9485]">
                    Subscribers requesting launch notification.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyWaitlist()}
                  className="inline-flex items-center gap-2 border border-[#d4af6a]/35 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#ebd09b] hover:bg-[#d4af6a]/15"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy All Emails</span>
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#d4af6a]/15 text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    <tr>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">Preferred Size</th>
                      <th className="py-3 pr-4">Joined</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#d4af6a]/10">
                    {(db?.waitlist ?? []).map((entry) => (
                      <tr key={entry.id}>
                        <td className="py-3 pr-4 text-[#f4eee4]">
                          {entry.email}
                        </td>
                        <td className="py-3 pr-4 text-[#d4af6a]">
                          {entry.preferredSize}
                        </td>
                        <td className="py-3 pr-4 text-[#9e9485]">
                          {entry.createdAt.slice(0, 10)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteWaitlist(entry)}
                            className="text-[10px] uppercase tracking-[0.18em] text-red-300 hover:underline"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* FRAGRANCE MODAL */}
      {fragranceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#d4af6a]/35 bg-[#100e0c] p-6">
            <div className="flex items-center justify-between border-b border-[#d4af6a]/15 pb-3">
              <h2 className="font-serif text-2xl text-[#ebd09b]">
                {editingFragranceId ? "Edit Fragrance" : "Add New Fragrance"}
              </h2>
              <button
                type="button"
                onClick={() => setFragranceModalOpen(false)}
                className="text-[#9e9485] hover:text-[#ebd09b]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFragrance} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fragranceForm.name}
                    onChange={(e) =>
                      setFragranceForm({ ...fragranceForm, name: e.target.value })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Category
                  </label>
                  <select
                    value={fragranceForm.category}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        category: e.target.value as Fragrance["category"],
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  >
                    <option value="FOR HER">FOR HER</option>
                    <option value="FOR HIM">FOR HIM</option>
                    <option value="UNISEX">UNISEX</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={fragranceForm.price}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        price: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Format
                  </label>
                  <input
                    type="text"
                    required
                    value={fragranceForm.format}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        format: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Eyebrow Label
                  </label>
                  <input
                    type="text"
                    value={fragranceForm.eyebrow}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        eyebrow: e.target.value,
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Card Visual Style
                  </label>
                  <select
                    value={fragranceForm.visualType}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        visualType: e.target.value as "tin" | "monogram",
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  >
                    <option value="tin">Obsidian &amp; Gold Tin</option>
                    <option value="monogram">Gold Monogram</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Product Image (Upload or URL — Optional)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 border border-[#d4af6a]/45 bg-[#141210] px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#ebd09b] transition-colors hover:bg-[#d4af6a] hover:text-[#080706]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileSelect}
                      className="hidden"
                    />
                  </label>
                  {fragranceForm.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setFragranceForm({ ...fragranceForm, imageUrl: "" })
                      }
                      className="border border-red-500/35 px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-red-300 hover:bg-red-500/15"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                {fragranceForm.imageUrl && (
                  <div className="mt-2 flex items-center gap-3 border border-[#d4af6a]/20 bg-[#080706] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={fragranceForm.imageUrl}
                      alt="Preview"
                      className="h-14 w-14 rounded-sm object-contain"
                    />
                    <span className="truncate text-[11px] text-[#9e9485]">
                      {fragranceForm.imageUrl.startsWith("data:")
                        ? "Uploaded photo ready"
                        : fragranceForm.imageUrl}
                    </span>
                  </div>
                )}

                <input
                  type="text"
                  value={
                    fragranceForm.imageUrl?.startsWith("data:")
                      ? ""
                      : fragranceForm.imageUrl ?? ""
                  }
                  onChange={(e) =>
                    setFragranceForm({
                      ...fragranceForm,
                      imageUrl: e.target.value,
                    })
                  }
                  placeholder="Or paste image URL (/images/products/shafaa.webp or https://...)"
                  className="w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={fragranceForm.description}
                  onChange={(e) =>
                    setFragranceForm({
                      ...fragranceForm,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Top Notes
                  </label>
                  <input
                    type="text"
                    value={fragranceForm.notes.top}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        notes: { ...fragranceForm.notes, top: e.target.value },
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Heart Notes
                  </label>
                  <input
                    type="text"
                    value={fragranceForm.notes.heart}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        notes: { ...fragranceForm.notes, heart: e.target.value },
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Base Notes
                  </label>
                  <input
                    type="text"
                    value={fragranceForm.notes.base}
                    onChange={(e) =>
                      setFragranceForm({
                        ...fragranceForm,
                        notes: { ...fragranceForm.notes, base: e.target.value },
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFragranceModalOpen(false)}
                  className="border border-[#d4af6a]/30 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#9e9485]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#d4af6a] px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#080706]"
                >
                  {editingFragranceId ? "Save Changes" : "Create Fragrance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMBO MODAL */}
      {comboModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-[#d4af6a]/35 bg-[#100e0c] p-6">
            <div className="flex items-center justify-between border-b border-[#d4af6a]/15 pb-3">
              <h2 className="font-serif text-2xl text-[#ebd09b]">
                {editingComboId ? "Edit Combo" : "Add Signature Combo"}
              </h2>
              <button
                type="button"
                onClick={() => setComboModalOpen(false)}
                className="text-[#9e9485] hover:text-[#ebd09b]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCombo} className="mt-5 space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Combo Title
                </label>
                <input
                  type="text"
                  required
                  value={comboForm.name}
                  onChange={(e) =>
                    setComboForm({ ...comboForm, name: e.target.value })
                  }
                  placeholder="e.g. Shafaa + Velouré"
                  className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Pairing Subtitle
                </label>
                <input
                  type="text"
                  required
                  value={comboForm.pair}
                  onChange={(e) =>
                    setComboForm({ ...comboForm, pair: e.target.value })
                  }
                  placeholder="For Her & For Him · 2 × 15g"
                  className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Bundle Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={comboForm.price}
                    onChange={(e) =>
                      setComboForm({
                        ...comboForm,
                        price: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={comboForm.originalPrice}
                    onChange={(e) =>
                      setComboForm({
                        ...comboForm,
                        originalPrice: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#9e9485]">
                  Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={comboForm.description}
                  onChange={(e) =>
                    setComboForm({ ...comboForm, description: e.target.value })
                  }
                  className="mt-1 w-full border border-[#d4af6a]/25 bg-[#080706] px-3 py-2 text-xs text-[#f4eee4]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setComboModalOpen(false)}
                  className="border border-[#d4af6a]/30 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#9e9485]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#d4af6a] px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#080706]"
                >
                  {editingComboId ? "Save Combo" : "Create Combo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

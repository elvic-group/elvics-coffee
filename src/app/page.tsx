"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { SignInButton, useUser } from "@clerk/nextjs";
import { motion, useInView } from "framer-motion";
import {
  Coffee,
  MapPin,
  ArrowRight,
  CheckCircle,
  CreditCard,
  Smartphone,
  Wallet,
  Globe,
  Shield,
  Clock,
  Users,
  ShoppingBag,
  TrendingUp,
  BarChart3,
  Star,
  Zap,
  MessageSquare,
  Bell,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS, getCountryConfig } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { AnimatedGradientText, MagicCard, ShimmerButton, Aurora } from "@/components/magic";

const COUNTRY_FLAGS: Record<CountryCode, string> = { CD: "🇨🇩", NO: "🇳🇴" };

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);
  const countryConfig = getCountryConfig(selectedCountry);

  return (
    <div className="min-h-screen bg-[#FEFCF9] font-sans text-espresso-900">
      {/* ──────────────── NAVIGATION ──────────────── */}
      <nav className="fixed inset-x-0 top-0 z-50 bg-espresso-950/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Coffee className="h-5 w-5 text-amber-400" />
            <span className="text-base font-bold tracking-tight text-white">Elvic's</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 sm:flex">
              <Globe className="h-3 w-3 text-amber-400/70" />
              <span className="text-xs text-amber-100/90">{countryConfig.name}</span>
            </div>
            {isSignedIn ? (
              <button
                onClick={() => router.push("/dashboard")}
                className="rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-espresso-900 transition hover:bg-amber-400"
              >
                Dashboard
              </button>
            ) : (
              <SignInButton mode="modal">
                <button className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/20">
                  Sign In
                </button>
              </SignInButton>
            )}
          </div>
        </div>
      </nav>

      {/* ──────────────── 1. HERO ──────────────── */}
      <section className="relative overflow-hidden bg-gradient-hero pb-16 pt-20 sm:pb-24 sm:pt-28 lg:pb-32 lg:pt-36">
        {/* Ambient glow orbs */}
        <div className="absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full bg-amber-500/[0.06] blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-[400px] w-[400px] rounded-full bg-caramel-500/[0.06] blur-[100px]" />
        <div className="absolute right-1/3 top-1/2 h-[200px] w-[200px] rounded-full bg-amber-400/[0.04] blur-[60px]" />

        {/* Subtle dot pattern overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,black_60%,transparent_100%)]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            {/* Launch badge */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/[0.06] px-4 py-1.5 text-sm text-amber-200/90 backdrop-blur-sm"
            >
              {COUNTRY_FLAGS["NO"]}
              <span className="text-white/20">+</span>
              {COUNTRY_FLAGS["CD"]}
              <span className="ml-1 text-amber-200/70">Now in Norway & DR Congo</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-8xl"
            >
              Coffee that moves
              <br />
              <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-caramel-400 bg-clip-text text-transparent">
                with the city
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 max-w-2xl mx-auto text-base leading-relaxed text-amber-100/60 sm:text-lg lg:text-xl"
            >
              A mobile café platform for backpack baristas, live orders, and local payments in Norway and DR Congo.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <ShimmerButton
                onClick={() => router.push("/menu")}
                className="w-full sm:w-auto"
              >
                Order Coffee <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </ShimmerButton>
              <button
                onClick={() => router.push("/sign-up")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all hover:border-white/25 hover:bg-white/[0.08] active:scale-[0.98] sm:w-auto"
              >
                Become a Barista
                <Coffee className="h-5 w-5" />
              </button>
            </motion.div>

            {/* Trust signals */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-10 flex flex-wrap items-center justify-center gap-3"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-amber-100/50">
                <Shield className="h-3 w-3 text-amber-400/60" /> Stripe
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-amber-100/50">
                <Wallet className="h-3 w-3 text-amber-400/60" /> Vipps
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-amber-100/50">
                <Smartphone className="h-3 w-3 text-amber-400/60" /> pawaPay
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-amber-100/50">
                <Globe className="h-3 w-3 text-amber-400/60" /> 2 Countries
              </span>
            </motion.div>
          </div>

          {/* Product mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto mt-16 max-w-3xl sm:mt-20 lg:mt-24"
          >
            {/* Floating card - top left */}
            <div className="absolute -left-4 top-0 z-10 hidden animate-float rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-xl sm:block lg:-left-12 lg:top-8">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/20">
                  <MapPin className="h-4 w-4 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Barista Nearby</div>
                  <div className="text-[10px] text-amber-200/50">3 available now</div>
                </div>
              </div>
            </div>

            {/* Floating card - top right */}
            <div className="absolute -right-4 top-4 z-10 hidden animate-float rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-xl sm:block lg:-right-8 lg:top-12" style={{ animationDelay: "1.5s" }}>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500/20">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Payment Done</div>
                  <div className="text-[10px] text-amber-200/50">via {selectedCountry === "NO" ? "Vipps" : "pawaPay"}</div>
                </div>
              </div>
            </div>

            {/* Main mockup card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.04] p-5 backdrop-blur-sm shadow-2xl shadow-black/30 sm:p-8">
              {/* Phone frame wrapper */}
              <div className="mx-auto max-w-[320px] overflow-hidden rounded-[2rem] border-2 border-espresso-800 bg-espresso-950 shadow-2xl">
                {/* Notch */}
                <div className="flex h-7 items-center justify-center bg-espresso-950">
                  <div className="h-1.5 w-20 rounded-full bg-espresso-700" />
                </div>
                {/* Screen content */}
                <div className="bg-[#FEFCF9] p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-espresso-900">Elvic's Coffee</div>
                      <div className="text-[10px] text-stone-400">{selectedCountry === "NO" ? "Oslo" : "Kinshasa"}</div>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100">
                      <ShoppingBag className="h-4 w-4 text-amber-700" />
                    </div>
                  </div>
                  {/* App cards */}
                  <div className="space-y-2">
                    {[
                      { name: "Cappuccino", price: selectedCountry === "NO" ? "55 kr" : "2 500 FC", img: "☕" },
                      { name: "Latte", price: selectedCountry === "NO" ? "58 kr" : "2 800 FC", img: "☕" },
                      { name: "Croissant", price: selectedCountry === "NO" ? "35 kr" : "1 200 FC", img: "🥐" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-xl border border-amber-100 bg-white p-2.5 shadow-sm">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-lg">
                          {item.img}
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-espresso-900">{item.name}</div>
                          <div className="text-[10px] text-stone-400">{item.price}</div>
                        </div>
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso-600 text-white text-sm leading-none">+</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Floating card - bottom */}
            <div className="absolute -bottom-3 left-1/2 z-10 hidden -translate-x-1/2 animate-float rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-2.5 backdrop-blur-xl sm:block" style={{ animationDelay: "0.8s" }}>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-xs font-medium text-white">Live orders</span>
                </div>
                <div className="h-3 w-px bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-xs font-medium text-white">Secure payment</span>
                </div>
                <div className="h-3 w-px bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-xs font-medium text-white">Nearby pickup</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ──────────────── 2. PRODUCT EXPERIENCE ──────────────── */}
      <section className="relative border-b border-amber-100/50 bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-amber-100 px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
              How It Works
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Your coffee,
              <span className="text-caramel-600"> your way</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-500 sm:text-lg">
              Three steps from craving to cup. No café lines, no waiting.
            </p>
          </FadeIn>

          <div className="mt-14 grid gap-8 sm:grid-cols-3">
            {[
              {
                step: "01",
                icon: <MapPin className="h-6 w-6" />,
                title: "Find a mobile barista",
                desc: "Open the map and see active backpack baristas nearby with real-time availability.",
                highlight: "Live map view",
              },
              {
                step: "02",
                icon: <CreditCard className="h-6 w-6" />,
                title: "Order & pay locally",
                desc: "Choose your coffee and pay with Stripe, Vipps, or PawaPay — whatever works in your country.",
                highlight: "Local payments",
              },
              {
                step: "03",
                icon: <Coffee className="h-6 w-6" />,
                title: "Pick up fresh coffee",
                desc: "Your barista prepares your order on the spot. Track status and pick up in minutes.",
                highlight: "Fast pickup",
              },
            ].map((item, idx) => (
              <MagicCard key={item.step} className="group p-8" spotlight>
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 transition-colors group-hover:bg-amber-600 group-hover:text-white">
                  {item.icon}
                </div>
                <div className="mb-1 text-xs font-bold uppercase tracking-widest text-amber-400">
                  {item.highlight}
                </div>
                <h3 className="text-xl font-bold text-espresso-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-500">{item.desc}</p>
                <div className="absolute -bottom-4 -right-4 text-[8rem] font-black text-amber-50 select-none transition-colors group-hover:text-amber-100">
                  {item.step}
                </div>
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────── 3. DASHBOARD PREVIEW ──────────────── */}
      <section className="relative bg-espresso-950 py-16 sm:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-espresso-950 via-espresso-950 to-[#1a0f0a]" />
        {/* Glow */}
        <div className="absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-amber-500/[0.03] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full border border-amber-500/20 bg-amber-500/[0.06] px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Dashboard Preview
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Built for
              <span className="text-amber-400"> everyone</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-amber-100/40 sm:text-lg">
              Baristas manage orders, admins track revenue. One platform, two views.
            </p>
          </FadeIn>

          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            {/* Barista Dashboard */}
            <FadeIn delay={0.1}>
              <div className="overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm">
                <div className="flex items-center gap-2 border-b border-white/[0.04] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-400" />
                    <div className="h-2 w-2 rounded-full bg-amber-400" />
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                  </div>
                  <span className="ml-3 text-[11px] text-amber-100/30">Barista Dashboard</span>
                </div>
                <div className="p-5">
                  {/* Status toggle */}
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-white">Today's Overview</div>
                      <div className="text-xs text-amber-100/30">Wednesday, 08:42</div>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-1.5">
                      <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-xs font-semibold text-green-400">Online</span>
                    </div>
                  </div>
                  {/* Stats */}
                  <div className="mb-5 grid grid-cols-3 gap-3">
                    {[
                      { label: "Orders", value: "12", icon: <ShoppingBag className="h-4 w-4" /> },
                      { label: "Revenue", value: selectedCountry === "NO" ? "680 kr" : "34 000 FC", icon: <TrendingUp className="h-4 w-4" /> },
                      { label: "Rating", value: "4.9", icon: <Star className="h-4 w-4" /> },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl bg-white/[0.03] p-3 text-center">
                        <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/10 text-amber-400">
                          {stat.icon}
                        </div>
                        <div className="text-base font-bold text-white">{stat.value}</div>
                        <div className="text-[10px] text-amber-100/30">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                  {/* Active orders */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-amber-100/30">ACTIVE ORDERS</div>
                    {[
                      { name: "Cappuccino", status: "Preparing", color: "bg-amber-500/10 text-amber-400" },
                      { name: "Latte x2", status: "New", color: "bg-blue-500/10 text-blue-400" },
                    ].map((o, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl bg-white/[0.02] px-4 py-3">
                        <div>
                          <div className="text-sm font-semibold text-white">{o.name}</div>
                          <div className="text-[10px] text-amber-100/20">Order #{1041 + i}</div>
                        </div>
                        <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${o.color}`}>{o.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Admin Dashboard */}
            <FadeIn delay={0.2}>
              <div className="overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm">
                <div className="flex items-center gap-2 border-b border-white/[0.04] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-400" />
                    <div className="h-2 w-2 rounded-full bg-amber-400" />
                    <div className="h-2 w-2 rounded-full bg-green-400" />
                  </div>
                  <span className="ml-3 text-[11px] text-amber-100/30">Admin Dashboard</span>
                  <div className="ml-auto flex gap-2">
                    <span className="rounded-full bg-white/[0.04] px-3 py-0.5 text-[10px] text-amber-100/50">🇳🇴 NO</span>
                    <span className="rounded-full bg-white/[0.04] px-3 py-0.5 text-[10px] text-amber-100/50">🇨🇩 CD</span>
                  </div>
                </div>
                <div className="p-5">
                  {/* Revenue cards */}
                  <div className="mb-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/[0.03] p-4">
                      <div className="text-[10px] text-amber-100/30">Norway Revenue</div>
                      <div className="mt-1 text-lg font-bold text-white">12,450 kr</div>
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-green-400">
                        <TrendingUp className="h-3 w-3" /> +8%
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] p-4">
                      <div className="text-[10px] text-amber-100/30">DR Congo Revenue</div>
                      <div className="mt-1 text-lg font-bold text-white">89,200 FC</div>
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-green-400">
                        <TrendingUp className="h-3 w-3" /> +17%
                      </div>
                    </div>
                  </div>
                  {/* Orders table preview */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-amber-100/30">RECENT ORDERS</div>
                    <div className="rounded-xl bg-white/[0.02]">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-[10px] text-amber-100/20">
                            <th className="px-3 py-2 font-medium">Order</th>
                            <th className="px-3 py-2 font-medium">Amount</th>
                            <th className="px-3 py-2 font-medium">Country</th>
                            <th className="px-3 py-2 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="text-xs">
                          {[
                            { id: "#1042", amt: "285 kr", country: "🇳🇴", status: "Paid", color: "text-green-400" },
                            { id: "#1041", amt: "4 000 FC", country: "🇨🇩", status: "Processing", color: "text-amber-400" },
                            { id: "#1040", amt: "195 kr", country: "🇳🇴", status: "Paid", color: "text-green-400" },
                          ].map((r) => (
                            <tr key={r.id} className="border-t border-white/[0.02]">
                              <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-white">{r.id}</td>
                              <td className="px-3 py-2.5 text-amber-100/50">{r.amt}</td>
                              <td className="px-3 py-2.5">{r.country}</td>
                              <td className={`px-3 py-2.5 font-medium ${r.color}`}>{r.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ──────────────── 4. PAYMENTS + COUNTRIES ──────────────── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-amber-100 px-4 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800">
              Payments & Countries
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Pay locally,
              <span className="text-caramel-600"> sell globally</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-500">
              Every country gets its own payment methods. No complicated setup for you or your customers.
            </p>
          </FadeIn>

          <div className="mt-14 grid gap-6 sm:grid-cols-2">
            {/* Norway */}
            <FadeIn delay={0.1}>
              <div className="rounded-3xl border border-amber-100 bg-white p-8 shadow-card transition-shadow hover:shadow-lg">
                <div className="mb-6 flex items-center gap-3">
                  <span className="text-3xl">{COUNTRY_FLAGS["NO"]}</span>
                  <h3 className="text-xl font-bold text-espresso-900">Norway</h3>
                  <span className="ml-auto rounded-full bg-green-100 px-3 py-0.5 text-xs font-semibold text-green-800">Active</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-4 rounded-2xl border border-amber-50 bg-amber-50/50 p-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-espresso-700 text-white">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-espresso-900">Stripe</div>
                      <div className="text-xs text-stone-400">Visa, Mastercard</div>
                    </div>
                    <CheckCircle className="ml-auto h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex items-center gap-4 rounded-2xl border border-amber-50 bg-amber-50/50 p-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white">
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-espresso-900">Vipps MobilePay</div>
                      <div className="text-xs text-stone-400">Mobile wallet</div>
                    </div>
                    <CheckCircle className="ml-auto h-5 w-5 text-green-500" />
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* DR Congo */}
            <FadeIn delay={0.2}>
              <div className="rounded-3xl border border-amber-100 bg-white p-8 shadow-card transition-shadow hover:shadow-lg">
                <div className="mb-6 flex items-center gap-3">
                  <span className="text-3xl">{COUNTRY_FLAGS["CD"]}</span>
                  <h3 className="text-xl font-bold text-espresso-900">DR Congo</h3>
                  <span className="ml-auto rounded-full bg-green-100 px-3 py-0.5 text-xs font-semibold text-green-800">Active</span>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-4 rounded-2xl border border-amber-50 bg-amber-50/50 p-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white">
                      <Smartphone className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-espresso-900">pawaPay</div>
                      <div className="text-xs text-stone-400">Airtel Money & Orange Money</div>
                    </div>
                    <CheckCircle className="ml-auto h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex items-center gap-4 rounded-2xl border border-amber-50 bg-amber-50/50 p-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <Smartphone className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-espresso-900">Mobile Money</div>
                      <div className="text-xs text-stone-400">All major wallets</div>
                    </div>
                    <CheckCircle className="ml-auto h-5 w-5 text-green-500" />
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ──────────────── 5. FINAL CTA ──────────────── */}
      <section className="relative overflow-hidden bg-gradient-coffee py-20 sm:py-28">
        <div className="absolute -top-32 right-0 h-[300px] w-[300px] rounded-full bg-amber-500/[0.04] blur-[100px]" />
        <div className="absolute -bottom-32 left-0 h-[300px] w-[300px] rounded-full bg-caramel-500/[0.04] blur-[100px]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]" />

        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to launch
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-amber-400 bg-clip-text text-transparent">
                mobile coffee sales?
              </span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-amber-100/50 sm:text-lg">
              Join baristas and coffee lovers across Norway and DR Congo.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={() => router.push("/menu")}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-8 py-4 text-base font-bold text-espresso-900 shadow-lg shadow-amber-500/20 transition-all hover:bg-amber-400 active:scale-[0.98] sm:w-auto"
              >
                Start Ordering
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={() => router.push("/sign-up")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all hover:border-white/25 sm:w-auto"
              >
                View Demo
                <Coffee className="h-5 w-5" />
              </button>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ──────────────── 6. FOOTER ──────────────── */}
      <footer className="border-t border-white/[0.04] bg-espresso-950 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2">
              <Coffee className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-white">Elvic's Coffee</span>
              <span className="ml-2 rounded-full border border-white/[0.06] px-2.5 py-0.5 text-[10px] text-amber-100/20">
                Multi-Country
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-amber-100/20">
              <span>{COUNTRY_FLAGS["NO"]} Norway</span>
              <span>{COUNTRY_FLAGS["CD"]} DR Congo</span>
              <span className="hidden sm:inline text-white/5">|</span>
              <span>Stripe</span>
              <span>Vipps</span>
              <span>pawaPay</span>
            </div>
            <div className="text-[11px] text-amber-100/10">
              &copy; {new Date().getFullYear()} Elvic's Coffee
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
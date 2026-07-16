'use client'

import { useAppStore } from '@/stores/useAppStore'
import { Button } from '@/components/ui/button'
import { ChevronRight, FileText, Users, Leaf, TrendingUp, Building2, ArrowRight, Phone } from 'lucide-react'

const WA_NUMBER = '085773617907'

export function HeroSection() {
  const { setCurrentPage } = useAppStore()

  const waLink = `https://wa.me/62${WA_NUMBER.replace(/^0/, '')}?text=${encodeURIComponent(
    'Halo Admin Desa LIDI, saya ingin bertanya tentang layanan desa.'
  )}`

  const features = [
    { icon: Users, label: 'Komunitas', desc: 'Gotong Royong' },
    { icon: Leaf, label: 'Lingkungan', desc: 'Asri & Sejuk' },
    { icon: TrendingUp, label: 'Ekonomi', desc: 'Maju & Mandiri' },
  ]

  return (
    <section className="relative bg-[#FAF8F2] overflow-hidden">
      {/* Soft decorative background */}
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23047857' fill-rule='evenodd'%3E%3Cpath d='M40 40c0-11.046-8.954-20-20-20S0 28.954 0 40s8.954 20 20 20 20-8.954 20-20zm20 0c0-11.046-8.954-20-20-20v40c11.046 0 20-8.954 20-20z'/%3E%3C/g%3E%3C/svg%3E")`
      }} />
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-50/60 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left Content */}
          <div className="order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-4 py-1.5 rounded-full text-emerald-700 text-xs font-medium mb-5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Selamat Datang di Website Resmi
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-3">
              <span style={{ fontFamily: 'var(--font-dancing)' }} className="block text-3xl sm:text-4xl lg:text-5xl text-emerald-700 font-bold italic mb-1">
                Selamat Datang
              </span>
              <span className="block text-neutral-900">DI DESA LIDI</span>
            </h1>

            <p className="text-lg sm:text-xl text-emerald-700 font-semibold mb-4">
              Maju Bersama, Sejahtera untuk Semua
            </p>

            <p className="text-gray-600 leading-relaxed mb-8 max-w-lg">
              Desa LIDI berkomitmen mewujudkan tata kelola pemerintahan yang baik, transparan, dan partisipatif untuk kesejahteraan seluruh masyarakat desa.
            </p>

            {/* Feature icons */}
            <div className="flex flex-wrap gap-5 mb-8">
              {features.map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform">
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-900 text-sm">{f.label}</p>
                    <p className="text-xs text-gray-500">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                onClick={() => { setCurrentPage('profil'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 h-12 shadow-md hover:shadow-lg transition-all"
              >
                Profil Desa
                <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => { setCurrentPage('layanan-surat'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className="border-emerald-700 text-emerald-700 hover:bg-emerald-50 font-semibold px-7 h-12 bg-transparent"
              >
                <FileText className="w-5 h-5 mr-2" />
                Layanan Desa
              </Button>
            </div>
          </div>

          {/* Right - Image with overlay card */}
          <div className="order-1 lg:order-2 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="/images/kantor-desa.jpg"
                alt="Kantor Desa LIDI"
                className="w-full h-[320px] sm:h-[420px] lg:h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/40 via-transparent to-transparent" />

              {/* Green info card overlay */}
              <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-sm bg-emerald-700/95 backdrop-blur-sm rounded-2xl p-5 shadow-xl">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-base">Kantor Desa LIDI</h3>
                    <p className="text-emerald-50 text-xs mt-1 leading-relaxed">
                      Pusat pemerintahan dan pelayanan masyarakat Desa LIDI. Melayani dengan sepenuh hati.
                    </p>
                    <button
                      onClick={() => { setCurrentPage('profil'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                      className="inline-flex items-center gap-1 text-white text-xs font-semibold mt-3 hover:gap-2 transition-all"
                    >
                      Selengkapnya
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-3 -right-3 bg-white rounded-full shadow-lg px-4 py-2 flex items-center gap-2 border border-emerald-100">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-neutral-700">Pelayanan Buka</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave separator */}
      <div className="relative">
        <svg viewBox="0 0 1440 80" className="w-full h-auto fill-white" preserveAspectRatio="none">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
        </svg>
      </div>
    </section>
  )
}

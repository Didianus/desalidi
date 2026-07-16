'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { Button } from '@/components/ui/button'
import { Trees, MapPin, Phone, Mail, Facebook, Instagram, Youtube, ExternalLink, Clock, MessageCircle } from 'lucide-react'

const WA_NUMBER = '085773617907'

export function Footer() {
  const { setCurrentPage, setViewMode } = useAppStore()
  const [profil, setProfil] = useState<any>(null)

  useEffect(() => {
    fetch('/api/profil').then(r => r.json()).then(d => setProfil(d.profil)).catch(() => {})
  }, [])

  const waLink = `https://wa.me/62${WA_NUMBER.replace(/^0/, '')}?text=${encodeURIComponent(
    'Halo Admin Desa LIDI, saya ingin bertanya tentang layanan desa.'
  )}`

  return (
    <footer className="bg-gradient-to-br from-emerald-900 via-emerald-900 to-emerald-950 text-white mt-auto relative overflow-hidden">
      {/* Decorative pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center shadow-lg">
                <Trees className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{profil?.namaDesa || 'Desa LIDI'}</h3>
                <p className="text-emerald-300 text-xs">{profil?.kecamatan || 'Kecamatan Rana Mese'}</p>
              </div>
            </div>
            <p className="text-emerald-200 text-sm leading-relaxed">
              Website resmi Pemerintah {profil?.namaDesa || 'Desa LIDI'}. Melayani masyarakat dengan transparan dan profesional.
            </p>
            {/* WhatsApp CTA */}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-lg hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
              Chat WhatsApp: {WA_NUMBER}
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-base mb-4 relative pb-2 after:absolute after:bottom-0 after:left-0 after:w-10 after:h-0.5 after:bg-emerald-400">
              Navigasi
            </h4>
            <ul className="space-y-2.5">
              {[
                { key: 'home', label: 'Beranda' },
                { key: 'profil', label: 'Profil Desa' },
                { key: 'layanan-surat', label: 'Layanan' },
                { key: 'potensi', label: 'Potensi Desa' },
                { key: 'berita', label: 'Berita' },
                { key: 'galeri', label: 'Galeri' },
                { key: 'kontak', label: 'Kontak' },
              ].map((item) => (
                <li key={item.key}>
                  <button
                    onClick={() => { setCurrentPage(item.key as any); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                    className="text-emerald-200 hover:text-white text-sm transition-all flex items-center gap-1.5 group"
                  >
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="group-hover:translate-x-1 transition-transform">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-base mb-4 relative pb-2 after:absolute after:bottom-0 after:left-0 after:w-10 after:h-0.5 after:bg-emerald-400">
              Kontak
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-emerald-200">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                <span>{profil?.alamat || 'Jl. Raya Desa Lidi, Kec. Rana Mese, Kab. Manggarai Timur, NTT'}</span>
              </li>
              <li>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-emerald-200 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{profil?.telepon || WA_NUMBER}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${profil?.email || 'desa@lidi.go.id'}`}
                  className="flex items-center gap-2.5 text-sm text-emerald-200 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span className="break-all">{profil?.email || 'desa@lidi.go.id'}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media & Hours */}
          <div>
            <h4 className="font-semibold text-base mb-4 relative pb-2 after:absolute after:bottom-0 after:left-0 after:w-10 after:h-0.5 after:bg-emerald-400">
              Jam Pelayanan
            </h4>
            <div className="p-4 bg-emerald-800/50 backdrop-blur-sm rounded-lg border border-emerald-700/50">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <p className="text-sm font-medium text-white">Senin - Jumat</p>
              </div>
              <p className="text-xs text-emerald-300 ml-6">08.00 - 15.00 WIB</p>
              <div className="flex items-center gap-2 mt-3 mb-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <p className="text-sm font-medium text-white">Sabtu - Minggu</p>
              </div>
              <p className="text-xs text-emerald-300 ml-6">Tutup</p>
            </div>
            <div className="mt-4">
              <p className="text-xs text-emerald-300 mb-2">Ikuti Kami</p>
              <div className="flex gap-2">
                {[
                  { Icon: Facebook, label: 'Facebook' },
                  { Icon: Instagram, label: 'Instagram' },
                  { Icon: Youtube, label: 'Youtube' },
                ].map(({ Icon, label }, i) => (
                  <button
                    key={i}
                    aria-label={label}
                    className="w-9 h-9 bg-emerald-800 hover:bg-emerald-700 rounded-lg flex items-center justify-center transition-all hover:-translate-y-0.5"
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative border-t border-emerald-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-sm text-emerald-300">
              © {new Date().getFullYear()} {profil?.namaDesa || 'Desa LIDI'}. Hak cipta dilindungi.
            </p>
            <div className="flex items-center gap-4">
              <p className="text-xs text-emerald-400">
                Pemerintah {profil?.kabupaten || 'Kabupaten Manggarai Timur'} - {profil?.provinsi || 'Nusa Tenggara Timur'}
              </p>
              <button
                onClick={() => setViewMode('admin')}
                className="text-xs text-emerald-500/60 hover:text-emerald-300 transition-colors"
              >
                Panel Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

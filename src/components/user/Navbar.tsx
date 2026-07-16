'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/stores/useAppStore'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Menu, Trees, Phone, ChevronDown } from 'lucide-react'

const WA_NUMBER = '085773617907'

const navItems = [
  { key: 'home', label: 'Beranda' },
  { key: 'profil', label: 'Profil Desa' },
  { key: 'layanan-surat', label: 'Layanan' },
  { key: 'potensi', label: 'Potensi Desa' },
  { key: 'berita', label: 'Berita' },
  { key: 'galeri', label: 'Galeri' },
  { key: 'kontak', label: 'Kontak' },
] as const

export function Navbar() {
  const { currentPage, setCurrentPage, setMobileMenuOpen, mobileMenuOpen, setViewMode } = useAppStore()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleNav = (key: string) => {
    setCurrentPage(key as any)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const waLink = `https://wa.me/62${WA_NUMBER.replace(/^0/, '')}?text=${encodeURIComponent(
    'Halo Admin Desa LIDI, saya ingin bertanya tentang layanan desa.'
  )}`

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-md' : 'bg-white shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity group"
          >
            <div className="relative">
              <div className="w-11 h-11 bg-emerald-700 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <Trees className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-left">
              <h1 className="text-lg font-bold text-emerald-700 leading-tight tracking-wide">DESA LIDI</h1>
              <p className="text-[10px] text-gray-500 font-medium">Pemerintah Desa LIDI</p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleNav(item.key)}
                className={`relative px-3 xl:px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  currentPage === item.key
                    ? 'text-emerald-700'
                    : 'text-gray-600 hover:text-emerald-700'
                }`}
              >
                {item.label}
                {item.key === 'profil' && <ChevronDown className="w-3 h-3 inline ml-0.5" />}
                <span
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 bg-emerald-600 rounded-full transition-all duration-300 ${
                    currentPage === item.key ? 'w-3/4' : 'w-0 group-hover:w-1/2'
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Right Actions - Hubungi Kami */}
          <div className="flex items-center gap-2">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm hover:shadow-md"
            >
              <Phone className="w-4 h-4" />
              Hubungi Kami
            </a>

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-0 overflow-y-auto">
                <SheetTitle className="px-6 pt-6 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-emerald-700 rounded-xl flex items-center justify-center shadow-md">
                      <Trees className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="font-bold text-emerald-700 tracking-wide">DESA LIDI</h2>
                      <p className="text-xs text-gray-500">Menu Navigasi</p>
                    </div>
                  </div>
                </SheetTitle>
                <div className="px-4 py-2 space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.key}
                      onClick={() => handleNav(item.key)}
                      className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentPage === item.key
                          ? 'bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600'
                          : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}

                  {/* WA Quick Contact */}
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 mt-3 rounded-lg text-sm font-semibold bg-emerald-700 text-white hover:bg-emerald-800 transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    Hubungi Kami: {WA_NUMBER}
                  </a>

                  {/* Discreet admin access */}
                  <button
                    onClick={() => { setViewMode('admin'); setMobileMenuOpen(false) }}
                    className="w-full text-center px-4 py-2 mt-4 text-xs text-gray-400 hover:text-emerald-600 transition-colors"
                  >
                    Panel Admin
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}

'use client'

import { useEffect, useState, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Quote } from 'lucide-react'

export function SambutanSection() {
  const [profil, setProfil] = useState<any>(null)
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/profil').then(r => r.json()).then(d => setProfil(d.profil)).catch(() => {})
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true)
      },
      { threshold: 0.15 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const inisial = profil?.kepalaDesa?.replace(/^(H\.|Ir\.|Dr\.|Prof\.)\s*/, '').trimStart().charAt(0) || 'A'

  return (
    <section className="py-16 md:py-20 bg-white relative overflow-hidden" ref={ref}>
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-50 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-50 rounded-full blur-3xl opacity-50" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`text-center mb-10 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold mb-3">
            SAMBUTAN
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Sambutan Kepala Desa</h2>
          <div className="w-20 h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 mx-auto mt-3 rounded-full" />
        </div>

        <Card className={`max-w-4xl mx-auto border-0 shadow-xl overflow-hidden transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <CardContent className="p-0">
            <div className="grid md:grid-cols-3 gap-0">
              {/* Photo Side */}
              <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M20 10c0-5.5-4.5-10-10-10S0 4.5 0 10s4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10v20c5.5 0 10-4.5 10-10z\'/%3E%3C/g%3E%3C/svg%3E")' }} />
                <div className="relative w-32 h-32 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-4 border-4 border-white/30 shadow-xl">
                  <span className="text-5xl font-bold text-white">{inisial}</span>
                </div>
                <h3 className="text-white font-bold text-lg relative">{profil?.kepalaDesa || 'H. Ahmad Suryadi, S.Sos'}</h3>
                <p className="text-emerald-200 text-sm mt-1 relative">Kepala Desa</p>
                <div className="flex gap-2 mt-3 relative">
                  <span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" />
                  <span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>

              {/* Content Side */}
              <div className="md:col-span-2 p-8 relative">
                <Quote className="w-10 h-10 text-emerald-200 mb-4" fill="currentColor" />
                <p className="text-gray-700 leading-relaxed text-sm md:text-base whitespace-pre-line italic">
                  &ldquo;{profil?.sambutanKepalaDesa || 'Sambutan kepala desa akan ditampilkan di sini.'}&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-0.5 w-12 bg-emerald-500" />
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{profil?.kepalaDesa || 'H. Ahmad Suryadi, S.Sos'}</p>
                    <p className="text-xs text-gray-500">Kepala Desa LIDI</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

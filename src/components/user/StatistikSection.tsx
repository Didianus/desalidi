'use client'

import { useEffect, useState, useRef } from 'react'
import { Users, Home, MapPin, Layers, Sparkles } from 'lucide-react'

function useCountUp(target: number, duration = 1500, start = false) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime: number | null = null
    let raf: number
    const step = (ts: number) => {
      if (startTime === null) startTime = ts
      const progress = Math.min((ts - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * target))
      if (progress < 1) raf = requestAnimationFrame(step)
      else setCount(target)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, start])
  return count
}

function StatItem({ icon: Icon, value, suffix, label, sublabel, delay, visible }: any) {
  const count = useCountUp(value, 1800, visible)
  return (
    <div
      className={`text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="w-14 h-14 mx-auto mb-3 bg-emerald-50 rounded-2xl flex items-center justify-center">
        <Icon className="w-7 h-7 text-emerald-700" />
      </div>
      <p className="text-3xl md:text-4xl font-bold text-neutral-900 tabular-nums">
        {count.toLocaleString('id-ID')}
        {suffix && <span className="text-lg text-emerald-700 ml-1">{suffix}</span>}
      </p>
      <p className="text-sm font-semibold text-neutral-700 mt-1">{label}</p>
      {sublabel && <p className="text-xs text-gray-500">{sublabel}</p>}
    </div>
  )
}

export function StatistikSection() {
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
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="py-16 md:py-20 bg-[#FAF8F2] relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <span className="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold mb-3 border border-emerald-100">
            DATA TERKINI
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900">Profil Singkat Desa</h2>
          <p className="text-gray-500 mt-2">Statistik kependudukan dan potensi Desa LIDI</p>
          <div className="w-20 h-1 bg-emerald-600 mx-auto mt-3 rounded-full" />
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 md:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatItem icon={Users} value={profil?.jumlahPenduduk || 2458} label="Penduduk" sublabel="Jiwa" delay={0} visible={visible} />
            <StatItem icon={Layers} value={6} label="Jumlah Dusun" sublabel="Dusun" delay={100} visible={visible} />
            <StatItem icon={Home} value={profil?.jumlahKK || 785} label="Jumlah KK" sublabel="Kepala Keluarga" delay={200} visible={visible} />
            <StatItem icon={MapPin} value={profil?.luasWilayah || 1250} suffix="Ha" label="Luas Wilayah" sublabel="Hektar" delay={300} visible={visible} />
          </div>

          {/* Potensi Unggulan */}
          <div
            className={`mt-10 pt-8 border-t border-gray-100 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            style={{ transitionDelay: '400ms' }}
          >
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-bold text-neutral-900">Potensi Unggulan</p>
                  <p className="text-xs text-gray-500">Komoditas utama</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {['Pertanian', 'Perkebunan', 'Kerajinan Tangan', 'Pariwisata'].map((p) => (
                  <span key={p} className="px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium border border-emerald-100">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { useEffect, useState, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Hand, Coffee, Sprout, ArrowRight } from 'lucide-react'

const potensi = [
  {
    icon: Hand,
    title: 'Kerajinan Tangan',
    desc: 'Aneka kerajinan dari bahan lidi dan bambu karya masyarakat Desa LIDI. Produk unggulan yang dikenal hingga luar daerah.',
    image: '/images/potensi-kerajinan.jpg',
    tag: 'UMKM',
    color: 'bg-amber-50 text-amber-700 border-amber-100',
  },
  {
    icon: Coffee,
    title: 'Kopi LIDI',
    desc: 'Kopi robusta pilihan dari perkebunan warga, diproses secara tradisional dengan cita rasa khas dan aromanya yang menggoda.',
    image: '/images/potensi-kopi.jpg',
    tag: 'Plantation',
    color: 'bg-orange-50 text-orange-700 border-orange-100',
  },
  {
    icon: Sprout,
    title: 'Hasil Pertanian',
    desc: 'Lahan pertanian subur menghasilkan padi, sayuran, dan buah-buahan segar yang menjadi sumber penghidupan masyarakat.',
    image: '/images/pertanian.jpg',
    tag: 'Agriculture',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
]

export function PotensiSection() {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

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

  return (
    <section className="py-16 md:py-20 bg-white" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <span className="inline-block px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold mb-3 border border-emerald-100">
            POTENSI UNGGULAN
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-neutral-900">Potensi Desa LIDI</h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            Menggali dan mengembangkan kekayaan alam serta budaya Desa LIDI untuk kesejahteraan masyarakat
          </p>
          <div className="w-20 h-1 bg-emerald-600 mx-auto mt-3 rounded-full" />
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {potensi.map((item, i) => (
            <Card
              key={i}
              className={`group border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <span className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold border ${item.color} backdrop-blur-sm bg-white/90`}>
                  {item.tag}
                </span>
                <div className="absolute -bottom-6 left-5 w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:bg-emerald-700 transition-colors">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
              </div>

              {/* Content */}
              <div className="p-6 pt-8">
                <h3 className="text-lg font-bold text-neutral-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">{item.desc}</p>
                <button className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:gap-2 transition-all">
                  Selengkapnya
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

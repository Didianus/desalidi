'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Image as ImageIcon, ChevronLeft, ChevronRight, X, Calendar } from 'lucide-react'

interface GaleriItem {
  id: string
  title: string
  image: string
  images?: string
  category: string
  album?: string
  createdAt: string
}

const categoryColors: Record<string, string> = {
  umum: 'bg-gray-100 text-gray-700',
  kegiatan: 'bg-emerald-100 text-emerald-700',
  pembangunan: 'bg-amber-100 text-amber-700',
  budaya: 'bg-purple-100 text-purple-700',
}

const categoryLabels: Record<string, string> = {
  umum: 'Umum',
  kegiatan: 'Kegiatan',
  pembangunan: 'Pembangunan',
  budaya: 'Budaya',
}

const placeholderColors = [
  'from-emerald-400 to-emerald-600',
  'from-teal-400 to-teal-600',
  'from-cyan-400 to-cyan-600',
  'from-green-400 to-green-600',
  'from-emerald-500 to-teal-500',
  'from-teal-500 to-cyan-500',
]

export function GaleriPage() {
  const [items, setItems] = useState<GaleriItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [activeAlbum, setActiveAlbum] = useState('all')

  // Lightbox
  const [lightboxImages, setLightboxImages] = useState<string[]>([])
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxTitle, setLightboxTitle] = useState('')

  useEffect(() => {
    fetch('/api/galeri?limit=200')
      .then(r => r.json())
      .then(d => setItems(d.galeri || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = items.filter(i => {
    const catOk = filter === 'all' || i.category === filter
    const albumOk = activeAlbum === 'all' || i.album === activeAlbum
    return catOk && albumOk
  })

  const categories = ['all', ...new Set(items.map(i => i.category))]
  const albums = ['all', ...new Set(items.map(i => i.album).filter(Boolean) as string[])]

  const openLightbox = (item: GaleriItem, idx: number) => {
    try {
      const parsed = item.images ? JSON.parse(item.images) : []
      const imgs = Array.isArray(parsed) && parsed.length > 0 ? parsed : [item.image]
      setLightboxImages(imgs)
      setLightboxIndex(Math.min(idx, imgs.length - 1))
    } catch {
      setLightboxImages([item.image])
      setLightboxIndex(0)
    }
    setLightboxTitle(item.title)
    setLightboxOpen(true)
  }

  const nextImage = () => setLightboxIndex(i => (i + 1) % lightboxImages.length)
  const prevImage = () => setLightboxIndex(i => (i - 1 + lightboxImages.length) % lightboxImages.length)

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    } catch {
      return ''
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold">Galeri Desa</h1>
          <p className="text-emerald-200 mt-2">Dokumentasi kegiatan dan kehidupan Desa LIDI</p>
          {!loading && (
            <p className="text-emerald-100 text-sm mt-3">
              {filtered.length} foto {filter !== 'all' && `dalam kategori ${categoryLabels[filter] || filter}`}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filter Categories */}
        <div className="mb-6">
          <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Kategori</p>
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === cat
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-emerald-50 border border-gray-200'
                }`}
              >
                {cat === 'all' ? 'Semua Kategori' : (categoryLabels[cat] || cat)}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Albums */}
        {albums.length > 1 && (
          <div className="mb-8">
            <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Album</p>
            <div className="flex gap-2 flex-wrap">
              {albums.map(alb => (
                <button
                  key={alb}
                  onClick={() => setActiveAlbum(alb)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeAlbum === alb
                      ? 'bg-teal-600 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-teal-50 border border-gray-200'
                  }`}
                >
                  {alb === 'all' ? 'Semua Album' : alb}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Belum ada foto di galeri</p>
            <p className="text-gray-400 text-sm mt-1">Foto akan ditambahkan oleh admin desa</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((item, idx) => (
              <Card
                key={item.id}
                className="border-0 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer"
                onClick={() => openLightbox(item, 0)}
              >
                <div className={`aspect-square bg-gradient-to-br ${placeholderColors[idx % placeholderColors.length]} relative overflow-hidden`}>
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-12 h-12 text-white/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-end">
                    <div className="p-3 w-full translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <p className="text-white text-sm font-medium truncate">{item.title}</p>
                      <p className="text-white/70 text-xs mt-0.5">{formatDate(item.createdAt)}</p>
                    </div>
                  </div>
                  {item.album && (
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-black/50 text-white text-[10px]">{item.album}</Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-3">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <Badge className={`${categoryColors[item.category] || 'bg-gray-100 text-gray-700'} text-xs`}>
                      {categoryLabels[item.category] || item.category}
                    </Badge>
                    <span className="text-[10px] text-gray-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10 z-10"
            onClick={(e) => { e.stopPropagation(); setLightboxOpen(false) }}
            aria-label="Tutup"
          >
            <X className="w-6 h-6" />
          </button>
          {lightboxImages.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full hover:bg-white/10 z-10"
                onClick={(e) => { e.stopPropagation(); prevImage() }}
                aria-label="Sebelumnya"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full hover:bg-white/10 z-10"
                onClick={(e) => { e.stopPropagation(); nextImage() }}
                aria-label="Berikutnya"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}
          <div className="max-w-5xl max-h-[90vh] w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImages[lightboxIndex]}
              alt={lightboxTitle}
              className="max-h-[80vh] w-auto object-contain"
            />
            <div className="mt-4 text-center">
              <p className="text-white font-medium">{lightboxTitle}</p>
              {lightboxImages.length > 1 && (
                <div className="mt-2 inline-flex items-center gap-2 bg-white/10 text-white text-sm px-3 py-1 rounded-full">
                  <button onClick={prevImage} className="hover:text-emerald-300" aria-label="Sebelumnya">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>{lightboxIndex + 1} / {lightboxImages.length}</span>
                  <button onClick={nextImage} className="hover:text-emerald-300" aria-label="Berikutnya">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

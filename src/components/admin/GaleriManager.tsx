'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import { Plus, Trash2, Pencil, Image as ImageIcon, Loader2, ChevronLeft, ChevronRight, Download, FileText, FileSpreadsheet, Search, X, Link2, Eye } from 'lucide-react'

interface GaleriItem {
  id: string
  title: string
  image: string
  images?: string
  category: string
  album?: string
  createdAt: string
}

const CATEGORIES = [
  { value: 'umum', label: 'Umum' },
  { value: 'kegiatan', label: 'Kegiatan' },
  { value: 'pembangunan', label: 'Pembangunan' },
  { value: 'budaya', label: 'Budaya' },
]

const categoryBadge: Record<string, string> = {
  umum: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  kegiatan: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  pembangunan: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  budaya: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
}

export function GaleriManager() {
  const { toast } = useToast()
  const [list, setList] = useState<GaleriItem[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<GaleriItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: '', image: '', category: 'umum', album: '' })
  const [imageUrls, setImageUrls] = useState<string[]>([])

  // Search, Filter, Pagination
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('semua')
  const [filterAlbum, setFilterAlbum] = useState('semua')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 12

  // Lightbox
  const [lightboxImages, setLightboxImages] = useState<string[]>([])
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const totalPages = Math.ceil(total / limit)

  const allAlbums = Array.from(new Set(list.map(item => item.album).filter(Boolean)))

  const fetchData = () => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (filterCategory !== 'semua') params.set('category', filterCategory)
    if (filterAlbum !== 'semua') params.set('album', filterAlbum)
    params.set('page', String(page))
    params.set('limit', String(limit))

    fetch(`/api/galeri?${params}`)
      .then(r => r.json())
      .then(d => { setList(d.galeri || []); setTotal(d.total || 0); setLoading(false) })
      .catch(() => { setLoading(false) })
  }

  useEffect(() => { fetchData() }, [page, filterCategory, filterAlbum, search])

  const handleSave = async () => {
    if (!form.title) {
      toast({ title: 'Error', description: 'Judul harus diisi', variant: 'destructive' })
      return
    }
    if (!form.image) {
      toast({ title: 'Error', description: 'URL gambar utama harus diisi', variant: 'destructive' })
      return
    }
    // Basic URL validation
    try {
      new URL(form.image)
    } catch {
      toast({ title: 'Error', description: 'URL gambar utama tidak valid', variant: 'destructive' })
      return
    }

    const allImages = [form.image, ...imageUrls.filter(u => { try { new URL(u); return true } catch { return false } })]
    setSaving(true)
    try {
      const body = {
        ...form,
        album: form.album.trim() || 'Umum',
        image: allImages[0],
        images: allImages.length > 0 ? JSON.stringify(allImages) : undefined,
      }
      const url = editing ? `/api/galeri/${editing.id}` : '/api/galeri'
      const method = editing ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error || 'Gagal')
      }
      toast({ title: 'Berhasil', description: `Foto berhasil ${editing ? 'diupdate' : 'ditambahkan'}` })
      setDialogOpen(false)
      setEditing(null)
      setForm({ title: '', image: '', category: 'umum', album: '' })
      setImageUrls([])
      setLoading(true)
      fetchData()
    } catch (e) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : `Gagal ${editing ? 'mengupdate' : 'menambahkan'} foto`, variant: 'destructive' })
    } finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus foto ini?')) return
    try {
      const res = await fetch(`/api/galeri/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast({ title: 'Berhasil', description: 'Foto berhasil dihapus' })
      setLoading(true)
      fetchData()
    } catch { toast({ title: 'Error', description: 'Gagal menghapus', variant: 'destructive' }) }
  }

  const handleExport = async (format: string) => {
    try {
      const res = await fetch(`/api/export?type=galeri&format=${format}`)
      if (!res.ok) throw new Error('Gagal export')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `galeri_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: 'Berhasil', description: `Data berhasil diexport sebagai ${format === 'pdf' ? 'PDF' : 'Excel'}` })
    } catch {
      toast({ title: 'Error', description: 'Gagal mengexport data', variant: 'destructive' })
    }
  }

  const openEdit = (item: GaleriItem) => {
    setEditing(item)
    setForm({ title: item.title, image: item.image || '', category: item.category, album: item.album || '' })
    try {
      const parsed = item.images ? JSON.parse(item.images) : []
      setImageUrls(Array.isArray(parsed) && parsed.length > 1 ? parsed.slice(1) : [])
    } catch {
      setImageUrls([])
    }
    setDialogOpen(true)
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ title: '', image: '', category: 'umum', album: '' })
    setImageUrls([])
    setDialogOpen(true)
  }

  const addImageUrl = () => {
    setImageUrls(prev => [...prev, ''])
  }

  const removeImageUrl = (index: number) => {
    setImageUrls(prev => prev.filter((_, i) => i !== index))
  }

  const updateImageUrl = (index: number, value: string) => {
    setImageUrls(prev => prev.map((url, i) => i === index ? value : url))
  }

  const openLightbox = (item: GaleriItem) => {
    try {
      const parsed = item.images ? JSON.parse(item.images) : []
      const imgs = Array.isArray(parsed) && parsed.length > 0 ? parsed : [item.image]
      setLightboxImages(imgs)
      setLightboxIndex(0)
      setLightboxOpen(true)
    } catch {
      setLightboxImages([item.image])
      setLightboxIndex(0)
      setLightboxOpen(true)
    }
  }

  const nextImage = () => setLightboxIndex(i => (i + 1) % lightboxImages.length)
  const prevImage = () => setLightboxIndex(i => (i - 1 + lightboxImages.length) % lightboxImages.length)

  const handlePageChange = (newPage: number) => {
    setLoading(true)
    setPage(newPage)
  }

  const handleFilterCategoryChange = (v: string) => {
    setLoading(true)
    setFilterCategory(v)
    setPage(1)
  }

  const handleFilterAlbumChange = (v: string) => {
    setLoading(true)
    setFilterAlbum(v)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kelola Galeri</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Kelola foto galeri desa menggunakan URL gambar</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 dark:bg-gray-800 dark:border-gray-700">
                <Download className="w-4 h-4" /> Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                <FileText className="w-4 h-4 mr-2" /> Export PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('xlsx')}>
                <FileSpreadsheet className="w-4 h-4 mr-2" /> Export Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-4 h-4 mr-2" /> Tambah Foto
          </Button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
        <Link2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-sm text-emerald-800 dark:text-emerald-300">
          <p className="font-medium">Upload gambar menggunakan URL</p>
          <p className="mt-1 text-emerald-700 dark:text-emerald-400">
            Tempelkan URL gambar (contoh: https://contoh.com/gambar.jpg). Pastikan URL dapat diakses publik.
            Anda bisa menggunakan URL dari Google Drive (setelah dipublikasikan), Imgur, Cloudinary, atau hosting gambar lainnya.
          </p>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle className="dark:text-white">{editing ? 'Edit Foto' : 'Tambah Foto'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-medium dark:text-gray-300">Judul *</label>
              <Input
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Contoh: Kegiatan Kerja Bakti"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-sm font-medium dark:text-gray-300">URL Gambar Utama *</label>
              <Input
                value={form.image}
                onChange={e => setForm(f => ({ ...f, image: e.target.value }))}
                placeholder="https://contoh.com/gambar.jpg"
                className="mt-1"
              />
              {form.image && (
                <div className="mt-2 relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.image}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium dark:text-gray-300">Gambar Tambahan (Opsional)</label>
                <Button type="button" variant="outline" size="sm" onClick={addImageUrl} className="h-7 text-xs gap-1">
                  <Plus className="w-3 h-3" /> Tambah URL
                </Button>
              </div>
              <div className="space-y-2 mt-2">
                {imageUrls.length === 0 && (
                  <p className="text-xs text-gray-400 italic py-2">Belum ada gambar tambahan</p>
                )}
                {imageUrls.map((url, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      value={url}
                      onChange={e => updateImageUrl(index, e.target.value)}
                      placeholder={`https://contoh.com/gambar-${index + 2}.jpg`}
                      className="flex-1"
                    />
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => removeImageUrl(index)}>
                      <X className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium dark:text-gray-300">Kategori</label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium dark:text-gray-300">Album</label>
                <Input
                  value={form.album}
                  onChange={e => setForm(f => ({ ...f, album: e.target.value }))}
                  placeholder="Contoh: Kegiatan 2024"
                  className="mt-1"
                />
              </div>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {editing ? 'Update Foto' : 'Simpan Foto'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Cari galeri berdasarkan judul..."
            className="pl-9 dark:bg-gray-800 dark:border-gray-700"
          />
        </div>
        <Select value={filterCategory} onValueChange={handleFilterCategoryChange}>
          <SelectTrigger className="w-full sm:w-[160px] dark:bg-gray-800 dark:border-gray-700">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semua">Semua Kategori</SelectItem>
            {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterAlbum} onValueChange={handleFilterAlbumChange}>
          <SelectTrigger className="w-full sm:w-[160px] dark:bg-gray-800 dark:border-gray-700">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="semua">Semua Album</SelectItem>
            {allAlbums.map(album => (
              <SelectItem key={album} value={album}>{album}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {loading ? (
          [1,2,3,4,5,6,7,8].map(i => <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-xl animate-pulse" />)
        ) : list.length === 0 ? (
          <div className="col-span-full text-center py-20">
            <ImageIcon className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">Belum ada foto di galeri</p>
          </div>
        ) : list.map(item => (
          <Card key={item.id} className="border-0 shadow-md overflow-hidden group dark:bg-gray-900 dark:border dark:border-gray-800">
            <div className="aspect-square bg-gradient-to-br from-emerald-400 to-emerald-600 relative">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = ''
                    ;(e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-12 h-12 text-white/40" /></div>
              )}
              {/* Overlay actions */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => openLightbox(item)}
                  title="Lihat"
                >
                  <Eye className="w-4 h-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => openEdit(item)}
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => handleDelete(item.id)}
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              {item.album && (
                <div className="absolute top-2 left-2">
                  <Badge className="bg-black/60 text-white text-[10px]">{item.album}</Badge>
                </div>
              )}
            </div>
            <CardContent className="p-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.title}</p>
              <Badge className={`${categoryBadge[item.category] || 'bg-gray-100'} text-xs mt-1`}>{item.category}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Menampilkan {((page - 1) * limit) + 1} - {Math.min(page * limit, total)} dari {total} data
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              className="gap-1 dark:bg-gray-800 dark:border-gray-700"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </Button>
            <span className="text-sm text-gray-600 dark:text-gray-300">
              Hal {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              className="gap-1 dark:bg-gray-800 dark:border-gray-700"
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10"
            onClick={(e) => { e.stopPropagation(); setLightboxOpen(false) }}
          >
            <X className="w-6 h-6" />
          </button>
          {lightboxImages.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full hover:bg-white/10"
                onClick={(e) => { e.stopPropagation(); prevImage() }}
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-3 rounded-full hover:bg-white/10"
                onClick={(e) => { e.stopPropagation(); nextImage() }}
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </>
          )}
          <div
            className="max-w-5xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImages[lightboxIndex]}
              alt="Preview"
              className="w-full h-full object-contain"
            />
            {lightboxImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white text-sm px-3 py-1 rounded-full">
                {lightboxIndex + 1} / {lightboxImages.length}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

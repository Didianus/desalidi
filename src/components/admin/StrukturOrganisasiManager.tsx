'use client'

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'
import { useAppStore } from '@/stores/useAppStore'
import { Plus, Trash2, Pencil, Loader2, Upload, Image as ImageIcon, Network, Crown, User, ArrowUp, ArrowDown, X } from 'lucide-react'

interface StrukturItem {
  id: string
  nama: string
  jabatan: string
  foto: string | null
  urutan: number
}

export function StrukturOrganisasiManager() {
  const { toast } = useToast()
  const { adminDarkMode } = useAppStore()
  const [list, setList] = useState<StrukturItem[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<StrukturItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<StrukturItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ nama: '', jabatan: '', foto: '', urutan: 1 })

  // Upload state & refs
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const fetchData = () => {
    fetch('/api/struktur')
      .then(r => r.json())
      .then(d => { setList(d.struktur || []); setLoading(false) })
      .catch(() => { setLoading(false) })
  }

  useEffect(() => { fetchData() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ nama: '', jabatan: '', foto: '', urutan: list.length + 1 })
    setDialogOpen(true)
  }

  const openEdit = (item: StrukturItem) => {
    setEditing(item)
    setForm({ nama: item.nama, jabatan: item.jabatan, foto: item.foto || '', urutan: item.urutan })
    setDialogOpen(true)
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Gagal upload')
      setForm(f => ({ ...f, foto: data.url }))
      toast({ title: 'Berhasil', description: 'Foto berhasil diupload' })
    } catch (err) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Gagal mengupload file', variant: 'destructive' })
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    if (!form.nama || !form.jabatan) {
      toast({ title: 'Error', description: 'Nama dan jabatan harus diisi', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      const body = {
        nama: form.nama,
        jabatan: form.jabatan,
        foto: form.foto || null,
        urutan: Number(form.urutan) || 1,
      }
      const url = editing ? `/api/struktur/${editing.id}` : '/api/struktur'
      const method = editing ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!res.ok) throw new Error()
      toast({ title: 'Berhasil', description: `Data berhasil ${editing ? 'diupdate' : 'ditambahkan'}` })
      setDialogOpen(false)
      setEditing(null)
      setForm({ nama: '', jabatan: '', foto: '', urutan: 1 })
      fetchData()
    } catch {
      toast({ title: 'Error', description: `Gagal ${editing ? 'mengupdate' : 'menambahkan'} data`, variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/struktur/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast({ title: 'Berhasil', description: 'Data berhasil dihapus' })
      setDeleteTarget(null)
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Gagal menghapus data', variant: 'destructive' })
    } finally {
      setDeleting(false)
    }
  }

  // Reorder: move an item up or down by swapping urutan with neighbor
  const handleReorder = async (item: StrukturItem, direction: 'up' | 'down') => {
    const sorted = [...list].sort((a, b) => a.urutan - b.urutan)
    const idx = sorted.findIndex(s => s.id === item.id)
    if (idx < 0) return
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= sorted.length) return
    const swapItem = sorted[swapIdx]

    try {
      // Swap urutan values
      await Promise.all([
        fetch(`/api/struktur/${item.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nama: item.nama, jabatan: item.jabatan, urutan: swapItem.urutan }),
        }),
        fetch(`/api/struktur/${swapItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nama: swapItem.nama, jabatan: swapItem.jabatan, urutan: item.urutan }),
        }),
      ])
      fetchData()
      toast({ title: 'Berhasil', description: 'Urutan berhasil diubah' })
    } catch {
      toast({ title: 'Error', description: 'Gagal mengubah urutan', variant: 'destructive' })
    }
  }

  // Split into Kepala Desa and others
  const sortedList = [...list].sort((a, b) => a.urutan - b.urutan)
  const kepalaDesa = sortedList.find(s => s.jabatan.toLowerCase() === 'kepala desa')
  const perangkat = sortedList.filter(s => s.jabatan.toLowerCase() !== 'kepala desa')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Network className="w-6 h-6 text-emerald-600" />
            Struktur Organisasi
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Kelola perangkat desa beserta foto. Hanya admin yang dapat mengelola data ini.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="w-4 h-4 mr-2" />Tambah Perangkat
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      ) : list.length === 0 ? (
        <Card className="border-0 shadow-md dark:bg-gray-900 dark:border dark:border-gray-800">
          <CardContent className="p-12 text-center">
            <Network className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">Belum ada data perangkat desa. Klik tombol "Tambah Perangkat" untuk menambahkan.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Kepala Desa Card - Featured */}
          {kepalaDesa && (
            <Card className="border-0 shadow-lg overflow-hidden dark:bg-gray-900 dark:border dark:border-gray-800">
              <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-3 flex items-center gap-2">
                <Crown className="w-4 h-4 text-white" />
                <h3 className="text-white font-semibold text-sm">Pimpinan Desa</h3>
              </div>
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* Photo */}
                  <div className="relative group shrink-0">
                    {kepalaDesa.foto ? (
                      <img
                        src={kepalaDesa.foto}
                        alt={kepalaDesa.nama}
                        className="w-32 h-32 rounded-2xl object-cover ring-4 ring-emerald-200 dark:ring-emerald-800 shadow-lg"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center ring-4 ring-emerald-200 dark:ring-emerald-800">
                        <User className="w-14 h-14 text-emerald-600" />
                      </div>
                    )}
                    <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                      <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8"
                        onClick={() => openEdit(kepalaDesa)}
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8"
                        onClick={() => handleReorder(kepalaDesa, 'up')}
                        title="Naik"
                        disabled={kepalaDesa.urutan === 1}
                      >
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="secondary"
                        className="h-8 w-8"
                        onClick={() => handleReorder(kepalaDesa, 'down')}
                        title="Turun"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  {/* Info */}
                  <div className="text-center sm:text-left flex-1">
                    <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 mb-2">
                      <Crown className="w-3 h-3 mr-1" />{kepalaDesa.jabatan}
                    </Badge>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{kepalaDesa.nama}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Pimpinan tertinggi Pemerintah Desa LIDI</p>
                    <div className="flex gap-2 mt-4 justify-center sm:justify-start">
                      <Button size="sm" variant="outline" onClick={() => openEdit(kepalaDesa)}>
                        <Pencil className="w-3.5 h-3.5 mr-1" />Edit
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30" onClick={() => setDeleteTarget(kepalaDesa)}>
                        <Trash2 className="w-3.5 h-3.5 mr-1" />Hapus
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Perangkat Desa Grid */}
          {perangkat.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-600" />
                Perangkat Desa
                <Badge variant="outline" className="ml-1 text-emerald-600 border-emerald-200 dark:border-emerald-800">{perangkat.length} orang</Badge>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {perangkat.map((item, idx) => (
                  <Card
                    key={item.id}
                    className="border-0 shadow-md hover:shadow-lg transition-all dark:bg-gray-900 dark:border dark:border-gray-800 group"
                  >
                    <CardContent className="p-5 text-center">
                      {/* Photo with hover actions */}
                      <div className="relative mx-auto w-24 h-24 mb-3">
                        {item.foto ? (
                          <img
                            src={item.foto}
                            alt={item.nama}
                            className="w-24 h-24 rounded-full object-cover ring-2 ring-emerald-100 dark:ring-emerald-900/50 shadow-md"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/40 dark:to-emerald-800/20 flex items-center justify-center ring-2 ring-emerald-100 dark:ring-emerald-900/50">
                            <User className="w-10 h-10 text-emerald-500" />
                          </div>
                        )}
                        {/* Hover actions */}
                        <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                          <Button
                            size="icon"
                            variant="secondary"
                            className="h-7 w-7"
                            onClick={() => openEdit(item)}
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="secondary"
                            className="h-7 w-7 text-red-600"
                            onClick={() => setDeleteTarget(item)}
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                      {/* Info */}
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm leading-tight">{item.nama}</h4>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">{item.jabatan}</p>
                      {/* Reorder buttons */}
                      <div className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0"
                          onClick={() => handleReorder(item, 'up')}
                          disabled={idx === 0 && !kepalaDesa}
                          title="Naik"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 w-7 p-0"
                          onClick={() => handleReorder(item, 'down')}
                          disabled={idx === perangkat.length - 1}
                          title="Turun"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </Button>
                        <span className="text-[10px] text-gray-400 ml-1">Urutan: {item.urutan}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md dark:bg-gray-900 dark:border dark:border-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              {editing ? 'Edit Perangkat Desa' : 'Tambah Perangkat Desa'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Photo Upload */}
            <div>
              <Label className="dark:text-gray-300">Foto</Label>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0 ring-2 ring-gray-200 dark:ring-gray-700">
                  {form.foto ? (
                    <img src={form.foto} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                  >
                    {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                    {uploading ? 'Mengupload...' : 'Upload Foto'}
                  </Button>
                  {form.foto && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-600 ml-2"
                      onClick={() => setForm(f => ({ ...f, foto: '' }))}
                    >
                      <X className="w-3 h-3 mr-1" />Hapus
                    </Button>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400">Format: JPG/PNG, maks 5MB</p>
                </div>
              </div>
              {/* Optional URL fallback */}
              <Input
                placeholder="Atau tempel URL foto di sini..."
                value={form.foto}
                onChange={e => setForm(f => ({ ...f, foto: e.target.value }))}
                className="mt-2"
              />
            </div>

            <div>
              <Label className="dark:text-gray-300">Nama <span className="text-red-500">*</span></Label>
              <Input
                value={form.nama}
                onChange={e => setForm(f => ({ ...f, nama: e.target.value }))}
                placeholder="Contoh: H. Ahmad Suryadi, S.Sos"
                className="mt-1"
              />
            </div>

            <div>
              <Label className="dark:text-gray-300">Jabatan <span className="text-red-500">*</span></Label>
              <Input
                value={form.jabatan}
                onChange={e => setForm(f => ({ ...f, jabatan: e.target.value }))}
                placeholder="Contoh: Kepala Desa, Sekretaris Desa, Kaur Keuangan"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Tip: Tulis "Kepala Desa" untuk menjadikan pimpinan utama (tampil di kartu besar).
              </p>
            </div>

            <div>
              <Label className="dark:text-gray-300">Urutan</Label>
              <Input
                type="number"
                min={1}
                value={form.urutan}
                onChange={e => setForm(f => ({ ...f, urutan: Number(e.target.value) }))}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Angka lebih kecil tampil lebih dulu.</p>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700 flex-1"
              >
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                {editing ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
              <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
                Batal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="dark:bg-gray-900 dark:border dark:border-gray-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="dark:text-white">Hapus Perangkat Desa?</AlertDialogTitle>
            <AlertDialogDescription className="dark:text-gray-400">
              Yakin ingin menghapus <strong className="text-gray-900 dark:text-white">{deleteTarget?.nama}</strong> ({deleteTarget?.jabatan})?
              Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {deleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, image, images, category, album } = body

    if (!title || !image) {
      return NextResponse.json({ error: 'Judul dan URL gambar utama harus diisi' }, { status: 400 })
    }

    const galeri = await db.galeri.update({
      where: { id },
      data: {
        title,
        image,
        images: images ?? null,
        category: category || 'umum',
        album: album && album.trim() ? album.trim() : 'Umum',
      },
    })

    return NextResponse.json({ galeri })
  } catch (error) {
    console.error('Update galeri error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await db.galeri.delete({ where: { id } })
    return NextResponse.json({ message: 'Galeri berhasil dihapus' })
  } catch (error) {
    console.error('Delete galeri error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

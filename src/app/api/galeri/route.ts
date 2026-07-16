import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const album = searchParams.get('album')
    const search = searchParams.get('search')?.trim()
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: any = {}
    if (category && category !== 'semua') where.category = category
    if (album && album !== 'semua') where.album = album
    if (search) where.title = { contains: search }

    const [galeri, total] = await Promise.all([
      db.galeri.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.galeri.count({ where }),
    ])

    return NextResponse.json({ galeri, total, page, limit })
  } catch (error) {
    console.error('Get galeri error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, image, images, category, album } = body

    if (!title || !image) {
      return NextResponse.json({ error: 'Judul dan URL gambar utama harus diisi' }, { status: 400 })
    }

    const galeri = await db.galeri.create({
      data: {
        title,
        image,
        images: images || null,
        category: category || 'umum',
        album: album && album.trim() ? album.trim() : 'Umum',
      },
    })

    return NextResponse.json({ galeri }, { status: 201 })
  } catch (error) {
    console.error('Create galeri error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

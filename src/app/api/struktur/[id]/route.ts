import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { nama, jabatan, foto, urutan } = body

    if (!nama || !jabatan) {
      return NextResponse.json({ error: 'Nama dan jabatan harus diisi' }, { status: 400 })
    }

    const existing = await db.strukturOrganisasi.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Data tidak ditemukan' }, { status: 404 })
    }

    const updated = await db.strukturOrganisasi.update({
      where: { id },
      data: {
        nama,
        jabatan,
        foto: foto === undefined ? existing.foto : (foto || null),
        urutan: urutan !== undefined ? Number(urutan) : existing.urutan,
      },
    })

    return NextResponse.json({ struktur: updated })
  } catch (error) {
    console.error('Update struktur error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const existing = await db.strukturOrganisasi.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Data tidak ditemukan' }, { status: 404 })
    }

    await db.strukturOrganisasi.delete({ where: { id } })

    return NextResponse.json({ message: 'Data berhasil dihapus' })
  } catch (error) {
    console.error('Delete struktur error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const struktur = await db.strukturOrganisasi.findMany({
      orderBy: { urutan: 'asc' },
    })

    return NextResponse.json({ struktur })
  } catch (error) {
    console.error('Get struktur error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { nama, jabatan, foto, urutan } = body

    if (!nama || !jabatan) {
      return NextResponse.json({ error: 'Nama dan jabatan harus diisi' }, { status: 400 })
    }

    // If urutan not provided, place at end
    let finalUrutan = urutan
    if (finalUrutan === undefined || finalUrutan === null) {
      const count = await db.strukturOrganisasi.count()
      finalUrutan = count + 1
    }

    const struktur = await db.strukturOrganisasi.create({
      data: {
        nama,
        jabatan,
        foto: foto || null,
        urutan: Number(finalUrutan),
      },
    })

    return NextResponse.json({ struktur }, { status: 201 })
  } catch (error) {
    console.error('Create struktur error:', error)
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 })
  }
}

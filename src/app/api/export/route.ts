import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Lazily import heavy libraries inside the handler so they don't break dev compilation.
async function getXLSX() {
  const mod = await import('xlsx')
  return mod
}

async function getPDFLib() {
  const mod = await import('pdf-lib')
  return mod as typeof import('pdf-lib')
}

interface ExportColumn {
  key: string
  label: string
  /** fraction (0-1) of the usable page width for this column in PDF */
  width: number
}

interface ExportConfig {
  title: string
  filename: string
  columns: ExportColumn[]
  query: () => Promise<any[]>
  /** optional value transformer (e.g. date formatting, booleans) */
  transform?: (row: any) => Record<string, string | number>
}

function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return '-'
  const date = typeof d === 'string' ? new Date(d) : d
  if (isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

const configs: Record<string, ExportConfig> = {
  berita: {
    title: 'Data Berita Desa',
    filename: 'data-berita',
    columns: [
      { key: 'judul', label: 'Judul', width: 0.25 },
      { key: 'konten', label: 'Konten', width: 0.4 },
      { key: 'penulis', label: 'Penulis', width: 0.15 },
      { key: 'status', label: 'Status', width: 0.1 },
      { key: 'tanggal', label: 'Tanggal', width: 0.1 },
    ],
    query: () => db.berita.findMany({
      orderBy: { createdAt: 'desc' },
      include: { author: { select: { name: true } } },
    }),
    transform: (r) => ({
      judul: r.title,
      konten: r.content,
      penulis: r.author?.name || '-',
      status: r.published ? 'Publish' : 'Draft',
      tanggal: fmtDate(r.createdAt),
    }),
  },
  pengumuman: {
    title: 'Data Pengumuman Desa',
    filename: 'data-pengumuman',
    columns: [
      { key: 'judul', label: 'Judul', width: 0.3 },
      { key: 'konten', label: 'Konten', width: 0.35 },
      { key: 'prioritas', label: 'Prioritas', width: 0.13 },
      { key: 'status', label: 'Status', width: 0.12 },
      { key: 'tanggal', label: 'Tanggal', width: 0.1 },
    ],
    query: () => db.pengumuman.findMany({ orderBy: { createdAt: 'desc' } }),
    transform: (r) => ({
      judul: r.title,
      konten: r.content,
      prioritas: r.priority,
      status: r.published ? 'Publish' : 'Draft',
      tanggal: fmtDate(r.createdAt),
    }),
  },
  galeri: {
    title: 'Data Galeri Desa',
    filename: 'data-galeri',
    columns: [
      { key: 'judul', label: 'Judul', width: 0.25 },
      { key: 'album', label: 'Album', width: 0.18 },
      { key: 'kategori', label: 'Kategori', width: 0.15 },
      { key: 'gambar', label: 'URL Gambar', width: 0.32 },
      { key: 'tanggal', label: 'Tanggal', width: 0.1 },
    ],
    query: () => db.galeri.findMany({ orderBy: { createdAt: 'desc' } }),
    transform: (r) => ({
      judul: r.title,
      album: r.album,
      kategori: r.category,
      gambar: r.image,
      tanggal: fmtDate(r.createdAt),
    }),
  },
  surat: {
    title: 'Data Pengajuan Surat',
    filename: 'data-surat',
    columns: [
      { key: 'noSurat', label: 'No. Surat', width: 0.14 },
      { key: 'nama', label: 'Nama', width: 0.16 },
      { key: 'nik', label: 'NIK', width: 0.14 },
      { key: 'jenis', label: 'Jenis Surat', width: 0.13 },
      { key: 'status', label: 'Status', width: 0.11 },
      { key: 'keterangan', label: 'Keterangan', width: 0.22 },
      { key: 'tanggal', label: 'Tanggal', width: 0.1 },
    ],
    query: () => db.suratPengajuan.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } } },
    }),
    transform: (r) => ({
      noSurat: r.noSurat || '-',
      nama: r.nama,
      nik: r.nik,
      jenis: r.jenisSurat,
      status: r.status,
      keterangan: r.keterangan || '-',
      tanggal: fmtDate(r.createdAt),
    }),
  },
  penduduk: {
    title: 'Data Penduduk Desa',
    filename: 'data-penduduk',
    columns: [
      { key: 'nik', label: 'NIK', width: 0.14 },
      { key: 'nama', label: 'Nama', width: 0.16 },
      { key: 'jk', label: 'Jenis Kelamin', width: 0.1 },
      { key: 'alamat', label: 'Alamat', width: 0.2 },
      { key: 'rtRw', label: 'RT/RW', width: 0.07 },
      { key: 'pekerjaan', label: 'Pekerjaan', width: 0.11 },
      { key: 'agama', label: 'Agama', width: 0.08 },
      { key: 'pendidikan', label: 'Pendidikan', width: 0.08 },
      { key: 'status', label: 'Status', width: 0.06 },
    ],
    query: () => db.penduduk.findMany({ orderBy: { nama: 'asc' } }),
    transform: (r) => ({
      nik: r.nik,
      nama: r.nama,
      jk: r.jenisKelamin,
      alamat: r.alamat,
      rtRw: `${r.rt}/${r.rw}`,
      pekerjaan: r.pekerjaan,
      agama: r.agama,
      pendidikan: r.pendidikan,
      status: r.status,
    }),
  },
  kegiatan: {
    title: 'Data Kegiatan Desa',
    filename: 'data-kegiatan',
    columns: [
      { key: 'judul', label: 'Judul', width: 0.2 },
      { key: 'deskripsi', label: 'Deskripsi', width: 0.3 },
      { key: 'tanggal', label: 'Tanggal', width: 0.1 },
      { key: 'waktu', label: 'Waktu', width: 0.08 },
      { key: 'lokasi', label: 'Lokasi', width: 0.14 },
      { key: 'kategori', label: 'Kategori', width: 0.1 },
      { key: 'status', label: 'Status', width: 0.08 },
    ],
    query: () => db.kegiatan.findMany({ orderBy: { date: 'asc' } }),
    transform: (r) => ({
      judul: r.title,
      deskripsi: r.description || '-',
      tanggal: fmtDate(r.date),
      waktu: r.time || '-',
      lokasi: r.location || '-',
      kategori: r.category,
      status: r.status,
    }),
  },
}

/** Word-wrap text into lines that fit within maxWidth (in points). */
function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
  const words = String(text ?? '').split(/\s+/)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const test = current ? current + ' ' + word : word
    const width = font.widthOfTextAtSize(test, size)
    if (width <= maxWidth) {
      current = test
    } else {
      if (current) lines.push(current)
      // If single word is too long, hard-break by characters
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = ''
        for (const ch of word) {
          const t = chunk + ch
          if (font.widthOfTextAtSize(t, size) <= maxWidth) {
            chunk = t
          } else {
            if (chunk) lines.push(chunk)
            chunk = ch
          }
        }
        current = chunk
      } else {
        current = word
      }
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : ['']
}

const COL_HEADER = { r: 0.035, g: 0.388, b: 0.412 }   // #065f46
const COL_HEADER_TEXT = { r: 1, g: 1, b: 1 }
const COL_ROW_ALT = { r: 0.925, g: 0.992, b: 0.957 }   // #ecfdf5
const COL_TEXT = { r: 0.11, g: 0.122, b: 0.149 }       // #1f2937
const COL_MUTED = { r: 0.42, g: 0.44, b: 0.47 }
const COL_BORDER = { r: 0.898, g: 0.902, b: 0.914 }
const COL_ACCENT = { r: 0.024, g: 0.376, b: 0.412 }

/** Build a PDF with a header/kop, title, and a wrapped table. */
async function buildPDF(config: ExportConfig, rows: Record<string, string | number>[], profil: any): Promise<Buffer> {
  const { PDFDocument, StandardFonts, rgb } = await getPDFLib()

  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold)

  const A4_W = 595.28
  const A4_H = 841.89
  const margin = 40
  const usableWidth = A4_W - 2 * margin
  const colWidths = config.columns.map(c => c.width * usableWidth)
  const colX: number[] = []
  let acc = margin
  for (const w of colWidths) { colX.push(acc); acc += w }

  const namaDesa = profil?.namaDesa || 'Desa LIDI'
  const kec = profil?.kecamatan || 'Kecamatan Rana Mese'
  const kab = profil?.kabupaten || 'Kabupaten Manggarai Timur'

  const headerFontSize = 8.5
  const rowFontSize = 8
  const lineHeight = 11

  let page = doc.addPage([A4_W, A4_H])

  const drawKop = (p: any) => {
    let y = A4_H - margin
    p.drawText(namaDesa.toUpperCase(), { x: margin, y, size: 15, font: boldFont, color: rgb(COL_HEADER.r, COL_HEADER.g, COL_HEADER.b) })
    y -= 16
    p.drawText(`${kec} - ${kab}`, { x: margin, y, size: 10, font, color: rgb(COL_MUTED.r, COL_MUTED.g, COL_MUTED.b) })
    y -= 6
    p.drawLine({ start: { x: margin, y }, end: { x: A4_W - margin, y }, thickness: 1.5, color: rgb(COL_ACCENT.r, COL_ACCENT.g, COL_ACCENT.b) })
    return y - 18 // return y position below kop for next content
  }

  const drawTitle = (p: any, startY: number) => {
    let y = startY
    p.drawText(config.title, { x: margin, y, size: 13, font: boldFont, color: rgb(0.067, 0.094, 0.149) })
    y -= 14
    const subtitle = `Diunduh: ${new Date().toLocaleString('id-ID')}  |  Total: ${rows.length} data`
    p.drawText(subtitle, { x: margin, y, size: 9, font, color: rgb(COL_MUTED.r, COL_MUTED.g, COL_MUTED.b) })
    return y - 14
  }

  const drawTableHeader = (p: any, y: number) => {
    p.drawRectangle({ x: margin, y: y - 20, width: usableWidth, height: 20, color: rgb(COL_HEADER.r, COL_HEADER.g, COL_HEADER.b) })
    config.columns.forEach((c, i) => {
      p.drawText(c.label, { x: colX[i] + 4, y: y - 14, size: headerFontSize, font: boldFont, color: rgb(COL_HEADER_TEXT.r, COL_HEADER_TEXT.g, COL_HEADER_TEXT.b) })
    })
    return y - 20
  }

  let y = drawKop(page)
  y = drawTitle(page, y)
  y = drawTableHeader(page, y)

  const bottomLimit = margin + 30

  rows.forEach((row, idx) => {
    // compute wrapped lines per cell
    const cellLines = config.columns.map((c, i) =>
      wrapText(String(row[c.key] ?? ''), font, rowFontSize, colWidths[i] - 8)
    )
    const maxLines = Math.max(...cellLines.map(l => l.length), 1)
    const rowH = maxLines * lineHeight + 6

    // page break
    if (y - rowH < bottomLimit) {
      page = doc.addPage([A4_W, A4_H])
      y = A4_H - margin
      y = drawTableHeader(page, y)
    }

    const rowTop = y
    const rowBottom = y - rowH

    // alternating background
    if (idx % 2 === 0) {
      page.drawRectangle({ x: margin, y: rowBottom, width: usableWidth, height: rowH, color: rgb(COL_ROW_ALT.r, COL_ROW_ALT.g, COL_ROW_ALT.b) })
    }

    // draw cell text (lines stacked top-down)
    cellLines.forEach((lines, i) => {
      let ly = rowTop - 11
      for (const ln of lines) {
        page.drawText(ln, { x: colX[i] + 4, y: ly, size: rowFontSize, font, color: rgb(COL_TEXT.r, COL_TEXT.g, COL_TEXT.b) })
        ly -= lineHeight
      }
    })

    y = rowBottom
    // row separator
    page.drawLine({ start: { x: margin, y }, end: { x: A4_W - margin, y }, thickness: 0.5, color: rgb(COL_BORDER.r, COL_BORDER.g, COL_BORDER.b) })
  })

  // Footer page numbers
  const pages = doc.getPages()
  pages.forEach((p, i) => {
    p.drawText(
      `${namaDesa} - ${config.title}  |  Halaman ${i + 1} dari ${pages.length}`,
      { x: margin, y: 20, size: 8, font, color: rgb(COL_MUTED.r, COL_MUTED.g, COL_MUTED.b) }
    )
  })

  const bytes = await doc.save()
  return Buffer.from(bytes)
}

async function buildExcel(config: ExportConfig, rows: Record<string, string | number>[]): Promise<Buffer> {
  const XLSX = await getXLSX()
  // Build sheet with friendly headers
  const aoa: (string | number)[][] = []
  aoa.push(config.columns.map(c => c.label))
  for (const r of rows) {
    aoa.push(config.columns.map(c => r[c.key] ?? ''))
  }
  const ws = XLSX.utils.aoa_to_sheet(aoa)
  // set column widths
  ws['!cols'] = config.columns.map(c => ({ wch: Math.max(12, Math.round(c.width * 80)) }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Data')
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer
  return buf
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = (searchParams.get('type') || 'penduduk').toLowerCase()
    const format = (searchParams.get('format') || 'pdf').toLowerCase()

    const config = configs[type]
    if (!config) {
      return NextResponse.json(
        { error: 'Tipe export tidak valid. Gunakan: berita, pengumuman, galeri, surat, penduduk, kegiatan' },
        { status: 400 }
      )
    }
    if (format !== 'pdf' && format !== 'xlsx') {
      return NextResponse.json(
        { error: 'Format export tidak valid. Gunakan: pdf atau xlsx' },
        { status: 400 }
      )
    }

    const [rawData, profilRow] = await Promise.all([
      config.query(),
      db.profilDesa.findFirst(),
    ])

    const rows = rawData.map((r) => (config.transform ? config.transform(r) : r))

    if (rows.length === 0) {
      // Still return a valid file with just headers
    }

    if (format === 'pdf') {
      const buf = await buildPDF(config, rows, profilRow)
      return new NextResponse(buf, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${config.filename}.pdf"`,
        },
      })
    }

    // xlsx
    const buf = await buildExcel(config, rows)
    return new NextResponse(buf, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${config.filename}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Export data error:', error)
    const msg = error instanceof Error ? error.message : 'Terjadi kesalahan server saat export'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

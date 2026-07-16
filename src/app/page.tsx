'use client'

import { useAppStore } from '@/stores/useAppStore'
import { Navbar } from '@/components/user/Navbar'
import { Footer } from '@/components/user/Footer'
import { HeroSection } from '@/components/user/HeroSection'
import { SambutanSection } from '@/components/user/SambutanSection'
import { StatistikSection } from '@/components/user/StatistikSection'
import { PotensiSection } from '@/components/user/PotensiSection'
import { BeritaSection } from '@/components/user/BeritaSection'
import { PengumumanSection } from '@/components/user/PengumumanSection'
import { ProfilDesa } from '@/components/user/ProfilDesa'
import { BeritaPage, BeritaDetail } from '@/components/user/BeritaPage'
import { PengumumanPage } from '@/components/user/PengumumanPage'
import { GaleriPage } from '@/components/user/GaleriPage'
import { LayananSuratPage } from '@/components/user/LayananSuratPage'
import { KontakPage } from '@/components/user/KontakPage'
import { KegiatanPage } from '@/components/user/KegiatanPage'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { BeritaManager } from '@/components/admin/BeritaManager'
import { PengumumanManager } from '@/components/admin/PengumumanManager'
import { GaleriManager } from '@/components/admin/GaleriManager'
import { PendudukManager } from '@/components/admin/PendudukManager'
import { SuratManager } from '@/components/admin/SuratManager'
import { LaporanPage } from '@/components/admin/LaporanPage'
import { PengaturanPage } from '@/components/admin/PengaturanPage'
import { KegiatanManager } from '@/components/admin/KegiatanManager'
import { AgendaManager } from '@/components/admin/AgendaManager'
import { StrukturOrganisasiManager } from '@/components/admin/StrukturOrganisasiManager'
import { NotifikasiManager } from '@/components/admin/NotifikasiManager'
import { AdminLoginPage } from '@/components/admin/AdminLoginPage'
import { useAuthStore } from '@/stores/useAuthStore'
import { WhatsAppButton } from '@/components/user/WhatsAppButton'

function UserLayout() {
  const { currentPage } = useAppStore()

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <>
            <HeroSection />
            <SambutanSection />
            <StatistikSection />
            <PotensiSection />
            <BeritaSection />
            <PengumumanSection />
          </>
        )
      case 'profil':
        return <ProfilDesa />
      case 'potensi':
        return <PotensiSection />
      case 'berita':
        return <BeritaPage />
      case 'berita-detail':
        return <BeritaDetail />
      case 'pengumuman':
        return <PengumumanPage />
      case 'kegiatan':
        return <KegiatanPage />
      case 'galeri':
        return <GaleriPage />
      case 'layanan-surat':
        return <LayananSuratPage />
      case 'kontak':
        return <KontakPage />
      default:
        return <HeroSection />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        {renderPage()}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

function AdminLayout() {
  const { currentAdminPage, adminDarkMode } = useAppStore()

  const renderPage = () => {
    switch (currentAdminPage) {
      case 'dashboard':
        return <AdminDashboard />
      case 'berita':
        return <BeritaManager />
      case 'pengumuman':
        return <PengumumanManager />
      case 'galeri':
        return <GaleriManager />
      case 'penduduk':
        return <PendudukManager />
      case 'surat':
        return <SuratManager />
      case 'kegiatan':
        return <KegiatanManager />
      case 'agenda':
        return <AgendaManager />
      case 'struktur':
        return <StrukturOrganisasiManager />
      case 'notifikasi':
        return <NotifikasiManager />
      case 'laporan':
        return <LaporanPage />
      case 'pengaturan':
        return <PengaturanPage />
      default:
        return <AdminDashboard />
    }
  }

  return (
    <div className={`flex h-screen ${adminDarkMode ? 'dark bg-gray-950' : 'bg-gray-50'}`}>
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default function Home() {
  const { viewMode } = useAppStore()
  const { isAuthenticated } = useAuthStore()

  // Gate: admin panel requires authentication
  if (viewMode === 'admin') {
    return isAuthenticated ? <AdminLayout /> : <AdminLoginPage />
  }

  return <UserLayout />
}

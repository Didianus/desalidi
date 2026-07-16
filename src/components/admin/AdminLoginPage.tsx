'use client'

import { useState } from 'react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useAppStore } from '@/stores/useAppStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { LogIn, Loader2, Trees, ArrowLeft, ShieldCheck, Eye, EyeOff } from 'lucide-react'

export function AdminLoginPage() {
  const { toast } = useToast()
  const { login } = useAuthStore()
  const { setViewMode } = useAppStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) {
      toast({ title: 'Data belum lengkap', description: 'Username dan password harus diisi', variant: 'destructive' })
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Login gagal')

      // Only admin & kepala_desa may enter the admin panel
      if (data.user.role !== 'admin' && data.user.role !== 'kepala_desa') {
        toast({
          title: 'Akses Ditolak',
          description: 'Akun warga tidak dapat mengakses Panel Admin.',
          variant: 'destructive',
        })
        setLoading(false)
        return
      }

      login(data.user, data.token)
      toast({ title: 'Login Berhasil', description: `Selamat datang, ${data.user.name}` })
    } catch (err: any) {
      toast({ title: 'Login Gagal', description: err.message || 'Username atau password salah', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl -translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      <div className="relative w-full max-w-md">
        {/* Back button */}
        <button
          onClick={() => setViewMode('user')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-700 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Kembali ke Website
        </button>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-700 rounded-2xl shadow-lg mb-4">
              <Trees className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Panel Admin</h1>
            <p className="text-gray-500 mt-1 text-sm">Desa LIDI — Manggarai Timur, NTT</p>
            <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Area Khusus Admin
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="username" className="text-gray-700">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username admin"
                className="mt-1.5"
                autoComplete="username"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-gray-700">Password</Label>
              <div className="relative mt-1.5">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-700 hover:bg-emerald-800 py-6 text-base shadow-md"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <LogIn className="w-5 h-5 mr-2" />}
              {loading ? 'Memproses...' : 'Masuk ke Panel Admin'}
            </Button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 p-4 bg-emerald-50/70 rounded-xl border border-emerald-100">
            <p className="text-xs font-semibold text-emerald-800 mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Akun Demo Admin
            </p>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-emerald-700">Administrator</span>
                <code className="bg-white px-2 py-0.5 rounded text-emerald-700 border border-emerald-200">admin / admin123</code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-emerald-700">Kepala Desa</span>
                <code className="bg-white px-2 py-0.5 rounded text-emerald-700 border border-emerald-200">kepala_desa / admin123</code>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Hanya admin dan kepala desa yang dapat mengelola sistem ini.
        </p>
      </div>
    </div>
  )
}

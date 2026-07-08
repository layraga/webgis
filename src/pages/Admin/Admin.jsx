import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'
import Map from '../../components/Map/Map'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { StatusPieChart, JenisBarChart, PaymentDoughnutChart } from '../../components/charts/DashboardCharts'
import WargaManagement from './WargaManagement'
import SampahManagement from './SampahManagement'
import PaymentManagement from './PaymentManagement'

export default function Admin() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState({
    totalWarga: 0,
    totalSampah: 0,
    totalMenunggu: 0,
    totalProses: 0,
    totalSelesai: 0,
    totalBatal: 0,
    totalBelumBayar: 0,
    totalLunas: 0,
    totalTransporter: 0,
    // Untuk chart
    chartSampahStatus: { menunggu: 0, proses: 0, selesai: 0, batal: 0 },
    chartJenisSampah: { organik: 0, anorganik: 0, b3: 0, campuran: 0 },
    chartPayment: { lunas: 0, belum_bayar: 0 }
  })
  const [wargaList, setWargaList] = useState([])

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      navigate('/login')
      return
    }
    setUser(user)
    await fetchAllData()
  }

  const fetchAllData = async () => {
    setLoading(true)
    try {
      // Fetch warga
      const { data: warga } = await supabase.from('warga').select('*')
      setWargaList(warga || [])

      // Fetch sampah
      const { data: sampah } = await supabase
        .from('sampah')
        .select('*')
        .order('created_at', { ascending: false })

      // Fetch pembayaran
      const { data: pembayaran } = await supabase
        .from('pembayaran')
        .select('*')

      // Fetch transporter
      const { data: transporters } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'transporter')

      // Hitung statistik untuk chart
      const menunggu = sampah?.filter(s => s.status === 'menunggu').length || 0
      const proses = sampah?.filter(s => s.status === 'proses').length || 0
      const selesai = sampah?.filter(s => s.status === 'selesai').length || 0
      const batal = sampah?.filter(s => s.status === 'batal').length || 0

      const organik = sampah?.filter(s => s.jenis_sampah === 'organik').length || 0
      const anorganik = sampah?.filter(s => s.jenis_sampah === 'anorganik').length || 0
      const b3 = sampah?.filter(s => s.jenis_sampah === 'b3').length || 0
      const campuran = sampah?.filter(s => s.jenis_sampah === 'campuran').length || 0

      const lunas = pembayaran?.filter(p => p.status === 'lunas').length || 0
      const belum_bayar = pembayaran?.filter(p => p.status === 'belum_bayar').length || 0

      setStats({
        totalWarga: warga?.length || 0,
        totalSampah: sampah?.length || 0,
        totalMenunggu: menunggu,
        totalProses: proses,
        totalSelesai: selesai,
        totalBatal: batal,
        totalBelumBayar: belum_bayar,
        totalLunas: lunas,
        totalTransporter: transporters?.length || 0,
        chartSampahStatus: { menunggu, proses, selesai, batal },
        chartJenisSampah: { organik, anorganik, b3, campuran },
        chartPayment: { lunas, belum_bayar }
      })

    } catch (error) {
      console.error('Error fetching data:', error)
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('👋 Sampai jumpa!')
    navigate('/login')
  }

  if (loading) return <LoadingSpinner message="Memuat dashboard admin..." />

  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
    { id: 'warga', label: '👤 Warga', icon: '👤' },
    { id: 'sampah', label: '🗑️ Sampah', icon: '🗑️' },
    { id: 'payment', label: '💰 Pembayaran', icon: '💰' }
  ]

  const mapData = wargaList.map(w => ({ ...w }))

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Navbar Premium */}
      <nav style={{
        background: 'linear-gradient(135deg, #0f172a, #1e293b)',
        color: 'white',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 4px 30px rgba(0,0,0,0.2)',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #6366f1, #14b8a6)',
            padding: '10px',
            borderRadius: '14px',
            fontSize: '22px',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>🌿</div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 'bold' }}>Eco<span style={{ color: '#818cf8' }}>GIS</span></h1>
            <p style={{ fontSize: '11px', opacity: 0.6 }}>Admin Dashboard</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ 
            fontSize: '13px', 
            opacity: 0.7,
            display: 'none',
            '@media(min-width:640px)': { display: 'inline' }
          }}>
            {user?.email}
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'white',
              padding: '8px 18px',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              fontSize: '13px'
            }}
            onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.15)'}
            onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.08)'}
          >
            🚪 Logout
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px', paddingBottom: '40px' }}>
        {/* Tab Navigation Premium */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '6px',
          display: 'flex',
          gap: '6px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          marginBottom: '24px',
          flexWrap: 'wrap',
          overflow: 'auto'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: '12px 20px',
                borderRadius: '12px',
                border: 'none',
                background: activeTab === tab.id ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#64748b',
                fontWeight: activeTab === tab.id ? '600' : '400',
                cursor: 'pointer',
                transition: 'all 0.3s',
                fontSize: '14px',
                minWidth: '80px',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="animate-fade-in-up">
            {/* Stat Cards Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '24px'
            }}>
              <StatCard icon="👤" title="Total Warga" value={stats.totalWarga} color="#8b5cf6" />
              <StatCard icon="🗑️" title="Total Sampah" value={stats.totalSampah} color="#3b82f6" />
              <StatCard icon="⏳" title="Menunggu Jemput" value={stats.totalMenunggu} color="#f59e0b" />
              <StatCard icon="🔄" title="Proses" value={stats.totalProses} color="#3b82f6" />
              <StatCard icon="✅" title="Selesai" value={stats.totalSelesai} color="#22c55e" />
              <StatCard icon="💰" title="Belum Bayar" value={stats.totalBelumBayar} color="#ef4444" />
              <StatCard icon="💳" title="Lunas" value={stats.totalLunas} color="#22c55e" />
              <StatCard icon="🚛" title="Transporter" value={stats.totalTransporter} color="#06b6d4" />
            </div>

            {/* Charts Section */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '20px',
              marginBottom: '24px'
            }}>
              <div className="chart-container">
                <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', marginBottom: '16px' }}>
                  📊 Status Sampah
                </h4>
                <div style={{ maxWidth: '280px', margin: '0 auto' }}>
                  <StatusPieChart data={stats.chartSampahStatus} />
                </div>
              </div>

              <div className="chart-container">
                <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', marginBottom: '16px' }}>
                  📊 Jenis Sampah
                </h4>
                <div style={{ height: '240px' }}>
                  <JenisBarChart data={stats.chartJenisSampah} />
                </div>
              </div>

              <div className="chart-container">
                <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', marginBottom: '16px' }}>
                  💰 Status Pembayaran
                </h4>
                <div style={{ maxWidth: '240px', margin: '0 auto' }}>
                  <PaymentDoughnutChart data={stats.chartPayment} />
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="card-premium" style={{ padding: '20px' }}>
              <h3 style={{ fontWeight: '600', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
                📍 Sebaran Lokasi Warga ({wargaList.length})
              </h3>
              <div style={{ height: '420px', width: '100%' }}>
                <Map data={mapData} interactive={false} />
              </div>
            </div>
          </div>
        )}

        {/* Warga Tab */}
        {activeTab === 'warga' && (
          <WargaManagement wargaList={wargaList} onRefresh={fetchAllData} />
        )}

        {/* Sampah Tab */}
        {activeTab === 'sampah' && (
          <SampahManagement onRefresh={fetchAllData} />
        )}

        {/* Payment Tab */}
        {activeTab === 'payment' && (
          <PaymentManagement onRefresh={fetchAllData} />
        )}
      </div>
    </div>
  )
}
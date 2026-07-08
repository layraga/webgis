import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'
import Map from '../../components/Map/Map'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function Warga() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [wargaData, setWargaData] = useState(null)
  const [sampahList, setSampahList] = useState([])
  const [pembayaranList, setPembayaranList] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [location, setLocation] = useState(null)
  const [formData, setFormData] = useState({ name: '', alamat: '', phone: '' })
  const [sampahForm, setSampahForm] = useState({ jenis_sampah: 'organik', berat: '' })
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState({
    totalSampah: 0,
    menunggu: 0,
    selesai: 0,
    totalBayar: 0,
    lunas: 0
  })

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
    await fetchData(user.id)
  }

  const fetchData = async (userId) => {
    setLoading(true)
    
    try {
      const { data: warga, error: wargaError } = await supabase
        .from('warga')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (wargaError) {
        console.error('Error fetching warga:', wargaError)
      }

      if (warga) {
        setWargaData(warga)
        setFormData({ 
          name: warga.name || '', 
          alamat: warga.alamat || '', 
          phone: warga.phone || '' 
        })
        if (warga.lat && warga.lng) {
          setLocation({ lat: warga.lat, lng: warga.lng })
        }
      }

      if (warga?.id) {
        const { data: sampah } = await supabase
          .from('sampah')
          .select('*')
          .eq('warga_id', warga.id)
          .order('created_at', { ascending: false })
        setSampahList(sampah || [])

        const { data: pembayaran } = await supabase
          .from('pembayaran')
          .select('*')
          .eq('warga_id', warga.id)
          .order('created_at', { ascending: false })
        setPembayaranList(pembayaran || [])

        setStats({
          totalSampah: sampah?.length || 0,
          menunggu: sampah?.filter(s => s.status === 'menunggu').length || 0,
          selesai: sampah?.filter(s => s.status === 'selesai').length || 0,
          totalBayar: pembayaran?.length || 0,
          lunas: pembayaran?.filter(p => p.status === 'lunas').length || 0
        })
      }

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

  const handleSaveWarga = async (e) => {
    e.preventDefault()
    if (!location) {
      toast.error('⚠️ Tentukan lokasi rumah di peta!')
      return
    }

    try {
      const wargaPayload = {
        user_id: user.id,
        name: formData.name,
        alamat: formData.alamat,
        phone: formData.phone,
        lat: location.lat,
        lng: location.lng,
        location: `POINT(${location.lng} ${location.lat})`
      }

      let error
      if (wargaData?.id) {
        const { error: updateError } = await supabase
          .from('warga')
          .update(wargaPayload)
          .eq('id', wargaData.id)
        error = updateError
      } else {
        const { error: insertError } = await supabase
          .from('warga')
          .insert(wargaPayload)
        error = insertError
      }

      if (error) throw error

      toast.success('✅ Data berhasil disimpan!')
      setShowForm(false)
      fetchData(user.id)
    } catch (error) {
      toast.error('❌ Gagal menyimpan data: ' + error.message)
    }
  }

  const handleRequestSampah = async (e) => {
    e.preventDefault()
    if (!wargaData) {
      toast.error('⚠️ Lengkapi data diri terlebih dahulu!')
      return
    }
    if (!sampahForm.berat || parseFloat(sampahForm.berat) <= 0) {
      toast.error('⚠️ Masukkan berat sampah!')
      return
    }

    try {
      const { error } = await supabase
        .from('sampah')
        .insert({
          warga_id: wargaData.id,
          jenis_sampah: sampahForm.jenis_sampah,
          berat: parseFloat(sampahForm.berat),
          status: 'menunggu'
        })

      if (error) throw error

      toast.success('🚛 Request pengangkutan berhasil!')
      setSampahForm({ jenis_sampah: 'organik', berat: '' })
      fetchData(user.id)
    } catch (error) {
      toast.error('❌ Gagal request sampah: ' + error.message)
    }
  }

  const getStatusBadge = (status) => {
    const config = {
      menunggu: 'badge-warning',
      proses: 'badge-info',
      selesai: 'badge-success',
      batal: 'badge-danger'
    }
    const label = {
      menunggu: '⏳ Menunggu',
      proses: '🔄 Proses',
      selesai: '✅ Selesai',
      batal: '❌ Batal'
    }
    return <span className={`badge ${config[status] || 'badge-warning'}`}>{label[status] || status}</span>
  }

  const getJenisIcon = (jenis) => {
    const icons = {
      organik: '🌿',
      anorganik: '🧴',
      b3: '☣️',
      campuran: '🔄'
    }
    return icons[jenis] || '🗑️'
  }

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number || 0)
  }

  const mapData = wargaData ? [{ ...wargaData }] : []

  if (loading) return <LoadingSpinner message="Memuat dashboard..." />

  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'profile', label: '👤 Profil' },
    { id: 'sampah', label: '🗑️ Sampah' },
    { id: 'payment', label: '💰 Pembayaran' }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      {/* Navbar Premium */}
      <nav style={{
        background: 'linear-gradient(135deg, #0f172a, #1e293b)',
        color: 'white',
        padding: '16px 24px',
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
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            padding: '10px',
            borderRadius: '14px',
            fontSize: '20px',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>🏠</div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 'bold' }}>Eco<span style={{ color: '#4ade80' }}>GIS</span></h1>
            <p style={{ fontSize: '11px', opacity: 0.6 }}>Warga Dashboard</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', opacity: 0.7 }}>{user?.email}</span>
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

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', paddingBottom: '40px' }}>
        {/* Tab Navigation */}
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
                padding: '12px 16px',
                borderRadius: '12px',
                border: 'none',
                background: activeTab === tab.id ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'transparent',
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
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '16px',
              marginBottom: '24px'
            }}>
              <StatCard icon="🗑️" title="Total Sampah" value={stats.totalSampah} color="#3b82f6" />
              <StatCard icon="⏳" title="Menunggu Jemput" value={stats.menunggu} color="#f59e0b" />
              <StatCard icon="✅" title="Selesai Diangkut" value={stats.selesai} color="#22c55e" />
              <StatCard icon="💰" title="Total Pembayaran" value={stats.totalBayar} color="#8b5cf6" />
              <StatCard icon="💳" title="Lunas" value={stats.lunas} color="#22c55e" />
            </div>

            <div className="card-premium" style={{ padding: '20px' }}>
              <h3 style={{ fontWeight: '600', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
                📍 Lokasi Rumah
              </h3>
              <div style={{ height: '380px', width: '100%' }}>
                <Map 
                  data={mapData} 
                  selectedMarker={location} 
                  setLatLng={setLocation}
                  interactive={true}
                />
              </div>
              {location && (
                <div style={{
                  marginTop: '12px',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #dbeafe, #eff6ff)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  color: '#1e40af',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px'
                }}>
                  <span>📍 {location.lat.toFixed(6)}, {location.lng.toFixed(6)}</span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    Klik peta untuk mengubah lokasi
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="card-premium animate-fade-in-up" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#0f172a' }}>👤 Data Diri</h2>
              <button
                onClick={() => setShowForm(!showForm)}
                className="btn-secondary"
                style={{ padding: '10px 20px', fontSize: '14px' }}
              >
                {showForm ? '✕ Tutup' : '✏️ Edit Profil'}
              </button>
            </div>

            {showForm ? (
              <form onSubmit={handleSaveWarga} style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>Nama Lengkap *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="input-premium"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>Alamat *</label>
                  <input
                    type="text"
                    value={formData.alamat}
                    onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                    className="input-premium"
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>No. Telepon</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="input-premium"
                    placeholder="081234567890"
                  />
                </div>
                {!location && (
                  <p style={{ color: '#f59e0b', fontSize: '14px', padding: '8px 12px', background: '#fef3c7', borderRadius: '8px' }}>
                    ⚠️ Klik pada peta untuk menentukan lokasi rumah
                  </p>
                )}
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  💾 Simpan Data
                </button>
              </form>
            ) : (
              <div style={{ 
                display: 'grid', 
                gap: '12px', 
                background: '#f8fafc', 
                padding: '24px', 
                borderRadius: '12px' 
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <p><strong style={{ color: '#1e293b' }}>Nama:</strong></p>
                  <p style={{ color: '#475569' }}>{wargaData?.name || '-'}</p>
                  <p><strong style={{ color: '#1e293b' }}>Alamat:</strong></p>
                  <p style={{ color: '#475569' }}>{wargaData?.alamat || '-'}</p>
                  <p><strong style={{ color: '#1e293b' }}>Telepon:</strong></p>
                  <p style={{ color: '#475569' }}>{wargaData?.phone || '-'}</p>
                  <p><strong style={{ color: '#1e293b' }}>Koordinat:</strong></p>
                  <p style={{ color: '#475569' }}>
                    {wargaData?.lat && wargaData?.lng 
                      ? `${wargaData.lat.toFixed(6)}, ${wargaData.lng.toFixed(6)}` 
                      : '-'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sampah Tab */}
        {activeTab === 'sampah' && (
          <div className="animate-fade-in-up" style={{ display: 'grid', gap: '20px' }}>
            <div className="card-premium" style={{ padding: '24px' }}>
              <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
                🗑️ Request Jemput Sampah
              </h3>
              <form onSubmit={handleRequestSampah} style={{ display: 'grid', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                    Jenis Sampah
                  </label>
                  <select
                    value={sampahForm.jenis_sampah}
                    onChange={(e) => setSampahForm({...sampahForm, jenis_sampah: e.target.value})}
                    className="input-premium"
                  >
                    <option value="organik">🌿 Organik</option>
                    <option value="anorganik">🧴 Anorganik</option>
                    <option value="b3">☣️ B3 (Berbahaya)</option>
                    <option value="campuran">🔄 Campuran</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                    Berat (kg) *
                  </label>
                  <input
                    type="number"
                    value={sampahForm.berat}
                    onChange={(e) => setSampahForm({...sampahForm, berat: e.target.value})}
                    className="input-premium"
                    placeholder="Masukkan berat sampah"
                    min="0.5"
                    step="0.5"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  🚛 Request Jemput
                </button>
              </form>
            </div>

            <div className="card-premium" style={{ padding: '24px' }}>
              <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
                📋 Riwayat Sampah ({sampahList.length})
              </h3>
              {sampahList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                  <p style={{ fontSize: '40px', marginBottom: '8px' }}>🧹</p>
                  <p>Belum ada riwayat sampah</p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '8px' }}>
                  {sampahList.map((item, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '14px 18px',
                      background: '#f8fafc',
                      borderRadius: '12px',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#0f172a' }}>
                          {getJenisIcon(item.jenis_sampah)} {item.jenis_sampah}
                        </p>
                        <p style={{ fontSize: '13px', color: '#64748b' }}>{item.berat} kg</p>
                        <p style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {new Date(item.created_at).toLocaleDateString('id-ID', { 
                            day: 'numeric', month: 'short', year: 'numeric', 
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Payment Tab */}
        {activeTab === 'payment' && (
          <div className="card-premium animate-fade-in-up" style={{ padding: '24px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
              💰 Riwayat Pembayaran ({pembayaranList.length})
            </h3>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <div style={{
                padding: '16px',
                background: '#f8fafc',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>Total</p>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#0f172a' }}>
                  {pembayaranList.length}
                </p>
              </div>
              <div style={{
                padding: '16px',
                background: '#dcfce7',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <p style={{ fontSize: '12px', color: '#166534' }}>✅ Lunas</p>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#166534' }}>
                  {pembayaranList.filter(p => p.status === 'lunas').length}
                </p>
              </div>
              <div style={{
                padding: '16px',
                background: '#fee2e2',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <p style={{ fontSize: '12px', color: '#991b1b' }}>❌ Belum</p>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#991b1b' }}>
                  {pembayaranList.filter(p => p.status === 'belum_bayar').length}
                </p>
              </div>
            </div>

            {pembayaranList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                <p style={{ fontSize: '40px', marginBottom: '8px' }}>💳</p>
                <p>Belum ada riwayat pembayaran</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {pembayaranList.map((item, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '14px 18px',
                    background: item.status === 'lunas' ? '#f0fdf4' : '#fef2f2',
                    borderRadius: '12px',
                    flexWrap: 'wrap',
                    gap: '8px',
                    borderLeft: `4px solid ${item.status === 'lunas' ? '#22c55e' : '#ef4444'}`
                  }}>
                    <div>
                      <p style={{ fontWeight: '600', color: '#0f172a' }}>
                        {formatRupiah(item.amount)}
                      </p>
                      <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {new Date(item.created_at).toLocaleDateString('id-ID', { 
                          day: 'numeric', month: 'long', year: 'numeric' 
                        })}
                      </p>
                    </div>
                    <span className={`badge ${item.status === 'lunas' ? 'badge-success' : 'badge-danger'}`}>
                      {item.status === 'lunas' ? '✅ Lunas' : '❌ Belum'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
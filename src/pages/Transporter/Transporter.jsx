import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'
import Map from '../../components/Map/Map'
import StatCard from '../../components/common/StatCard'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function Transporter() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [wargaData, setWargaData] = useState({})
  const [historyTasks, setHistoryTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState({
    menunggu: 0,
    proses: 0,
    selesai: 0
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
    await fetchTasks()
  }

  const fetchTasks = async () => {
    setLoading(true)
    
    try {
      const { data: tasksData } = await supabase
        .from('sampah')
        .select('*')
        .in('status', ['menunggu', 'proses'])
        .order('created_at', { ascending: true })

      setTasks(tasksData || [])

      const { data: historyData } = await supabase
        .from('sampah')
        .select('*')
        .eq('transporter_id', user?.id)
        .eq('status', 'selesai')
        .order('created_at', { ascending: false })
        .limit(10)

      setHistoryTasks(historyData || [])

      setStats({
        menunggu: tasksData?.filter(t => t.status === 'menunggu').length || 0,
        proses: tasksData?.filter(t => t.status === 'proses').length || 0,
        selesai: historyData?.length || 0
      })

      const wargaIds = [...new Set(tasksData?.map(t => t.warga_id) || [])]
      if (wargaIds.length > 0) {
        const { data: warga } = await supabase
          .from('warga')
          .select('*')
          .in('id', wargaIds)
        
        const wargaMap = {}
        warga?.forEach(w => { wargaMap[w.id] = w })
        setWargaData(wargaMap)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('👋 Sampai jumpa!')
    navigate('/login')
  }

  const handleTakeTask = async (taskId) => {
    try {
      const { error } = await supabase
        .from('sampah')
        .update({ 
          status: 'proses', 
          transporter_id: user.id, 
          tanggal_jemput: new Date().toISOString() 
        })
        .eq('id', taskId)

      if (error) throw error

      toast.success('🚛 Tugas berhasil diambil!')
      fetchTasks()
    } catch (error) {
      toast.error('❌ Gagal mengambil tugas: ' + error.message)
    }
  }

  const handleCompleteTask = async (taskId) => {
    try {
      const { error } = await supabase
        .from('sampah')
        .update({ 
          status: 'selesai',
          tanggal_jemput: new Date().toISOString()
        })
        .eq('id', taskId)

      if (error) throw error

      toast.success('✅ Tugas selesai! 🎉')
      fetchTasks()
    } catch (error) {
      toast.error('❌ Gagal menyelesaikan tugas: ' + error.message)
    }
  }

  const getStatusBadge = (status) => {
    const config = {
      menunggu: 'badge-warning',
      proses: 'badge-info',
      selesai: 'badge-success'
    }
    const label = {
      menunggu: '⏳ Menunggu',
      proses: '🔄 Proses',
      selesai: '✅ Selesai'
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

  const mapData = Object.values(wargaData).map(w => ({ ...w }))

  if (loading) return <LoadingSpinner message="Memuat data pengangkutan..." />

  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'tasks', label: '📋 Tugas' },
    { id: 'history', label: '📜 Riwayat' }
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
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            padding: '10px',
            borderRadius: '14px',
            fontSize: '20px',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>🚛</div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 'bold' }}>Eco<span style={{ color: '#60a5fa' }}>GIS</span></h1>
            <p style={{ fontSize: '11px', opacity: 0.6 }}>Transporter Dashboard</p>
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
                background: activeTab === tab.id ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'transparent',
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
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '24px'
            }}>
              <StatCard icon="⏳" title="Menunggu Diambil" value={stats.menunggu} color="#f59e0b" />
              <StatCard icon="🔄" title="Dalam Proses" value={stats.proses} color="#3b82f6" />
              <StatCard icon="✅" title="Selesai" value={stats.selesai} color="#22c55e" />
            </div>

            <div className="card-premium" style={{ padding: '20px', marginBottom: '20px' }}>
              <h3 style={{ fontWeight: '600', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
                📍 Lokasi Warga dengan Tugas Aktif
              </h3>
              <div style={{ height: '380px', width: '100%' }}>
                <Map data={mapData} interactive={false} />
              </div>
            </div>

            {tasks.length > 0 && (
              <div className="card-premium" style={{ padding: '24px' }}>
                <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
                  📋 Tugas Terbaru
                </h3>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {tasks.slice(0, 3).map((task) => {
                    const warga = wargaData[task.warga_id]
                    return (
                      <div key={task.id} style={{
                        padding: '14px 18px',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        background: task.status === 'proses' ? '#f0f9ff' : 'white'
                      }}>
                        <div>
                          <p style={{ fontWeight: '500', color: '#0f172a' }}>
                            {warga?.name || 'Unknown'} - {getJenisIcon(task.jenis_sampah)} {task.jenis_sampah}
                          </p>
                          <p style={{ fontSize: '13px', color: '#64748b' }}>{task.berat} kg</p>
                        </div>
                        {getStatusBadge(task.status)}
                      </div>
                    )
                  })}
                  {tasks.length > 3 && (
                    <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '13px', marginTop: '8px' }}>
                      +{tasks.length - 3} tugas lainnya...
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="card-premium animate-fade-in-up" style={{ padding: '24px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
              📋 Daftar Tugas ({tasks.length})
            </h3>
            
            {tasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <p style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</p>
                <p style={{ color: '#64748b', fontSize: '16px' }}>Semua tugas selesai! Istirahat dulu 😊</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {tasks.map((task) => {
                  const warga = wargaData[task.warga_id]
                  return (
                    <div key={task.id} style={{
                      padding: '18px',
                      border: '1px solid var(--border-color)',
                      borderRadius: '14px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      transition: 'all 0.3s',
                      background: task.status === 'proses' ? '#f0f9ff' : 'white'
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '16px' }}>
                            {warga?.name || 'Unknown'}
                          </span>
                          {getStatusBadge(task.status)}
                        </div>
                        <p style={{ fontSize: '14px', color: '#475569' }}>
                          🗑️ {getJenisIcon(task.jenis_sampah)} {task.jenis_sampah} - {task.berat} kg
                        </p>
                        {warga && (
                          <>
                            <p style={{ fontSize: '14px', color: '#64748b' }}>📍 {warga.alamat}</p>
                            {warga.phone && (
                              <p style={{ fontSize: '14px', color: '#64748b' }}>📞 {warga.phone}</p>
                            )}
                          </>
                        )}
                        <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                          Dikirim: {new Date(task.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {task.status === 'menunggu' && (
                          <button
                            onClick={() => handleTakeTask(task.id)}
                            className="btn-secondary"
                            style={{ padding: '10px 18px', fontSize: '14px' }}
                          >
                            📥 Ambil
                          </button>
                        )}
                        {task.status === 'proses' && task.transporter_id === user.id && (
                          <button
                            onClick={() => handleCompleteTask(task.id)}
                            className="btn-primary"
                            style={{ padding: '10px 18px', fontSize: '14px' }}
                          >
                            ✅ Selesai
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="card-premium animate-fade-in-up" style={{ padding: '24px' }}>
            <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
              📜 Riwayat Tugas Selesai ({historyTasks.length})
            </h3>

            {historyTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <p style={{ fontSize: '48px', marginBottom: '12px' }}>📭</p>
                <p style={{ color: '#64748b', fontSize: '16px' }}>Belum ada riwayat tugas selesai</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {historyTasks.map((task) => {
                  const warga = wargaData[task.warga_id]
                  return (
                    <div key={task.id} style={{
                      padding: '14px 18px',
                      background: '#f0fdf4',
                      borderRadius: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                      borderLeft: '4px solid #22c55e'
                    }}>
                      <div>
                        <p style={{ fontWeight: '500', color: '#0f172a' }}>
                          {warga?.name || 'Unknown'} - {getJenisIcon(task.jenis_sampah)} {task.jenis_sampah}
                        </p>
                        <p style={{ fontSize: '13px', color: '#64748b' }}>{task.berat} kg</p>
                        <p style={{ fontSize: '11px', color: '#94a3b8' }}>
                          Selesai: {new Date(task.tanggal_jemput || task.updated_at).toLocaleDateString('id-ID', {
                            day: 'numeric', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <span className="badge badge-success">✅ Selesai</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

export default function SampahManagement({ onRefresh }) {
  const [sampahList, setSampahList] = useState([])
  const [wargaData, setWargaData] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data: sampah } = await supabase
        .from('sampah')
        .select('*')
        .order('created_at', { ascending: false })
      setSampahList(sampah || [])

      const wargaIds = [...new Set(sampah?.map(s => s.warga_id) || [])]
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
      console.error('Error fetching sampah:', error)
    }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('⚠️ Yakin ingin menghapus data sampah ini?')) return
    
    try {
      const { error } = await supabase
        .from('sampah')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('✅ Data sampah berhasil dihapus')
      fetchData()
      if (onRefresh) onRefresh()
    } catch (error) {
      toast.error('❌ Gagal menghapus: ' + error.message)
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

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Memuat data...</div>

  return (
    <div className="card-premium animate-fade-in-up">
      <div style={{ 
        padding: '20px', 
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h3 style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '18px' }}>
          🗑️ Data Sampah ({sampahList.length})
        </h3>
      </div>

      <div style={{ overflowX: 'auto', padding: '0 4px' }}>
        <table className="table-premium">
          <thead>
            <tr>
              <th>No</th>
              <th>Warga</th>
              <th>Jenis</th>
              <th>Berat</th>
              <th>Status</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sampahList.map((s, i) => {
              const warga = wargaData[s.warga_id]
              return (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td><strong>{warga?.name || 'Unknown'}</strong></td>
                  <td>{getJenisIcon(s.jenis_sampah)} {s.jenis_sampah}</td>
                  <td>{s.berat} kg</td>
                  <td>{getStatusBadge(s.status)}</td>
                  <td style={{ fontSize: '14px', color: '#475569' }}>
                    {new Date(s.created_at).toLocaleDateString('id-ID', { 
                      day: 'numeric', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </td>
                  <td>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="btn-danger"
                      style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
                    >
                      🗑️ Hapus
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {sampahList.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
            <p style={{ fontSize: '40px', marginBottom: '8px' }}>🧹</p>
            <p>Belum ada data sampah</p>
          </div>
        )}
      </div>
    </div>
  )
}
import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

export default function TransporterManagement({ onRefresh }) {
  const [transporters, setTransporters] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'transporter')
        .order('created_at', { ascending: true })
      setTransporters(data || [])
    } catch (error) {
      console.error('Error fetching transporters:', error)
    }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('⚠️ Yakin ingin menghapus data transporter ini?')) return
    
    try {
      // Delete from profiles (cascade akan menghapus dari auth.users juga)
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('✅ Data transporter berhasil dihapus')
      fetchData()
      if (onRefresh) onRefresh()
    } catch (error) {
      toast.error('❌ Gagal menghapus: ' + error.message)
    }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Memuat data...</div>

  return (
    <div className="card animate-fade-in-up" style={{ padding: '24px' }}>
      <h3 style={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '16px', fontSize: '18px' }}>
        🚛 Data Transporter ({transporters.length})
      </h3>

      {transporters.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
          <p style={{ fontSize: '40px', marginBottom: '8px' }}>🚛</p>
          <p>Belum ada transporter terdaftar</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '12px'
        }}>
          {transporters.map(t => (
            <div key={t.id} style={{
              padding: '16px 20px',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              transition: 'all 0.3s',
              background: 'white'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  color: 'white',
                  flexShrink: 0
                }}>🚛</div>
                <div>
                  <p style={{ fontWeight: '600', color: '#0f172a' }}>{t.name || t.email}</p>
                  <p style={{ fontSize: '13px', color: '#64748b' }}>{t.email}</p>
                  <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Bergabung: {new Date(t.created_at).toLocaleDateString('id-ID')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(t.id)}
                className="btn-danger"
                style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

export default function PaymentManagement({ onRefresh }) {
  const [payments, setPayments] = useState([])
  const [wargaData, setWargaData] = useState({})
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    warga_id: '',
    amount: '',
    status: 'belum_bayar'
  })
  const [wargaList, setWargaList] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data: paymentsData } = await supabase
        .from('pembayaran')
        .select('*')
        .order('created_at', { ascending: false })
      setPayments(paymentsData || [])

      const { data: warga } = await supabase.from('warga').select('*')
      setWargaList(warga || [])
      
      const wargaMap = {}
      warga?.forEach(w => { wargaMap[w.id] = w })
      setWargaData(wargaMap)

    } catch (error) {
      console.error('Error fetching payments:', error)
    }
    setLoading(false)
  }

  const handleAdd = () => {
    setFormData({ warga_id: '', amount: '', status: 'belum_bayar' })
    setShowModal(true)
  }

  const handleVerify = async (id) => {
    try {
      const { error } = await supabase
        .from('pembayaran')
        .update({ 
          status: 'lunas', 
          tanggal_bayar: new Date().toISOString() 
        })
        .eq('id', id)

      if (error) throw error

      toast.success('✅ Pembayaran berhasil diverifikasi!')
      fetchData()
      if (onRefresh) onRefresh()
    } catch (error) {
      toast.error('❌ Gagal verifikasi: ' + error.message)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('⚠️ Yakin ingin menghapus data pembayaran ini?')) return
    
    try {
      const { error } = await supabase
        .from('pembayaran')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('✅ Data pembayaran dihapus')
      fetchData()
      if (onRefresh) onRefresh()
    } catch (error) {
      toast.error('❌ Gagal menghapus: ' + error.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { error } = await supabase
        .from('pembayaran')
        .insert({
          warga_id: formData.warga_id,
          amount: parseFloat(formData.amount),
          status: formData.status
        })

      if (error) throw error

      toast.success('✅ Pembayaran berhasil ditambahkan!')
      setShowModal(false)
      fetchData()
      if (onRefresh) onRefresh()
    } catch (error) {
      toast.error('❌ Gagal menambahkan: ' + error.message)
    }
    setLoading(false)
  }

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(number)
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Memuat data...</div>

  return (
    <div className="card-premium animate-fade-in-up">
      <div style={{ 
        padding: '20px', 
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <h3 style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '18px' }}>
          💰 Data Pembayaran ({payments.length})
        </h3>
        <button onClick={handleAdd} className="btn-primary" style={{ padding: '10px 20px', fontSize: '14px' }}>
          ➕ Tambah Pembayaran
        </button>
      </div>

      <div style={{ overflowX: 'auto', padding: '0 4px' }}>
        <table className="table-premium">
          <thead>
            <tr>
              <th>No</th>
              <th>Warga</th>
              <th>Jumlah</th>
              <th>Status</th>
              <th>Tanggal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p, i) => {
              const warga = wargaData[p.warga_id]
              return (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td><strong>{warga?.name || 'Unknown'}</strong></td>
                  <td style={{ fontWeight: '600', color: '#0f172a' }}>{formatRupiah(p.amount)}</td>
                  <td>
                    <span className={`badge ${p.status === 'lunas' ? 'badge-success' : 'badge-danger'}`}>
                      {p.status === 'lunas' ? '✅ Lunas' : '❌ Belum'}
                    </span>
                  </td>
                  <td style={{ fontSize: '14px', color: '#475569' }}>
                    {new Date(p.created_at).toLocaleDateString('id-ID', { 
                      day: 'numeric', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {p.status === 'belum_bayar' && (
                        <button
                          onClick={() => handleVerify(p.id)}
                          className="btn-primary"
                          style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
                        >
                          ✅ Verifikasi
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="btn-danger"
                        style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {payments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
            <p style={{ fontSize: '40px', marginBottom: '8px' }}>💳</p>
            <p>Belum ada data pembayaran</p>
          </div>
        )}
      </div>

      {/* Modal Add Payment */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }} onClick={() => setShowModal(false)}>
          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '32px',
            maxWidth: '520px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            animation: 'fadeInUp 0.3s ease-out'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#0f172a', marginBottom: '20px' }}>
              ➕ Tambah Pembayaran
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                  Pilih Warga *
                </label>
                <select
                  value={formData.warga_id}
                  onChange={(e) => setFormData({...formData, warga_id: e.target.value})}
                  className="input-premium"
                  required
                >
                  <option value="">-- Pilih Warga --</option>
                  {wargaList.map(w => (
                    <option key={w.id} value={w.id}>{w.name} - {w.alamat}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                  Jumlah (Rp) *
                </label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="input-premium"
                  placeholder="50000"
                  required
                  min="0"
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="input-premium"
                >
                  <option value="belum_bayar">❌ Belum Bayar</option>
                  <option value="lunas">✅ Lunas</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  {loading ? '⏳ Menyimpan...' : '💾 Simpan'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  ❌ Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
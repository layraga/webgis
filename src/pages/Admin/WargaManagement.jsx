import React, { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { toast } from 'react-hot-toast'

export default function WargaManagement({ wargaList, onRefresh }) {
  const [showModal, setShowModal] = useState(false)
  const [editingWarga, setEditingWarga] = useState(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    alamat: '',
    phone: '',
    lat: '',
    lng: ''
  })

  const handleAdd = () => {
    setEditingWarga(null)
    setFormData({ name: '', alamat: '', phone: '', lat: '', lng: '' })
    setShowModal(true)
  }

  const handleEdit = (warga) => {
    setEditingWarga(warga)
    setFormData({
      name: warga.name || '',
      alamat: warga.alamat || '',
      phone: warga.phone || '',
      lat: warga.lat || '',
      lng: warga.lng || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('⚠️ Yakin ingin menghapus data warga ini?')) return
    
    try {
      const { error } = await supabase
        .from('warga')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('✅ Data warga berhasil dihapus')
      onRefresh()
    } catch (error) {
      toast.error('❌ Gagal menghapus: ' + error.message)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        name: formData.name,
        alamat: formData.alamat,
        phone: formData.phone,
        lat: parseFloat(formData.lat) || null,
        lng: parseFloat(formData.lng) || null
      }

      if (formData.lat && formData.lng) {
        payload.location = `POINT(${formData.lng} ${formData.lat})`
      }

      if (editingWarga) {
        const { error } = await supabase
          .from('warga')
          .update(payload)
          .eq('id', editingWarga.id)

        if (error) throw error
        toast.success('✅ Data warga berhasil diupdate')
      } else {
        const { data: { user } } = await supabase.auth.getUser()
        
        const { error } = await supabase
          .from('warga')
          .insert({
            ...payload,
            user_id: user.id
          })

        if (error) throw error
        toast.success('✅ Data warga berhasil ditambahkan')
      }

      setShowModal(false)
      onRefresh()
    } catch (error) {
      toast.error('❌ Gagal menyimpan: ' + error.message)
    }
    setLoading(false)
  }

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
          👤 Data Warga ({wargaList.length})
        </h3>
        <button onClick={handleAdd} className="btn-primary" style={{ padding: '10px 20px', fontSize: '14px' }}>
          ➕ Tambah Warga
        </button>
      </div>

      <div style={{ overflowX: 'auto', padding: '0 4px' }}>
        <table className="table-premium">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>Alamat</th>
              <th>Telepon</th>
              <th>Koordinat</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {wargaList.map((w, i) => (
              <tr key={w.id}>
                <td>{i + 1}</td>
                <td><strong>{w.name}</strong></td>
                <td>{w.alamat}</td>
                <td>{w.phone || '-'}</td>
                <td style={{ fontSize: '12px', color: '#64748b' }}>
                  {w.lat && w.lng ? `${w.lat.toFixed(4)}, ${w.lng.toFixed(4)}` : '-'}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleEdit(w)}
                      className="btn-secondary"
                      style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(w.id)}
                      className="btn-danger"
                      style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {wargaList.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
            <p style={{ fontSize: '40px', marginBottom: '8px' }}>👤</p>
            <p>Belum ada data warga</p>
          </div>
        )}
      </div>

      {/* Modal Premium */}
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
              {editingWarga ? '✏️ Edit Warga' : '➕ Tambah Warga'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input-premium"
                  required
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                  Alamat *
                </label>
                <input
                  type="text"
                  value={formData.alamat}
                  onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                  className="input-premium"
                  required
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                  No. Telepon
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="input-premium"
                  placeholder="081234567890"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.lat}
                    onChange={(e) => setFormData({...formData, lat: e.target.value})}
                    className="input-premium"
                    placeholder="-7.7956"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#1e293b', marginBottom: '6px' }}>
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.lng}
                    onChange={(e) => setFormData({...formData, lng: e.target.value})}
                    className="input-premium"
                    placeholder="110.3695"
                  />
                </div>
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
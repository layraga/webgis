import React from 'react'

export default function LoadingSpinner({ message = 'Memuat data...' }) {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner-premium" style={{ margin: '0 auto 20px' }}></div>
        <p style={{ color: '#475569', fontSize: '16px', fontWeight: '500' }}>{message}</p>
      </div>
    </div>
  )
}
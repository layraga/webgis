import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { toast } from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        toast.error('❌ ' + error.message)
        setLoading(false)
        return
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      if (profileError) {
        toast.error('❌ Gagal mendapatkan data user')
        setLoading(false)
        return
      }

      toast.success('✅ Selamat datang kembali!')
      
      const role = profileData?.role
      if (role === 'admin') navigate('/admin')
      else if (role === 'transporter') navigate('/transporter')
      else navigate('/warga')

    } catch (error) {
      toast.error('❌ Terjadi kesalahan')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a, #1e293b, #0f172a)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Decoration */}
      <div style={{
        position: 'absolute',
        top: '-40%',
        right: '-20%',
        width: '60%',
        height: '80%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
        borderRadius: '50%'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-40%',
        left: '-20%',
        width: '60%',
        height: '80%',
        background: 'radial-gradient(circle, rgba(20,184,166,0.12) 0%, transparent 70%)',
        borderRadius: '50%'
      }} />

      <div className="glass-dark" style={{
        borderRadius: '28px',
        padding: '48px',
        width: '100%',
        maxWidth: '440px',
        position: 'relative',
        zIndex: 1,
        animation: 'fadeInUp 0.6s ease-out',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #6366f1, #14b8a6)',
            borderRadius: '24px',
            fontSize: '40px',
            marginBottom: '16px',
            boxShadow: '0 8px 32px rgba(99,102,241,0.3)'
          }}>🌿</div>
          <h1 style={{ 
            color: 'white', 
            fontSize: '32px', 
            fontWeight: 'bold',
            letterSpacing: '-0.5px'
          }}>
            Eco<span style={{ color: '#818cf8' }}>GIS</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '8px', fontSize: '14px' }}>
            Smart Waste Management System
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ 
              color: 'rgba(255,255,255,0.7)', 
              fontSize: '13px', 
              fontWeight: '500', 
              display: 'block', 
              marginBottom: '6px' 
            }}>
              📧 Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-premium-dark"
              placeholder="your@email.com"
              required
            />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <label style={{ 
              color: 'rgba(255,255,255,0.7)', 
              fontSize: '13px', 
              fontWeight: '500', 
              display: 'block', 
              marginBottom: '6px' 
            }}>
              🔒 Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-premium-dark"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '16px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              justifyContent: 'center'
            }}
          >
            {loading ? '⏳ Loading...' : '🚀 Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', marginTop: '24px', fontSize: '14px' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ 
            color: '#818cf8', 
            fontWeight: '600', 
            textDecoration: 'none',
            transition: 'color 0.2s'
          }}>
            Create Account
          </Link>
        </p>

        <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11px', textAlign: 'center' }}>
            Demo: admin@webgis.com / Admin123456
          </p>
        </div>
      </div>
    </div>
  )
}
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { toast } from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('warga')

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { 
          data: { name, role } 
        }
      })

      if (error) {
        if (error.message.includes('rate limit')) {
          toast.error('⚠️ Too many attempts! Wait 15 minutes or use another email.')
        } else if (error.message.includes('User already registered')) {
          toast.error('⚠️ Email already registered! Please login.')
        } else {
          toast.error('❌ ' + error.message)
        }
        setLoading(false)
        return
      }

      if (data.user) {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            email: email,
            name: name,
            role: role
          })

        if (insertError) {
          toast.error('❌ Failed to save data: ' + insertError.message)
          setLoading(false)
          return
        }

        if (role === 'warga') {
          await supabase
            .from('warga')
            .insert({
              user_id: data.user.id,
              name: name,
              alamat: '',
              phone: '',
              lat: null,
              lng: null
            })
        }

        toast.success('✅ Registration successful! Please login.')
        navigate('/login')
      }
    } catch (err) {
      toast.error('❌ Error: ' + err.message)
    }
    setLoading(false)
  }

  const roleOptions = [
    { value: 'warga', label: '👤 Warga', color: '#22c55e' },
    { value: 'transporter', label: '🚛 Transporter', color: '#3b82f6' },
    { value: 'admin', label: '👑 Admin', color: '#8b5cf6' }
  ]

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
        padding: '40px',
        width: '100%',
        maxWidth: '440px',
        position: 'relative',
        zIndex: 1,
        animation: 'fadeInUp 0.6s ease-out',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '72px',
            height: '72px',
            background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
            borderRadius: '20px',
            fontSize: '32px',
            marginBottom: '12px',
            boxShadow: '0 8px 32px rgba(99,102,241,0.3)'
          }}>📝</div>
          <h1 style={{ color: 'white', fontSize: '28px', fontWeight: 'bold' }}>Create Account</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', marginTop: '4px', fontSize: '14px' }}>
            Join EcoGIS Smart Waste Management
          </p>
        </div>

        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: '500', display: 'block', marginBottom: '6px' }}>
              👤 Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-premium-dark"
              placeholder="Your full name"
              required
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: '500', display: 'block', marginBottom: '6px' }}>
              📧 Email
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

          <div style={{ marginBottom: '12px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: '500', display: 'block', marginBottom: '6px' }}>
              🔒 Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-premium-dark"
              placeholder="Min 6 characters"
              required
              minLength="6"
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: '500', display: 'block', marginBottom: '8px' }}>
              🎯 Select Role
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {roleOptions.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  style={{
                    padding: '12px 8px',
                    borderRadius: '14px',
                    border: role === r.value ? `2px solid ${r.color}` : '1px solid rgba(255,255,255,0.1)',
                    background: role === r.value ? `rgba(255,255,255,0.12)` : 'rgba(255,255,255,0.04)',
                    color: 'white',
                    fontWeight: role === r.value ? '600' : '400',
                    cursor: 'pointer',
                    fontSize: '13px',
                    transition: 'all 0.2s'
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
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
              background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
              justifyContent: 'center'
            }}
          >
            {loading ? '⏳ Loading...' : '📝 Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', marginTop: '20px', fontSize: '14px' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ 
            color: '#818cf8', 
            fontWeight: '600', 
            textDecoration: 'none' 
          }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
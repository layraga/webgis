import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Admin from './pages/Admin/Admin'
import Transporter from './pages/Transporter/Transporter'
import Warga from './pages/Warga/Warga'

// Components
import ProtectedRoute from './components/common/ProtectedRoute'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0f172a',
            color: '#ffffff',
            borderRadius: '16px',
            padding: '16px 20px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
          },
          success: {
            icon: '✅',
            style: {
              background: '#0f172a',
              borderLeft: '4px solid #22c55e'
            }
          },
          error: {
            icon: '❌',
            style: {
              background: '#0f172a',
              borderLeft: '4px solid #ef4444'
            }
          }
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transporter"
          element={
            <ProtectedRoute allowedRoles={['transporter']}>
              <Transporter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/warga"
          element={
            <ProtectedRoute allowedRoles={['warga']}>
              <Warga />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
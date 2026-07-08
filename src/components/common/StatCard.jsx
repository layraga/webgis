import React from 'react'

export default function StatCard({ 
  icon, 
  title, 
  value, 
  color = '#6366f1',
  subtitle,
  trend,
  trendValue
}) {
  return (
    <div className="card-premium" style={{ 
      padding: '24px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{
        background: `${color}15`,
        padding: '14px',
        borderRadius: '14px',
        fontSize: '28px',
        flexShrink: 0,
        width: '56px',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '4px' }}>{title}</p>
        <p style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a' }}>{value}</p>
        {subtitle && (
          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{subtitle}</p>
        )}
        {trend && (
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '4px',
            fontSize: '12px',
            color: trend === 'up' ? '#22c55e' : '#ef4444',
            marginTop: '4px'
          }}>
            {trend === 'up' ? '📈' : '📉'} {trendValue}
          </div>
        )}
      </div>
    </div>
  )
}
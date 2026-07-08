import React, { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom Marker dengan efek premium
const createCustomIcon = (color = '#6366f1') => {
  return L.divIcon({
    html: `
      <div style="
        background: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 4px 16px ${color}60;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: white;
        font-weight: bold;
        transition: all 0.3s;
      ">
        🗑️
      </div>
    `,
    className: 'custom-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  })
}

const createSelectedIcon = () => {
  return L.divIcon({
    html: `
      <div style="
        background: #ef4444;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 4px solid white;
        box-shadow: 0 4px 20px rgba(239,68,68,0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        animation: pulse 1.5s infinite;
      ">
        📍
      </div>
    `,
    className: 'selected-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  })
}

function MapController({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], 15)
    }
  }, [center, map])
  return null
}

function MapEvents({ setLatLng }) {
  useMapEvents({
    click: (e) => {
      if (setLatLng) {
        setLatLng({ lat: e.latlng.lat, lng: e.latlng.lng })
      }
    }
  })
  return null
}

function parseLocation(location) {
  if (!location) return null
  if (typeof location === 'object' && location.lat && location.lng) {
    return { lat: location.lat, lng: location.lng }
  }
  if (typeof location === 'string') {
    const pointMatch = location.match(/POINT\s*\(([^ ]+)\s+([^)]+)\)/i)
    if (pointMatch) {
      return { lat: parseFloat(pointMatch[2]), lng: parseFloat(pointMatch[1]) }
    }
    const coordMatch = location.match(/([0-9.]+)\s*,\s*([0-9.]+)/)
    if (coordMatch) {
      return { lat: parseFloat(coordMatch[1]), lng: parseFloat(coordMatch[2]) }
    }
  }
  return null
}

export default function Map({ 
  data = [], 
  setLatLng, 
  selectedMarker, 
  center, 
  height = '400px',
  interactive = true
}) {
  const defaultCenter = center || { lat: -7.7956, lng: 110.3695 }
  const mapCenter = selectedMarker || defaultCenter

  return (
    <div style={{ 
      position: 'relative', 
      height: height, 
      width: '100%', 
      borderRadius: '16px', 
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
    }}>
      <MapContainer 
        center={[mapCenter.lat, mapCenter.lng]} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        
        <MapController center={selectedMarker} />
        {interactive && <MapEvents setLatLng={setLatLng} />}

        {data?.map((item, i) => {
          let pos = parseLocation(item.Location) || parseLocation(item.location)
          if (!pos && item.lat && item.lng) {
            pos = { lat: item.lat, lng: item.lng }
          }
          if (!pos) return null
          
          const color = item.status === 'selesai' ? '#22c55e' :
                        item.status === 'proses' ? '#3b82f6' :
                        item.status === 'menunggu' ? '#f59e0b' : '#6366f1'
          
          return (
            <Marker key={i} position={[pos.lat, pos.lng]} icon={createCustomIcon(color)}>
              <Popup>
                <div style={{ padding: '4px', minWidth: '220px' }}>
                  <h4 style={{ fontWeight: 'bold', fontSize: '16px', color: '#0f172a', marginBottom: '6px' }}>
                    {item.name || 'Warga'}
                  </h4>
                  {item.alamat && (
                    <p style={{ fontSize: '13px', color: '#475569', marginBottom: '2px' }}>
                      📍 {item.alamat}
                    </p>
                  )}
                  {item.phone && (
                    <p style={{ fontSize: '13px', color: '#475569', marginBottom: '2px' }}>
                      📞 {item.phone}
                    </p>
                  )}
                  {item.jenis_sampah && (
                    <p style={{ fontSize: '13px', color: '#475569', marginBottom: '2px' }}>
                      🗑️ {item.jenis_sampah} - {item.berat} kg
                    </p>
                  )}
                  {item.status && (
                    <div style={{ marginTop: '6px' }}>
                      <span className={`badge ${item.status === 'selesai' ? 'badge-success' : item.status === 'proses' ? 'badge-info' : 'badge-warning'}`}>
                        {item.status === 'selesai' ? '✅ Selesai' :
                         item.status === 'proses' ? '🔄 Proses' : '⏳ Menunggu'}
                      </span>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          )
        })}

        {selectedMarker && (
          <Marker 
            position={[selectedMarker.lat, selectedMarker.lng]}
            icon={createSelectedIcon()}
          >
            <Popup>
              <div style={{ textAlign: 'center', padding: '4px' }}>
                <p style={{ fontWeight: 'bold', color: '#ef4444', fontSize: '16px' }}>📍 Lokasi Dipilih</p>
                <p style={{ fontSize: '13px', color: '#475569' }}>
                  {selectedMarker.lat.toFixed(6)}, {selectedMarker.lng.toFixed(6)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  )
}
import React, { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../utils/api'
import { useUser } from '../context/UserContext'

export default function MapView() {
  const { token } = useUser()
  const [coords, setCoords] = useState(null)
  const [hospitals, setHospitals] = useState([])
  const api = useMemo(() => apiClient(token), [token])

  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition((pos) => {
      const c = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      setCoords(c)
      api.get(`/alerts/hospitals?lat=${c.lat}&lng=${c.lng}`).then((res) => {
        setHospitals(res.data.results || [])
      }).catch(() => {})
    })
  }, [api])

  const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  const mapSrc = coords && googleMapsKey
    ? `https://www.google.com/maps/embed/v1/search?key=${googleMapsKey}&q=hospitals&center=${coords.lat},${coords.lng}&zoom=13`
    : null

  return (
    <div className="w-full grid md:grid-cols-2 gap-4">
      <div className="w-full h-72 md:h-96 bg-gray-100 rounded overflow-hidden">
        {mapSrc ? (
          <iframe title="map" width="100%" height="100%" frameBorder="0" src={mapSrc} allowFullScreen></iframe>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500 text-sm">Map unavailable</div>
        )}
      </div>
      <div className="bg-white rounded shadow p-4">
        <h3 className="font-semibold mb-2">Nearby Hospitals</h3>
        <ul className="space-y-2 max-h-96 overflow-auto">
          {hospitals.map(h => (
            <li key={h.placeId} className="border rounded p-3">
              <div className="font-medium">{h.name}</div>
              <div className="text-xs text-gray-600">{h.address}</div>
              {h.rating && (
                <div className="text-xs text-yellow-700">Rating: {h.rating} ({h.userRatingsTotal})</div>
              )}
              {h.location && (
                <a className="text-xs text-rose-600 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${h.location.lat},${h.location.lng}`} target="_blank" rel="noreferrer">Open in Maps</a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

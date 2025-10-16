import React, { useState } from 'react'
import { apiClient } from '../utils/api'
import { useUser } from '../context/UserContext'

export default function EmergencyButton() {
  const { token } = useUser()
  const [loading, setLoading] = useState(false)
  const [active, setActive] = useState(false)
  const [error, setError] = useState('')

  const getLocation = () => new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  })

  const trigger = async () => {
    setLoading(true)
    setError('')
    try {
      const loc = await getLocation()
      const api = apiClient(token)
      await api.post('/alerts/trigger', loc || {})
      setActive(true)
    } catch (e) {
      setError(e?.response?.data?.message || e.message)
    } finally {
      setLoading(false)
    }
  }

  const cancel = async () => {
    setLoading(true)
    setError('')
    try {
      const api = apiClient(token)
      await api.post('/alerts/cancel')
      setActive(false)
    } catch (e) {
      setError(e?.response?.data?.message || e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={active ? cancel : trigger}
        disabled={loading}
        className={`w-48 h-48 rounded-full text-white text-2xl font-bold shadow-lg transition-transform active:scale-95 ${active ? 'bg-gray-400' : 'bg-rose-600 hover:bg-rose-700'}`}
      >
        {active ? 'Cancel SOS' : 'EMERGENCY'}
      </button>
      {error && <p className="text-red-600 mt-3 text-sm">{error}</p>}
      <p className="text-gray-500 mt-2 text-sm">Sends alert to your contacts</p>
    </div>
  )
}

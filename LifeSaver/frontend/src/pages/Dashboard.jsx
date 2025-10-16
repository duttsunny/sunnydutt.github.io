import React, { useEffect, useMemo, useState } from 'react'
import EmergencyButton from '../components/EmergencyButton'
import VoiceListener from '../components/VoiceListener'
import MapView from '../components/MapView'
import { apiClient } from '../utils/api'
import { useUser } from '../context/UserContext'

export default function Dashboard() {
  const { token } = useUser()
  const api = useMemo(() => apiClient(token), [token])
  const [contacts, setContacts] = useState([])
  const [form, setForm] = useState({ name: '', phone: '', relation: '' })
  const [error, setError] = useState('')

  const loadContacts = async () => {
    try {
      const { data } = await api.get('/contacts')
      setContacts(data)
    } catch {}
  }

  useEffect(() => { loadContacts() }, [])

  const addContact = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/contacts', form)
      setForm({ name: '', phone: '', relation: '' })
      loadContacts()
    } catch (e) {
      setError(e?.response?.data?.message || e.message)
    }
  }

  const deleteContact = async (id) => {
    try {
      await api.delete(`/contacts/${id}`)
      loadContacts()
    } catch {}
  }

  const onHelpVoice = async () => {
    try {
      await api.post('/alerts/trigger', {})
    } catch {}
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 flex items-center justify-center">
          <EmergencyButton />
        </div>
        <div className="md:col-span-2">
          <MapView />
        </div>
      </div>

      <VoiceListener onHelp={onHelpVoice} />

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-3">Emergency Contacts</h3>
          <ul className="space-y-2">
            {contacts.map(c => (
              <li key={c._id} className="flex items-center justify-between border rounded p-2">
                <div>
                  <div className="font-medium">{c.name} <span className="text-xs text-gray-500">({c.relation})</span></div>
                  <div className="text-xs text-gray-600">{c.phone}</div>
                </div>
                <button onClick={() => deleteContact(c._id)} className="text-xs bg-red-600 text-white px-2 py-1 rounded">Delete</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded shadow p-4">
          <h3 className="font-semibold mb-3">Add Contact</h3>
          <form onSubmit={addContact} className="space-y-3">
            <div>
              <label className="text-sm text-gray-600">Name</label>
              <input className="w-full border rounded px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="text-sm text-gray-600">Phone</label>
              <input className="w-full border rounded px-3 py-2" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required placeholder="e.g., +919876543210 or whatsapp:+919876543210" />
            </div>
            <div>
              <label className="text-sm text-gray-600">Relation</label>
              <input className="w-full border rounded px-3 py-2" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} />
            </div>
            <button className="px-4 py-2 bg-emerald-600 text-white rounded">Save</button>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  )
}

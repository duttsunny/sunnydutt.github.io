import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../utils/api'
import { useUser } from '../context/UserContext'

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', bloodGroup: '', allergies: '', diseases: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setToken } = useUser()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const api = apiClient()
      const url = isRegister ? '/users/register' : '/users/login'
      const { data } = await api.post(url, form)
      setToken(data.token)
      navigate('/dashboard')
    } catch (e) {
      setError(e?.response?.data?.message || e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold mb-6">{isRegister ? 'Create account' : 'Sign in'}</h1>
      <form onSubmit={submit} className="space-y-4 bg-white p-6 rounded shadow">
        {isRegister && (
          <>
            <div>
              <label className="text-sm text-gray-600">Name</label>
              <input className="w-full border rounded px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm text-gray-600">Blood Group</label>
                <input className="w-full border rounded px-3 py-2" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-gray-600">Diseases</label>
                <input className="w-full border rounded px-3 py-2" value={form.diseases} onChange={(e) => setForm({ ...form, diseases: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600">Allergies</label>
              <input className="w-full border rounded px-3 py-2" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
            </div>
          </>
        )}
        <div>
          <label className="text-sm text-gray-600">Email</label>
          <input type="email" className="w-full border rounded px-3 py-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div>
          <label className="text-sm text-gray-600">Password</label>
          <input type="password" className="w-full border rounded px-3 py-2" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button disabled={loading} className="w-full py-2 bg-rose-600 text-white rounded hover:bg-rose-700">{isRegister ? 'Register' : 'Login'}</button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
      <p className="text-sm text-gray-600 mt-4 text-center">
        {isRegister ? 'Already have an account?' : "Don't have an account?"} {' '}
        <button className="text-rose-600 hover:underline" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Sign in' : 'Create one'}
        </button>
      </p>
    </div>
  )
}

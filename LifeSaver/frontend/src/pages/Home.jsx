import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl md:text-5xl font-bold text-rose-600">LifeSaver</h1>
        <p className="mt-4 text-gray-600 max-w-2xl mx-auto">An AI-powered emergency assistance app. Trigger SOS alerts to your contacts via SMS/WhatsApp, share live location, auto-detect the voice keyword "help", and quickly find nearby hospitals.</p>
        <div className="mt-8 space-x-4">
          <Link to="/login" className="px-5 py-2 bg-rose-600 text-white rounded shadow hover:bg-rose-700">Login</Link>
          <Link to="/dashboard" className="px-5 py-2 bg-gray-900 text-white rounded shadow hover:bg-black">Dashboard</Link>
        </div>
      </div>
    </div>
  )
}

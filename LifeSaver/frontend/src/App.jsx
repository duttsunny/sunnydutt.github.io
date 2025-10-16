import React from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import { UserProvider, useUser } from './context/UserContext'

function PrivateRoute({ children }) {
  const { token } = useUser()
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <UserProvider>
      <div className="min-h-screen flex flex-col">
        <header className="bg-white shadow">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <Link to="/" className="font-bold text-xl text-rose-600">LifeSaver</Link>
            <nav className="space-x-4 text-sm">
              <Link to="/" className="hover:text-rose-600">Home</Link>
              <Link to="/dashboard" className="hover:text-rose-600">Dashboard</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          </Routes>
        </main>
        <footer className="text-center text-xs text-gray-500 py-6">© {new Date().getFullYear()} LifeSaver</footer>
      </div>
    </UserProvider>
  )
}

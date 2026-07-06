import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'

// Layout & Navigation Components
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'

// Page Components
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Appointments from './pages/Appointments'
import BookAppointment from './pages/BookAppointment'
import Analytics from './pages/Analytics'
import FAQ from './pages/FAQ'
import Settings from './pages/Settings'
import About from './pages/About'
import NotFound from './pages/NotFound'

// Protected Route Wrapper
const ProtectedRoute = ({ isAuthenticated }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

// App Layout Wrapper
const AppLayout = ({ toggleDarkMode, isDarkMode, onLogout }) => {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <Sidebar onLogout={onLogout} />
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <Navbar toggleDarkMode={toggleDarkMode} isDarkMode={isDarkMode} onLogout={onLogout} />
        <main className="flex-1 p-6 md:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'))
  const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    // Sync dark mode class on mount and theme state change
    const root = window.document.documentElement
    if (isDarkMode) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDarkMode])

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode)

  const handleLogin = (token) => {
    localStorage.setItem('token', token)
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Admin Login */}
        <Route 
          path="/login" 
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />
          } 
        />

        {/* Protected Dashboard App Routes */}
        <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
          <Route 
            element={
              <AppLayout 
                toggleDarkMode={toggleDarkMode} 
                isDarkMode={isDarkMode} 
                onLogout={handleLogout} 
              />
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/book" element={<BookAppointment />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

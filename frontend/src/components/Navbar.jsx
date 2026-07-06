import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  Sun, 
  Moon, 
  Bell, 
  Search, 
  Menu, 
  X,
  User,
  Sparkles,
  ChevronDown
} from 'lucide-react'

const Navbar = ({ toggleDarkMode, isDarkMode, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const location = useLocation()

  // Get current page title from path
  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/') return 'Dashboard Overview'
    if (path === '/appointments') return 'Manage Appointments'
    if (path === '/book') return 'Book New Appointment'
    if (path === '/analytics') return 'Call & Speech Analytics'
    if (path === '/faq') return 'Knowledge Base & FAQs'
    if (path === '/settings') return 'Account Settings'
    if (path === '/about') return 'System Information'
    return 'ClinicAssist AI'
  }

  const mobileLinks = [
    { name: 'Dashboard', path: '/' },
    { name: 'Appointments', path: '/appointments' },
    { name: 'Book Appointment', path: '/book' },
    { name: 'Call Analytics', path: '/analytics' },
    { name: 'FAQ Support', path: '/faq' },
    { name: 'Settings', path: '/settings' },
    { name: 'About System', path: '/about' },
  ]

  return (
    <>
      <header className="sticky top-0 z-20 w-full flex items-center justify-between px-6 py-4 border-b border-slate-200/50 dark:border-slate-800/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        
        {/* Left Side: Mobile Menu Button & Title */}
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setIsOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <h2 className="text-xl font-bold text-slate-800 dark:text-white truncate">
            {getPageTitle()}
          </h2>
        </div>

        {/* Right Side: Actions & Profile */}
        <div className="flex items-center space-x-4">
          
          {/* Quick Search (Desktop) */}
          <div className="relative w-48 lg:w-64 hidden sm:block">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search anything..." 
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:focus:ring-brand-400 focus:border-transparent transition-all"
            />
          </div>

          {/* Theme Toggle */}
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Notifications */}
          <button 
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"></span>
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block"></div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all focus:outline-none"
            >
              <div className="h-8 w-8 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                A
              </div>
              <div className="text-left hidden lg:block pr-1">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-none">Admin User</p>
                <span className="text-[10px] text-slate-400 font-medium leading-none">Clinic Director</span>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 hidden lg:block" />
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg py-1 z-30 animate-in fade-in slide-in-from-top-1">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-400">Signed in as</p>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">admin@clinicassist.ai</p>
                </div>
                <Link 
                  to="/settings" 
                  onClick={() => setShowProfileDropdown(false)}
                  className="block px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  My Profile Settings
                </Link>
                <button 
                  onClick={() => {
                    setShowProfileDropdown(false)
                    onLogout()
                  }}
                  className="block w-full text-left px-4 py-2 text-xs text-rose-500 hover:bg-rose-500/10 dark:hover:bg-rose-500/5 font-semibold"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Slide-out Mobile Navigation Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-in fade-in duration-200">
          
          {/* Backdrop Overlay */}
          <div 
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          ></div>
          
          {/* Menu Panel */}
          <div className="relative flex flex-col w-full max-w-xs bg-slate-900 text-white p-6 shadow-xl animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-6 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-6 w-6 text-brand-500" />
                <span className="font-bold text-lg text-white">ClinicAssist AI</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <nav className="flex-1 py-6 space-y-2">
              {mobileLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block px-4 py-3 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 font-medium transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            <div className="pt-6 border-t border-slate-800">
              <button
                onClick={() => {
                  setIsOpen(false)
                  onLogout()
                }}
                className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>

        </div>
      )}
    </>
  )
}

export default Navbar

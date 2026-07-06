import React from 'react'
import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Calendar, 
  PlusCircle, 
  BarChart3, 
  HelpCircle, 
  Settings as SettingsIcon, 
  Info, 
  Sparkles
} from 'lucide-react'

const Sidebar = ({ onLogout }) => {
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Appointments', path: '/appointments', icon: Calendar },
    { name: 'Book Appointment', path: '/book', icon: PlusCircle },
    { name: 'Call Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'FAQ Support', path: '/faq', icon: HelpCircle },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
    { name: 'About System', path: '/about', icon: Info },
  ]

  const activeLinkStyle = "flex items-center px-4 py-3 text-sm font-medium rounded-lg bg-brand-600 text-white shadow-md shadow-brand-900/10 transition-all duration-200"
  const inactiveLinkStyle = "flex items-center px-4 py-3 text-sm font-medium rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-all duration-150"

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 h-screen fixed top-0 left-0 hidden md:flex flex-col border-r border-slate-800 z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
        <div className="p-2 bg-brand-500 rounded-lg text-white">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-base leading-none text-white">ClinicAssist AI</h1>
          <span className="text-xs text-slate-400 font-medium mt-1 inline-block">Dental Receptionist</span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => isActive ? activeLinkStyle : inactiveLinkStyle}
          >
            <item.icon className="h-5 w-5 mr-3 shrink-0" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* System Status Panel */}
      <div className="p-5 border-t border-slate-800 flex items-center space-x-3">
        <span className="relative flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
        </span>
        <div className="text-left">
          <p className="text-xs font-bold text-white">Alex AI Active</p>
          <span className="text-[10px] text-slate-500 font-semibold leading-none">Voice Line: Available</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar

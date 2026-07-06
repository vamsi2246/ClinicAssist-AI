import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion as motionWrapper, AnimatePresence as AnimatePresenceWrapper } from 'framer-motion'
import { 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  XCircle, 
  Edit3,
  CalendarDays,
  Sparkles,
  AlertCircle
} from 'lucide-react'

const Appointments = () => {
  const [appointments, setAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Search & Filter state
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  
  // Rescheduling Modal state
  const [editingBooking, setEditingBooking] = useState(null) // Holds appointment object if modal open
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')
  const [modalLoading, setModalLoading] = useState(false)
  const [modalError, setModalError] = useState('')

  const fetchAppointments = async () => {
    setIsLoading(true)
    setError('')
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('/api/v1/appointments', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: search || undefined,
          status: statusFilter || undefined
        }
      })
      setAppointments(response.data)
    } catch (err) {
      console.error(err)
      setError('Could not retrieve appointments. Check if backend is running.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Debounce search/filter calls slightly or run immediately on change
    const delayDebounceFn = setTimeout(() => {
      fetchAppointments()
    }, 300)

    return () => clearTimeout(delayDebounceFn)
  }, [search, statusFilter])

  // Handle Cancellation
  const handleCancel = async (bookingId) => {
    if (!window.confirm(`Are you sure you want to cancel appointment ${bookingId}?`)) return
    
    try {
      const token = localStorage.getItem('token')
      await axios.delete(`/api/v1/appointments/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      // Refresh list
      fetchAppointments()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment.')
    }
  }

  // Handle Rescheduling Submission
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault()
    setModalError('')
    setModalLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await axios.put(`/api/v1/appointments/${editingBooking.booking_id}`, {
        appointment_date: newDate,
        appointment_time: newTime
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.status === 200) {
        setEditingBooking(null)
        setNewDate('')
        setNewTime('')
        fetchAppointments()
      }
    } catch (err) {
      console.error(err)
      setModalError(err.response?.data?.message || 'Failed to reschedule. Choose a different slot.')
    } finally {
      setModalLoading(false)
    }
  }

  return (
    <motionWrapper.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Search & Filter Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center gap-4 justify-between">
        
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input 
            type="text"
            placeholder="Search by name, phone, email or booking ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-3">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

      </div>

      {/* Main List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(n => (
            <div key={n} className="bg-white dark:bg-slate-900 h-48 border border-slate-200/40 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-6 rounded-xl text-center">
          {error}
        </div>
      ) : appointments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/40 rounded-xl p-16 text-center shadow-sm">
          <CalendarDays className="mx-auto h-12 w-12 text-slate-200 dark:text-slate-800 mb-3" />
          <h4 className="font-bold text-slate-700 dark:text-slate-300">No Appointments Registered</h4>
          <p className="text-slate-400 text-xs mt-1">Adjust filters or search parameters if no records match.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((appt) => (
            <motionWrapper.div
              layout
              key={appt.booking_id}
              className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-200"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-slate-400 tracking-wider">ID: {appt.booking_id}</span>
                    <h3 className="font-bold text-slate-900 dark:text-white mt-1 leading-none">{appt.caller_name}</h3>
                  </div>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                    appt.status === 'confirmed'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/5 dark:text-emerald-400'
                      : appt.status === 'rescheduled'
                        ? 'bg-brand-500/10 text-brand-600 dark:bg-brand-500/5 dark:text-brand-400'
                        : 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/5 dark:text-rose-400'
                  }`}>
                    {appt.status}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-2.5 text-xs text-slate-500">
                  <div className="flex items-center">
                    <Sparkles className="h-4 w-4 mr-2.5 text-slate-400 shrink-0" />
                    <span>{appt.treatment}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2.5 text-slate-400 shrink-0" />
                    <span>{appt.date}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2.5 text-slate-400 shrink-0" />
                    <span>{appt.time}</span>
                  </div>
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-2.5"></div>
                  <div className="flex items-center">
                    <Phone className="h-4 w-4 mr-2.5 text-slate-400 shrink-0" />
                    <span>{appt.phone}</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-2.5 text-slate-400 shrink-0" />
                    <span className="truncate">{appt.email}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              {appt.status !== 'cancelled' && (
                <div className="flex space-x-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setEditingBooking(appt)
                      setNewDate(appt.date)
                      setNewTime(appt.time)
                    }}
                    className="flex-1 flex items-center justify-center px-3 py-2 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:bg-brand-500/5 dark:hover:text-brand-400 border border-slate-200/40 dark:border-slate-800 transition-colors"
                  >
                    <Edit3 className="h-3.5 w-3.5 mr-1.5" />
                    Reschedule
                  </button>
                  
                  <button
                    onClick={() => handleCancel(appt.booking_id)}
                    className="flex-1 flex items-center justify-center px-3 py-2 text-xs font-semibold rounded-lg bg-slate-50 dark:bg-slate-950 text-rose-500 hover:bg-rose-500/10 dark:hover:bg-rose-500/5 border border-slate-200/40 dark:border-slate-800 transition-colors"
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1.5" />
                    Cancel
                  </button>
                </div>
              )}
            </motionWrapper.div>
          ))}
        </div>
      )}

      {/* Rescheduling Modal */}
      <AnimatePresenceWrapper>
        {editingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motionWrapper.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingBooking(null)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            ></motionWrapper.div>
            
            {/* Modal Box */}
            <motionWrapper.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-xl p-6 shadow-xl relative z-10"
            >
              <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">Reschedule Appointment</h3>
              <p className="text-xs text-slate-400 mb-5">Change schedule slot for {editingBooking.caller_name}</p>

              {modalError && (
                <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg text-xs flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <form onSubmit={handleRescheduleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">New Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">New Time (HH:MM)</label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditingBooking(null)}
                    className="flex-1 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="flex-1 bg-brand-600 hover:bg-brand-500 disabled:bg-brand-850 text-white font-semibold py-2 rounded-lg text-xs shadow-md transition-all flex items-center justify-center space-x-1"
                  >
                    {modalLoading ? (
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </form>

            </motionWrapper.div>
          </div>
        )}
      </AnimatePresenceWrapper>

    </motionWrapper.div>
  )
}

export default Appointments

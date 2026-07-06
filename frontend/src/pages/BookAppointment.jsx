import React, { useState } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { PlusCircle, CheckCircle2, AlertCircle, CalendarDays } from 'lucide-react'

const TREATMENTS = [
  "Dental Cleaning",
  "Teeth Whitening",
  "Root Canal",
  "Dental Fillings",
  "General Consultation",
  "Orthodontic Consultation"
]

const BookAppointment = () => {
  const [callerName, setCallerName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [treatment, setTreatment] = useState(TREATMENTS[0])
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
  
  const [isLoading, setIsLoading] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', message: '', bookingId?: '' }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setFeedback(null)

    try {
      const response = await axios.post('/api/v1/retell/tools/book-appointment', {
        caller_name: callerName,
        phone,
        email,
        treatment,
        date,
        time,
        notes: notes || undefined
      })

      const result = response.data
      if (result.success) {
        setFeedback({
          type: 'success',
          message: 'Appointment booked successfully.',
          bookingId: result.data.booking_id
        })
        // Reset form
        setCallerName('')
        setPhone('')
        setEmail('')
        setDate('')
        setTime('')
        setNotes('')
      } else {
        setFeedback({
          type: 'error',
          message: result.message || 'The booking was rejected by the validation system.'
        })
      }
    } catch (err) {
      console.error(err)
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit appointment. Verify backend logs.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 bg-brand-500/10 text-brand-600 rounded-xl">
          <CalendarDays className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">New Appointment Booking</h2>
          <p className="text-xs text-slate-400">Manually insert a booking into the clinic schedule with immediate verification</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-8 shadow-sm">
        
        {/* Alerts Block */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`mb-6 p-4 rounded-lg flex items-start space-x-3 border overflow-hidden ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:bg-emerald-500/5 dark:text-emerald-400'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:bg-rose-500/5 dark:text-rose-400'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0" />
              )}
              <div>
                <h4 className="font-bold text-xs">{feedback.type === 'success' ? 'Success' : 'Validation Error'}</h4>
                <p className="text-xs mt-1">{feedback.message}</p>
                {feedback.bookingId && (
                  <p className="text-xs font-semibold mt-2">
                    Booking Reference ID: <span className="font-mono bg-emerald-500/20 dark:bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-300 font-bold">{feedback.bookingId}</span>
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Patient Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Patient Full Name</label>
              <input 
                type="text" 
                required
                placeholder="e.g. John Doe"
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Treatment */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Treatment Type</label>
              <select 
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              >
                {TREATMENTS.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Phone Number (E.164)</label>
              <input 
                type="tel" 
                required
                placeholder="e.g. +15551234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <input 
                type="email" 
                required
                placeholder="e.g. patient@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Preferred Date</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Time */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Preferred Time (HH:MM)</label>
              <input 
                type="time" 
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Symptoms or Notes (Optional)</label>
            <textarea 
              rows="3"
              placeholder="Provide any symptoms, warnings, or special assistance requests..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all text-slate-900 dark:text-slate-100"
            ></textarea>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-600 hover:bg-brand-500 disabled:bg-brand-850 text-white font-semibold py-2.5 rounded-lg text-sm shadow-md transition-all flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <PlusCircle className="h-5 w-5" />
                  <span>Schedule Appointment</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </motion.div>
  )
}

export default BookAppointment

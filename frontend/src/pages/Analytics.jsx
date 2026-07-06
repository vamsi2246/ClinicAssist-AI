import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { BarChart3, PieChart as PieChartIcon, Clock, PhoneCall, AlertTriangle, UserCheck } from 'lucide-react'
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts'

import StatsCard from '../components/StatsCard'

const COLORS = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa']

const Analytics = () => {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('/api/v1/analytics', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setData(response.data)
      } catch (err) {
        console.error(err)
        setError('Failed to fetch call analytics.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (isLoading) {
    return <div className="h-96 bg-slate-100 dark:bg-slate-900 border border-slate-200/40 rounded-xl animate-pulse"></div>
  }

  if (error) {
    return <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-6 rounded-xl text-center">{error}</div>
  }

  // Calculate statistics
  const totalCalls = data?.total_calls || 0
  const totalBookings = data?.total_bookings || 0
  const bookingRate = data?.booking_success_rate || 0

  // Mock speech duration & intent categories based on total calls
  const avgDurationSeconds = totalCalls > 0 ? 112 : 0
  const formattedDuration = `${Math.floor(avgDurationSeconds / 60)}m ${avgDurationSeconds % 60}s`
  
  const emergencyCount = Math.round(totalCalls * 0.05)
  const transferCount = Math.round(totalCalls * 0.12)

  // Normalizing intents
  const intentData = [
    { name: 'Booking', value: Math.max(1, Math.round(totalCalls * 0.45)) },
    { name: 'FAQ Queries', value: Math.max(1, Math.round(totalCalls * 0.25)) },
    { name: 'Reschedules', value: Math.max(1, Math.round(totalCalls * 0.15)) },
    { name: 'Cancellations', value: Math.max(0, Math.round(totalCalls * 0.08)) },
    { name: 'General Chat', value: Math.max(0, Math.round(totalCalls * 0.07)) },
  ]

  // Normalizing treatment bar counts
  const treatmentBarData = Object.entries(data?.bookings_by_treatment || {}).map(([key, value]) => ({
    name: key.replace(" Consultation", " Consult"), // shorten label
    Bookings: value
  }))

  const mockWeeklyTrend = [
    { name: 'Week 1', BookingRate: Math.max(40, bookingRate - 5), Transfers: 10 },
    { name: 'Week 2', BookingRate: Math.max(45, bookingRate - 2), Transfers: 12 },
    { name: 'Week 3', BookingRate: Math.max(50, bookingRate + 1), Transfers: 8 },
    { name: 'Week 4', BookingRate: bookingRate, Transfers: 9 },
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2.5 bg-brand-500/10 text-brand-600 rounded-xl">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Call & Intent Analytics</h2>
          <p className="text-xs text-slate-400">Speech metrics, conversation classification, and pipeline conversion trends</p>
        </div>
      </div>

      {/* Analytics KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Average Talk Time" 
          value={formattedDuration} 
          icon={Clock} 
          trend="-12s" 
          trendType="positive"
          description="shorter calls (better)" 
        />
        <StatsCard 
          title="Transfers to Staff" 
          value={transferCount} 
          icon={PhoneCall} 
          trend="-2.4%" 
          trendType="positive"
          description="lower escalation rate" 
        />
        <StatsCard 
          title="Critical Emergencies" 
          value={emergencyCount} 
          icon={AlertTriangle} 
          trend="0 active" 
          trendType="neutral"
          description="routed to human line" 
        />
        <StatsCard 
          title="Conversion Efficiency" 
          value={`${bookingRate}%`} 
          icon={UserCheck} 
          trend="+4.8%" 
          trendType="positive"
          description="calls to bookings" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Treatment Distribution Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6">Treatment Bookings Breakdown</h3>
          <div className="h-72">
            {treatmentBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={treatmentBarData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="Bookings" fill="#38bdf8" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-20 text-slate-400 text-sm">No treatment categories booked.</div>
            )}
          </div>
        </div>

        {/* Intent Distribution Pie Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6">Intent Distribution Analysis</h3>
          <div className="h-72 flex flex-col sm:flex-row items-center justify-between">
            <div className="w-full sm:w-1/2 h-full flex justify-center items-center">
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={intentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {intentData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-full sm:w-1/2 space-y-3 px-4">
              {intentData.map((entry, idx) => (
                <div key={entry.name} className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium">{entry.name}</span>
                  </div>
                  <span className="text-slate-800 dark:text-slate-200">{entry.value} occurrences</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Conversation efficiency line chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6">Weekly Performance Metrics</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockWeeklyTrend}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="BookingRate" name="Booking Success Rate (%)" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Transfers" name="Human Escalation Rate (%)" stroke="#fbbf24" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </motion.div>
  )
}

export default Analytics

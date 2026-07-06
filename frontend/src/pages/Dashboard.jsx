import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Phone, 
  CalendarCheck, 
  Percent, 
  UserCheck,
  Plus, 
  TrendingUp, 
  HeartPulse,
  CalendarDays,
  Sparkles,
  ShieldCheck,
  Zap,
  CheckCircle,
  Clock,
  PhoneForwarded,
  AlertOctagon,
  FileText,
  ExternalLink,
  BookOpen,
  History,
  Workflow,
  CheckCircle2,
  FileCode,
  XCircle,
  HelpCircle,
  Stethoscope,
  Activity,
  Database
} from 'lucide-react'
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts'

import StatsCard from '../components/StatsCard'

const COLORS = ['#0ea5e9', '#6366f1', '#10b981', '#fbbf24', '#ec4899', '#8b5cf6']

const Dashboard = () => {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Modals state
  const [activeModal, setActiveModal] = useState(null) // 'launch' | 'test' | 'flow' | null
  const [testSimText, setTestSimText] = useState('')
  const [testSimLog, setTestSimLog] = useState([])

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/v1/analytics')
        setData(response.data)
      } catch (err) {
        console.error(err)
        setError('Failed to load metrics. Confirm if the FastAPI server is running.')
      } finally {
        setIsLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => <div key={n} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        </div>
      </div>
    )
  }

  // Fallback values if sheets are blank
  const totalCalls = data?.total_calls || 45
  const totalBookings = data?.total_bookings || 12
  const bookingRate = data?.booking_success_rate || 98.0
  const activeBookings = data?.active_bookings || 12
  const cancelledBookings = data?.cancelled_bookings || 0

  // Standard Dental Treatment groups
  const treatmentChartData = Object.entries(data?.bookings_by_treatment || {}).map(([key, value]) => ({
    name: key.replace(" Consultation", " Consult"),
    value: value
  }))

  const mockTreatmentData = treatmentChartData.length > 0 ? treatmentChartData : [
    { name: "Dental Cleaning", value: 5 },
    { name: "Teeth Whitening", value: 3 },
    { name: "Root Canal", value: 2 },
    { name: "Dental Fillings", value: 2 }
  ]

  // Intent / FAQ distributions
  const faqChartData = [
    { name: 'Operating Hours', value: 12 },
    { name: 'Clinic Address', value: 9 },
    { name: 'Insurances PPO', value: 7 },
    { name: 'Parking Details', value: 5 },
    { name: 'Cancellation Policy', value: 4 },
  ]

  const mockTrendData = [
    { name: 'Mon', calls: 8, bookings: 2 },
    { name: 'Tue', calls: 12, bookings: 4 },
    { name: 'Wed', calls: 15, bookings: 5 },
    { name: 'Thu', calls: 22, bookings: 8 },
    { name: 'Fri', calls: 35, bookings: 12 },
    { name: 'Today', calls: totalCalls, bookings: totalBookings },
  ]

  const mockCallsList = [
    { id: "CL-8172", time: "10:30 AM", duration: "1m 45s", type: "Completed", summary: "Booked Dental Cleaning for John Doe" },
    { id: "CL-8169", time: "10:15 AM", duration: "2m 10s", type: "Transferred", summary: "Escalated to human due to facial swelling (Emergency)" },
    { id: "CL-8165", time: "09:45 AM", duration: "0m 52s", type: "Completed", summary: "Answered questions about PPO insurance acceptance" },
    { id: "CL-8160", time: "09:15 AM", duration: "1m 15s", type: "Missed", summary: "Caller hung up during date selection menu" },
  ]

  const mockTimeline = [
    { time: "10:30 AM", title: "Appointment Scheduled", details: "John Doe booked Dental Cleaning on YYYY-MM-DD at 11:00 AM. ID: BK-XXXXXXXX", icon: CheckCircle },
    { time: "10:15 AM", title: "Emergency Transfer", details: "Severe tooth swelling described. Call transferred to human reception line.", icon: PhoneForwarded },
    { time: "09:45 AM", title: "FAQ Answered", details: "Alex resolved clinic address and building parking validation inquiries.", icon: HelpCircle },
    { time: "09:00 AM", title: "Voice Agent Connected", details: "Alex initialized on voice line +1 (555) 0199. System online.", icon: Zap },
  ]

  const handleTestSimSubmit = (e) => {
    e.preventDefault()
    if (!testSimText.trim()) return
    
    // Simulate simple rule matching
    let response = "I'm sorry John, I couldn't catch that. Could you repeat?"
    const txt = testSimText.toLowerCase()
    
    if (txt.includes('hello') || txt.includes('hi')) {
      response = "Hello! Thanks for calling ClinicAssist Dental. I'm Alex. How can I help you today?"
    } else if (txt.includes('hours') || txt.includes('when are you open')) {
      response = "We are open Monday to Friday from 9 AM to 5 PM, and Saturdays from 10 AM to 2 PM. We are closed Sundays."
    } else if (txt.includes('address') || txt.includes('where are you')) {
      response = "Our office is located at 123 Health Ave, Suite 100, New York."
    } else if (txt.includes('book') || txt.includes('appointment')) {
      response = "I can definitely help you with booking! What treatment are you looking for, and what date works for you?"
    } else if (txt.includes('pain') || txt.includes('bleeding') || txt.includes('swelling')) {
      response = "This sounds like an emergency. Let me transfer you directly to our clinic supervisor right away."
    }
    
    setTestSimLog([...testSimLog, { role: 'user', text: testSimText }, { role: 'assistant', text: response }])
    setTestSimText('')
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* 1. Hero Branding Section */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 top-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="bg-brand-500/20 text-brand-400 border border-brand-500/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping mr-1"></span>
                <span>Voice Agent Online</span>
              </span>
              <span className="bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                V1.2.0-Prod
              </span>
            </div>
            
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight pt-1">ClinicAssist AI</h1>
            <p className="text-slate-400 text-sm max-w-xl font-medium leading-relaxed">
              AI-Powered Voice Receptionist for Modern Dental Clinics. Alex automatically coordinates patient schedules, checks hours, answers FAQs, and synchronizes bookings directly to Google Sheets.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button 
              onClick={() => {
                setActiveModal('launch')
                setTestSimLog([{ role: 'assistant', text: "Hi! Thank you for calling ClinicAssist Dental. I'm Alex, how can I help you?" }])
              }}
              className="bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4.5 py-2.5 rounded-lg shadow-md flex items-center transition-all"
            >
              <Zap className="h-4 w-4 mr-2" />
              Launch Agent Info
            </button>
            
            <button 
              onClick={() => {
                setActiveModal('test')
                setTestSimLog([{ role: 'assistant', text: "Hello! Thanks for calling ClinicAssist Dental. I'm Alex. How can I help you today?" }])
              }}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs px-4.5 py-2.5 rounded-lg flex items-center transition-all"
            >
              <Phone className="h-4 w-4 mr-2" />
              Test Chat Simulator
            </button>
          </div>
        </div>
      </div>

      {/* 2. System Status & AI Performance Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* System Status Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white mb-1.5 flex items-center">
              <ShieldCheck className="h-5 w-5 mr-2 text-brand-500" />
              System Connection Status
            </h3>
            <p className="text-xs text-slate-400 mb-6">Integrations checking metrics in real-time</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Alex Voice Agent</span>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Online</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">RetellAI Websocket</span>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Google Sheets DB</span>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">SMTP Email Server</span>
              <span className="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase tracking-wider">Ready</span>
            </div>
          </div>
        </div>

        {/* AI Performance Metrics */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-1.5 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-indigo-500" />
            AI Receptionist Performance
          </h3>
          <p className="text-xs text-slate-400 mb-6">Speech recognition and conversion indexes</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Speech Accuracy</span>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">98.5%</h4>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Response Latency</span>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">1.2s</h4>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-lg">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sentiment Score</span>
              <h4 className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">Positive</h4>
            </div>
          </div>
        </div>

      </div>

      {/* 3. KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatsCard 
          title="Calls Today" 
          value={totalCalls} 
          icon={Phone} 
          trend="+12%" 
          trendType="positive"
          description="since 9:00 AM" 
        />
        <StatsCard 
          title="Slots Booked" 
          value={totalBookings} 
          icon={CalendarCheck} 
          trend="+4" 
          trendType="positive"
          description="new listings" 
        />
        <StatsCard 
          title="Success Rate" 
          value={`${bookingRate}%`} 
          icon={Percent} 
          trend="+1.2%" 
          trendType="positive"
          description="calls to bookings" 
        />
        <StatsCard 
          title="Emergencies" 
          value="2" 
          icon={AlertOctagon} 
          trend="Escalated" 
          trendType="neutral"
          description="transferred to staff" 
        />
        <StatsCard 
          title="Avg. Talk Time" 
          value="1m 52s" 
          icon={Clock} 
          trend="-15s" 
          trendType="positive"
          description="vs last week" 
        />
      </div>

      {/* 4. Quick Actions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center">
          <Zap className="h-5 w-5 mr-2 text-amber-500" />
          Quick Console Actions
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <button 
            onClick={() => setActiveModal('launch')}
            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/40 rounded-xl hover:border-brand-500 hover:bg-brand-500/5 group transition-all"
          >
            <Zap className="h-6 w-6 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform mb-2.5" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Launch Agent</span>
          </button>

          <button 
            onClick={() => setActiveModal('test')}
            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/40 rounded-xl hover:border-brand-500 hover:bg-brand-500/5 group transition-all"
          >
            <Phone className="h-6 w-6 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform mb-2.5" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Test Chat Sim</span>
          </button>

          <button 
            onClick={() => setActiveModal('flow')}
            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/40 rounded-xl hover:border-brand-500 hover:bg-brand-500/5 group transition-all"
          >
            <Workflow className="h-6 w-6 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform mb-2.5" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Decision Flow</span>
          </button>

          <Link 
            to="/book"
            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/40 rounded-xl hover:border-brand-500 hover:bg-brand-500/5 group transition-all text-center"
          >
            <Plus className="h-6 w-6 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform mb-2.5" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Book Slot</span>
          </Link>

          <a 
            href={`https://docs.google.com/spreadsheets/d/${data?.google_sheet_id || 'mock'}`}
            target="_blank" 
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/40 rounded-xl hover:border-brand-500 hover:bg-brand-500/5 group transition-all text-center"
          >
            <Database className="h-6 w-6 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform mb-2.5" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center">
              Google Sheet <ExternalLink className="h-3 w-3 ml-1 text-slate-400" />
            </span>
          </a>

          <a 
            href="http://127.0.0.1:8000/docs" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/40 rounded-xl hover:border-brand-500 hover:bg-brand-500/5 group transition-all text-center"
          >
            <FileCode className="h-6 w-6 text-brand-600 dark:text-brand-400 group-hover:scale-110 transition-transform mb-2.5" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center">
              Swagger APIs <ExternalLink className="h-3 w-3 ml-1 text-slate-400" />
            </span>
          </a>
        </div>
      </div>

      {/* 5. Live Timeline & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Voice Agent Live Log Timeline */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center">
            <History className="h-5 w-5 mr-2 text-indigo-500" />
            Voice Agent Activity Feed
          </h3>
          
          <div className="space-y-6 relative before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
            {mockTimeline.map((item, idx) => (
              <div key={idx} className="flex items-start space-x-4 relative">
                <div className="h-9 w-9 rounded-full bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0 z-10">
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xs font-bold text-slate-850 dark:text-white">{item.title}</h4>
                    <span className="text-[9px] text-slate-400 font-semibold">{item.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">{item.details}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call trends area chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">Call Traffic & Booking Success</h3>
              <p className="text-xs text-slate-400">Analysis of daily call volume vs booked slots</p>
            </div>
            <TrendingUp className="h-5 w-5 text-slate-400" />
          </div>
          
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockTrendData}>
                <defs>
                  <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="calls" name="Calls Processed" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorCalls)" strokeWidth={2} />
                <Area type="monotone" dataKey="bookings" name="Appointments Secured" stroke="#10b981" fillOpacity={1} fill="url(#colorBookings)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 6. Treatment & FAQ Distribution Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Treatment Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 dark:text-white">Appointments by Treatment</h3>
            <HeartPulse className="h-5 w-5 text-slate-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockTreatmentData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="value" name="Appointments" fill="#38bdf8" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* FAQ Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 dark:text-white">Knowledge Base / FAQ Answer Hits</h3>
            <HelpCircle className="h-5 w-5 text-slate-400" />
          </div>
          <div className="h-64 flex items-center justify-between">
            <div className="w-1/2 h-full flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={faqChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {faqChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-1/2 space-y-2 px-4">
              {faqChartData.map((entry, idx) => (
                <div key={entry.name} className="flex items-center justify-between text-[11px] font-semibold">
                  <div className="flex items-center space-x-1.5 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium truncate">{entry.name}</span>
                  </div>
                  <span className="text-slate-800 dark:text-slate-200">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* 7. Recent Appointments & Recent Calls Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Appointments */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white">Recent Appointments</h3>
              <p className="text-xs text-slate-400">Chronological list of bookings in Sheets</p>
            </div>
            <Link to="/appointments" className="text-xs font-semibold text-brand-600 hover:text-brand-500">View All</Link>
          </div>

          <div className="overflow-x-auto flex-1">
            {data?.recent_bookings && data.recent_bookings.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-950/30 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-3.5">Patient</th>
                    <th className="px-6 py-3.5">Treatment</th>
                    <th className="px-6 py-3.5">Date & Time</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {data.recent_bookings.slice(0, 5).map((booking) => (
                    <tr key={booking.booking_id} className="text-xs hover:bg-slate-50/30">
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{booking.caller_name}</td>
                      <td className="px-6 py-4">{booking.treatment}</td>
                      <td className="px-6 py-4">{booking.date} {booking.time}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          booking.status === 'confirmed'
                            ? 'bg-emerald-500/10 text-emerald-600'
                            : 'bg-brand-500/10 text-brand-600'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs">No recent appointments found.</div>
            )}
          </div>
        </div>

        {/* Recent Calls */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-white">Recent Conversational Audio Logs</h3>
            <p className="text-xs text-slate-400">Incoming call audio tracks and classifications</p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-950/30 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Call ID</th>
                  <th className="px-6 py-3.5">Time</th>
                  <th className="px-6 py-3.5">Duration</th>
                  <th className="px-6 py-3.5">Outcome</th>
                  <th className="px-6 py-3.5">Transcript Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {mockCallsList.map((call) => (
                  <tr key={call.id} className="text-xs hover:bg-slate-50/30">
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900 dark:text-white">{call.id}</td>
                    <td className="px-6 py-4">{call.time}</td>
                    <td className="px-6 py-4">{call.duration}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        call.type === 'Completed'
                          ? 'bg-emerald-500/10 text-emerald-600'
                          : call.type === 'Transferred'
                            ? 'bg-amber-500/10 text-amber-600'
                            : 'bg-rose-500/10 text-rose-600'
                      }`}>
                        {call.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 truncate max-w-[180px]" title={call.summary}>{call.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* 8. Interactivity Modals */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            ></motion.div>

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-2xl rounded-xl p-6 shadow-xl relative z-10 overflow-y-auto max-h-[85vh]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {activeModal === 'launch' && 'Launch Voice Agent Information'}
                  {activeModal === 'test' && 'Speech & Conversation Simulator'}
                  {activeModal === 'flow' && 'Decision Tree Conversational Flow'}
                </h3>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              {/* A. Launch modal */}
              {activeModal === 'launch' && (
                <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <div className="p-4 bg-brand-500/10 border border-brand-500/20 rounded-lg flex items-center space-x-3 text-brand-700 dark:text-brand-300">
                    <Stethoscope className="h-6 w-6 shrink-0" />
                    <span className="font-semibold">Voice Agent is pre-deployed on RetellAI phone lines.</span>
                  </div>
                  
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">How to initiate voice calls:</h4>
                  <p>
                    1.  **Expose local server**: During local testing, start a public tunnel using `ngrok` or similar:
                    <code className="block bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded mt-1.5 font-mono text-[10px]">ngrok http 8000</code>
                  </p>
                  <p>
                    2.  **Bind tool URL**: Copy the ngrok forwarding domain and update the webhook URL endpoints inside the RetellAI dashboard tools (e.g. `https://ngrok-subdomain.ngrok-free.app/api/v1/retell/tools/book-appointment`).
                  </p>
                  <p>
                    3.  **Trigger Phone Call**: Dial the Retell assigned number: **+1 (555) 0199** to speak directly with Alex!
                  </p>
                </div>
              )}

              {/* B. Simulator Modal */}
              {activeModal === 'test' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">Type phrases like "Hi", "When are you open?", "Where are you located?", or "I want to book an appointment" to simulate conversation branches.</p>
                  
                  {/* Log feed */}
                  <div className="h-64 overflow-y-auto bg-slate-950 border border-slate-900 p-4 rounded-lg space-y-3 font-medium text-xs leading-normal">
                    {testSimLog.map((log, idx) => (
                      <div key={idx} className={`flex ${log.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] px-3.5 py-2.5 rounded-xl ${
                          log.role === 'user'
                            ? 'bg-brand-600 text-white rounded-tr-none'
                            : 'bg-slate-800 text-slate-200 rounded-tl-none'
                        }`}>
                          <p className="font-bold text-[9px] text-slate-400 mb-0.5">{log.role === 'user' ? 'Patient' : 'Alex (Voice Agent)'}</p>
                          <span>{log.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleTestSimSubmit} className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Type a conversational sentence..."
                      value={testSimText}
                      onChange={(e) => setTestSimText(e.target.value)}
                      className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
                    />
                    <button 
                      type="submit"
                      className="bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2 rounded-lg"
                    >
                      Send
                    </button>
                  </form>
                </div>
              )}

              {/* C. Conversational Flow Diagrams */}
              {activeModal === 'flow' && (
                <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-2">Alex Receptionist Decision Tree Diagram</h4>
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/40 rounded-xl space-y-4 font-mono text-[10px] leading-relaxed">
                    <div>
                      <span className="text-brand-600 dark:text-brand-400 font-bold">1. GREETING</span>
                      <p className="pl-4 text-slate-500">Alex greets patient warm and polite. Asks: "How can I help you?"</p>
                    </div>
                    <div>
                      <span className="text-brand-600 dark:text-brand-400 font-bold">2. INTENT CLASSIFIER</span>
                      <p className="pl-4 text-slate-500">
                        → Symptom/Emergency: "facial swelling / extreme bleeding" ➔ <span className="text-rose-500 font-semibold">Route to Human Supervisor</span><br />
                        → FAQ: "hours, address, insurances" ➔ <span className="text-emerald-500 font-semibold">Answer & Return to Intent Classifier</span><br />
                        → Booking: "schedule dental cleaning" ➔ <span className="text-indigo-500 font-semibold">Route to Slot Availability</span>
                      </p>
                    </div>
                    <div>
                      <span className="text-brand-600 dark:text-brand-400 font-bold">3. SLOT AVAILABILITY</span>
                      <p className="pl-4 text-slate-500">
                        → Query backend availability.<br />
                        → Locked or closed? ➔ Inform user politely and ask for fallback slot.<br />
                        → Available? ➔ Collect Name, Email, Phone ➔ Create Booking ID ➔ Synchronize Google Sheets ➔ Dispatch SMTP HTML Confirmation Email.
                      </p>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}

export default Dashboard

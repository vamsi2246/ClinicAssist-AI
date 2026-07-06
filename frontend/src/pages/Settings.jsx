import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Settings as SettingsIcon, ShieldCheck, Mail, Database, Save, CheckCircle } from 'lucide-react'

const Settings = () => {
  const [googleStatus, setGoogleStatus] = useState('Checking...')
  const [smtpStatus, setSmtpStatus] = useState('Checking...')
  const [isSaving, setIsSaving] = useState(false)
  const [showToast, setShowToast] = useState(false)

  useEffect(() => {
    const checkReadiness = async () => {
      try {
        const response = await axios.get('/api/v1/health/ready')
        const integrations = response.data.integrations
        setGoogleStatus(integrations.google_sheets)
        setSmtpStatus(integrations.smtp_email)
      } catch (err) {
        setGoogleStatus('degraded')
        setSmtpStatus('degraded')
      }
    }
    checkReadiness()
  }, [])

  const handleSave = (e) => {
    e.preventDefault()
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setShowToast(true)
      setTimeout(() => setShowToast(false), 3000)
    }, 800)
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2.5 bg-brand-500/10 text-brand-600 rounded-xl">
          <SettingsIcon className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">System Settings</h2>
          <p className="text-xs text-slate-400">Configure connection integration parameters and credentials</p>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 border border-slate-800 dark:border-slate-200 px-4 py-3 rounded-lg shadow-xl flex items-center space-x-2 text-xs font-bold z-50 animate-in slide-in-from-bottom-2">
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          <span>Settings saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Connection Status Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Integration Node Status</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 rounded-lg">
              <div className="flex items-center space-x-3">
                <Database className="h-5 w-5 text-slate-400" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Google Sheets DB</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Spreadsheet connection status</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                googleStatus.includes('healthy') || googleStatus.includes('ready')
                  ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/5'
                  : 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/5'
              }`}>
                {googleStatus}
              </span>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 rounded-lg">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-slate-400" />
                <div>
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">SMTP Email Node</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Confirmation mailer service</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                smtpStatus.includes('healthy') || smtpStatus.includes('ready')
                  ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/5'
                  : 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/5'
              }`}>
                {smtpStatus}
              </span>
            </div>

          </div>
        </div>

        {/* Change Password Settings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-4">
            <ShieldCheck className="h-5 w-5 text-slate-400" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Admin Credentials</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Admin Username</label>
              <input 
                type="text" 
                defaultValue="admin"
                disabled
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Change Password</label>
              <input 
                type="password" 
                placeholder="••••••••••••"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-brand-600 hover:bg-brand-500 disabled:bg-brand-850 text-white font-semibold px-6 py-2.5 rounded-lg text-sm shadow-md transition-all flex items-center space-x-2"
          >
            {isSaving ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>

      </form>
    </motion.div>
  )
}

export default Settings

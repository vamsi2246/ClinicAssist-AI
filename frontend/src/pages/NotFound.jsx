import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, AlertCircle } from 'lucide-react'

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-6 max-w-md"
      >
        <div className="inline-flex p-4 bg-rose-500/10 text-rose-500 rounded-full border border-rose-500/20">
          <AlertCircle className="h-12 w-12" />
        </div>
        
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">404 - Page Not Found</h1>
        
        <p className="text-sm text-slate-500 max-w-xs mx-auto">
          The requested page does not exist or you do not have administrative access permissions to view it.
        </p>

        <div className="pt-4">
          <Link
            to="/"
            className="inline-flex items-center bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-5 py-3 rounded-lg shadow-md transition-all space-x-2"
          >
            <Home className="h-4 w-4" />
            <span>Go Back Dashboard</span>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

export default NotFound

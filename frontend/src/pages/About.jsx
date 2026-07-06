import React from 'react'
import { motion } from 'framer-motion'
import { Info, Cpu, Layers, Sparkles } from 'lucide-react'

const About = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2.5 bg-brand-500/10 text-brand-600 rounded-xl">
          <Info className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">System Information</h2>
          <p className="text-xs text-slate-400">Architectural guidelines, technical stack, and software specifications of ClinicAssist AI</p>
        </div>
      </div>

      {/* Tech Specifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Cpu className="h-5 w-5 text-brand-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Frontend Architecture</h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            The frontend is constructed as a React Single Page Application (SPA) bundled with Vite for ultra-fast load times. It uses Tailwind CSS for clean layout alignments, Framer Motion for micro-interactions, and Recharts to visualize real-time call performance.
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-5 font-semibold">
            <li>Vite React bundler</li>
            <li>Tailwind CSS Dark Mode utilities</li>
            <li>Recharts responsive graphs</li>
            <li>Axios dynamic authorization interceptor</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-emerald-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Backend Middleware</h3>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            The backend middleware is written in Python 3.12+ using FastAPI. It exposes validation pipelines for incoming RetellAI tool calls, verifies HMAC-SHA256 signatures, coordinates database operations with Google Sheets, and schedules email notifications.
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc pl-5 font-semibold">
            <li>FastAPI async execution routing</li>
            <li>Pydantic v2 data validations</li>
            <li>HMAC-SHA256 hook signature verification</li>
            <li>PyJWT admin token validation</li>
          </ul>
        </div>

      </div>

      {/* Software Architecture Detail */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-6 rounded-xl shadow-sm space-y-4">
        <div className="flex items-center space-x-2.5">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Design Intent & Concurrency</h3>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          ClinicAssist AI resolves major operational pain-points: it handles high-volume simultaneous calls by utilizing thread-safe in-memory session caches to lock target timeslots. Additionally, it implements a smart error handler for Retell: rather than failing with HTTP errors, it returns 200 OK tool-rejections, allowing the voice agent to speak availability status naturally to the patient.
        </p>
      </div>

    </motion.div>
  )
}

export default About

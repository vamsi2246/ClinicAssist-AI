import React from 'react'
import { motion } from 'framer-motion'
import { HelpCircle, Clock, MapPin, ShieldCheck, PhoneCall, AlertOctagon } from 'lucide-react'

const FAQ = () => {
  const faqs = [
    {
      question: "What are the clinic's operating hours?",
      answer: "ClinicAssist Dental is open Monday to Friday: 9:00 AM – 5:00 PM, and Saturday: 10:00 AM – 2:00 PM. We are closed on Sundays. Appointments cannot be booked outside these timings.",
      icon: Clock
    },
    {
      question: "Where is the clinic located, and is parking validated?",
      answer: "We are located at 123 Health Ave, Suite 100, New York, NY 10001. Yes, we provide free parking validation for patients in the attached building garage for up to 2 hours.",
      icon: MapPin
    },
    {
      question: "Which insurance plans does the clinic accept?",
      answer: "We accept most major PPO plans including Delta Dental, Aetna, Cigna, MetLife, Guardian, and Blue Cross Blue Shield. We do not accept HMO plans at this time, but we offer interest-free payment options via CareCredit.",
      icon: ShieldCheck
    },
    {
      question: "How does the AI handle medical emergencies?",
      answer: "Our voice receptionist, Alex, is trained to detect critical words like 'uncontrollable pain', 'bleeding', 'swelling', or 'broken tooth'. If detected during business hours, the agent immediately transfers the call to a human receptionist. Off-hours, patients are instructed to call 911 or visit the nearest ER.",
      icon: AlertOctagon
    },
    {
      question: "Can patients reschedule or cancel their appointments via voice?",
      answer: "Yes. By providing their unique Booking ID (e.g. BK-20260710-JD4567), callers can request cancellation or ask to shift their slot. The AI agent executes tools that dynamically update the Google Sheets database ledger and triggers secondary confirmation notifications.",
      icon: PhoneCall
    }
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center space-x-3 mb-2">
        <div className="p-2.5 bg-brand-500/10 text-brand-600 rounded-xl">
          <HelpCircle className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Knowledge Base & FAQs</h2>
          <p className="text-xs text-slate-400">Pre-loaded scripts and guidelines that train the RetellAI voice agent</p>
        </div>
      </div>

      <div className="space-y-6">
        {faqs.map((faq, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-xl p-6 shadow-sm flex items-start space-x-4">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 text-brand-600 dark:text-brand-400 rounded-lg shrink-0">
              <faq.icon className="h-5 w-5" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{faq.question}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{faq.answer}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default FAQ

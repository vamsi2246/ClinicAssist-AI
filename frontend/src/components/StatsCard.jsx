import React from 'react'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

const StatsCard = ({ title, value, icon: Icon, trend, trendType, description }) => {
  const isPositive = trendType === 'positive'
  const isNeutral = trendType === 'neutral'

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 shadow-sm rounded-xl p-6 transition-all hover:shadow-md hover:border-slate-300/60 dark:hover:border-slate-700/80 duration-200">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{title}</span>
        <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 text-brand-600 dark:text-brand-400 rounded-lg">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      
      <div className="mt-4 flex items-baseline">
        <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</h3>
      </div>
      
      {trend && (
        <div className="mt-3 flex items-center space-x-1.5">
          <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
            isPositive 
              ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/5 dark:text-emerald-400' 
              : isNeutral 
                ? 'bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400'
                : 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/5 dark:text-rose-400'
          }`}>
            {!isNeutral && (isPositive ? <ArrowUpRight className="h-3 w-3 mr-0.5" /> : <ArrowDownRight className="h-3 w-3 mr-0.5" />)}
            {trend}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            {description}
          </span>
        </div>
      )}
    </div>
  )
}

export default StatsCard

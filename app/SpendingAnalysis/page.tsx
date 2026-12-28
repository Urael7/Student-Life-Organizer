'use client'

import Sidebar from '../components/Sidebar'
import { useCallback, useEffect, useState } from 'react'
import {
  TrendingUp,
  DollarSign,
  Wallet,
  Target,
  AlertCircle,
  ShoppingCart,
  Coffee,
  Bus,
  BookOpen,
  PieChart,
  BarChart3,
  RefreshCw,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useUser } from '../components/UserProvider'
import {
  getSpendingAnalytics,
  getCurrentBudget,
  errorMessage,
  SpendingAnalytics,
} from '@/lib/api'
import { formatMonth } from '@/lib/dates'

const CATEGORY_ICONS: { [key: string]: React.ReactElement } = {
  Food: <Coffee className="w-5 h-5" />,
  Transportation: <Bus className="w-5 h-5" />,
  Shopping: <ShoppingCart className="w-5 h-5" />,
  Education: <BookOpen className="w-5 h-5" />,
}

const PERIODS = { '1 Month': 1, '3 Months': 3, '6 Months': 6, '1 Year': 12 }

export default function SpendingAnalysisPage() {
  const router = useRouter()
  const { avatarSrc } = useUser()
  const [period, setPeriod] = useState<keyof typeof PERIODS>('3 Months')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [monthlyLimit, setMonthlyLimit] = useState(0)
  const [{ monthly, categories }, setAnalytics] = useState<SpendingAnalytics>({
    monthly: [],
    categories: [],
  })

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const [analytics, budget] = await Promise.all([
        getSpendingAnalytics(PERIODS[period]),
        getCurrentBudget(),
      ])
      setAnalytics(analytics)
      setMonthlyLimit(budget.limit)
    } catch (err) {
      setError(errorMessage(err, 'Failed to load spending analysis'))
    } finally {
      setIsLoading(false)
    }
  }, [period])

  useEffect(() => {
    loadData()
  }, [loadData])

  const totalSpending = monthly.reduce((sum, m) => sum + m.amount, 0)
  const averageSpending = monthly.length > 0 ? totalSpending / monthly.length : 0
  const periodBudget = monthlyLimit * monthly.length
  const budgetUsage = periodBudget > 0 ? (totalSpending / periodBudget) * 100 : 0
  const isOverBudget = totalSpending > periodBudget

  /** Percentage change from the month before, or null when there is nothing to compare. */
  const changeFrom = (index: number) => {
    const previous = monthly[index - 1]?.amount
    if (!previous) return null
    return Math.round(((monthly[index].amount - previous) / previous) * 1000) / 10
  }

  const maxAmount = Math.max(...monthly.map((m) => m.amount), 1)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />

      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="page-header border-b border-gray-200 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold break-words text-gray-900">Spending Analysis</h1>
                <p className="text-sm text-gray-500 mt-1">
                  See where your money goes, by month and by category.
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={loadData}
                  title="Refresh analytics"
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-gray-100 rounded-lg transition"
                >
                  <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={() => router.push('/profile')}
                  className="hidden sm:block flex-shrink-0 w-10 h-10 rounded-full overflow-hidden shadow hover:scale-105 transition-transform"
                >
                  <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {error && <div className="card p-4 text-sm text-red-600">{error}</div>}

          {/* Time Range Selector */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">Analysis Period</h2>
              <p className="text-xs text-gray-500">Applies to everything below, this month included</p>
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as keyof typeof PERIODS)}
              className="border border-gray-300 rounded-lg py-2 px-3 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {Object.keys(PERIODS).map(name => <option key={name}>{name}</option>)}
            </select>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <DollarSign className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Total Spending</h3>
              <p className="text-2xl font-bold break-words text-blue-600">ETB {totalSpending.toFixed(2)}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Average Monthly</h3>
              <p className="text-2xl font-bold break-words text-green-600">ETB {averageSpending.toFixed(2)}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Budget Usage</h3>
              <p className="text-2xl font-bold break-words text-purple-600">{periodBudget > 0 ? `${budgetUsage.toFixed(1)}%` : 'N/A'}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Budget Status</h3>
              <p
                className={`text-lg font-bold mt-1 ${
                  periodBudget === 0 ? 'text-gray-500' : isOverBudget ? 'text-red-600' : 'text-green-600'
                }`}
              >
                {periodBudget === 0 ? 'No Limit Set' : isOverBudget ? 'Over Budget' : 'On Track'}
              </p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Monthly Trend */}
            <div className="bg-white p-5 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Monthly Spending Trend
              </h2>

              <div className="space-y-4">
                {monthly.map((month, index) => {
                  const change = changeFrom(index)
                  return (
                  <div key={month.month} className="space-y-2">
                    <div className="flex flex-wrap justify-between items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-semibold text-gray-800">{formatMonth(month.month)}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gray-900">
                          ETB {month.amount.toFixed(2)}
                        </span>
                        {change !== null && change !== 0 && (
                          <span
                            className={`flex items-center text-xs font-semibold ${
                              change > 0 ? 'text-red-500' : 'text-green-500'
                            }`}
                          >
                            {change > 0 ? '+' : ''}
                            {change}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-700"
                        style={{ width: `${(month.amount / maxAmount) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  )
                })}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white p-5 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-purple-600" />
                Category Breakdown
              </h2>

              <div className="space-y-4">
                {categories.length === 0 && (
                  <p className="text-sm text-gray-500">No expenses recorded in this period.</p>
                )}
                {categories.map((category) => (
                  <div
                    key={category.name}
                    className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-white shadow-sm`}>
                        {CATEGORY_ICONS[category.name] ?? <Wallet className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">{category.name}</h4>
                        <p className="text-xs text-gray-500">{category.percentage}% of total</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        ETB {category.amount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
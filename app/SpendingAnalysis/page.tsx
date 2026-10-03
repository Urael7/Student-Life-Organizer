'use client'

import Sidebar from '../components/Sidebar'
import { useState, useEffect, useMemo } from 'react'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  AlertCircle,
  ShoppingCart,
  Coffee,
  Home,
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
  getTransactions,
  ApiTransaction,
  CurrentBudget,
} from '@/lib/api'

type SpendingCategory = {
  name: string
  amount: number
  percentage: number
  color: string
  icon: React.ReactElement
}

type MonthlySpending = {
  month: string
  amount: number
  change: number
}

const CATEGORY_COLORS: { [key: string]: { color: string; icon: React.ReactElement; hex: string } } = {
  Food: { color: 'bg-blue-500', icon: <Coffee className="w-5 h-5" />, hex: '#3B82F6' },
  'Food & Dining': { color: 'bg-blue-500', icon: <Coffee className="w-5 h-5" />, hex: '#3B82F6' },
  Transportation: { color: 'bg-green-500', icon: <Home className="w-5 h-5" />, hex: '#22C55E' },
  Shopping: { color: 'bg-purple-500', icon: <ShoppingCart className="w-5 h-5" />, hex: '#A855F7' },
  Education: { color: 'bg-orange-500', icon: <BookOpen className="w-5 h-5" />, hex: '#F97316' },
  Entertainment: { color: 'bg-red-500', icon: <TrendingUp className="w-5 h-5" />, hex: '#EF4444' },
}

const DEFAULT_COLOR = {
  color: 'bg-slate-500',
  icon: <DollarSign className="w-5 h-5" />,
  hex: '#64748B',
}

export default function SpendingAnalysisPage() {
  const router = useRouter()
  const { avatarSrc } = useUser()
  const [timeRange, setTimeRange] = useState('3 Months')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [isLoading, setIsLoading] = useState(true)

  const [transactions, setTransactions] = useState<ApiTransaction[]>([])
  const [budget, setBudget] = useState<CurrentBudget | null>(null)
  const [analyticsData, setAnalyticsData] = useState<{
    monthly: { month: string; amount: number }[]
    categories: { name: string; amount: number; percentage: number }[]
  }>({ monthly: [], categories: [] })

  const loadData = async () => {
    setIsLoading(true)
    try {
      const [analytics, currentBudget, txList] = await Promise.all([
        getSpendingAnalytics(),
        getCurrentBudget(),
        getTransactions(),
      ])

      setAnalyticsData(analytics)
      setBudget(currentBudget)
      setTransactions(txList)
    } catch (err) {
      console.error('Failed to load spending analysis:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Build live category breakdown from real transactions
  const spendingCategories: SpendingCategory[] = useMemo(() => {
    const expenses = transactions.filter((t) => t.type === 'expense')
    const totalExp = expenses.reduce((sum, t) => sum + Number(t.amount || 0), 0)

    if (totalExp === 0) {
      return [
        {
          name: 'Food & Dining',
          amount: 0,
          percentage: 0,
          color: 'bg-blue-500',
          icon: <Coffee className="w-5 h-5" />,
        },
      ]
    }

    const catMap = new Map<string, number>()
    for (const tx of expenses) {
      const cat = tx.category || 'Other'
      catMap.set(cat, (catMap.get(cat) || 0) + Number(tx.amount || 0))
    }

    return Array.from(catMap.entries())
      .map(([name, amount]) => {
        const style = CATEGORY_COLORS[name] || DEFAULT_COLOR
        const percentage = Math.round((amount / totalExp) * 100)
        return {
          name,
          amount,
          percentage,
          color: style.color,
          icon: style.icon,
        }
      })
      .sort((a, b) => b.amount - a.amount)
  }, [transactions])

  // Build monthly spending from analytics or transactions
  const monthlySpending: MonthlySpending[] = useMemo(() => {
    if (analyticsData.monthly && analyticsData.monthly.length > 0) {
      return analyticsData.monthly.map((m, idx, arr) => {
        const prev = idx > 0 ? arr[idx - 1].amount : m.amount
        const change = prev > 0 ? Math.round(((m.amount - prev) / prev) * 100 * 10) / 10 : 0
        return {
          month: m.month,
          amount: m.amount,
          change,
        }
      })
    }

    // Fallback based on transactions if available
    const expenses = transactions.filter((t) => t.type === 'expense')
    const total = expenses.reduce((sum, t) => sum + Number(t.amount || 0), 0)
    return [{ month: 'Current', amount: total, change: 0 }]
  }, [analyticsData, transactions])

  const numMonthsMap = {
    '1 Month': 1,
    '3 Months': 3,
    '6 Months': 6,
    '1 Year': 12,
  } as const

  const numMonths = numMonthsMap[timeRange as keyof typeof numMonthsMap] || 3
  const filteredMonthly = monthlySpending.slice(-numMonths)
  const totalSpending = filteredMonthly.reduce((sum, m) => sum + m.amount, 0)
  const averageSpending = filteredMonthly.length > 0 ? totalSpending / filteredMonthly.length : 0
  const monthlyBudget = budget?.limit || 2000
  const periodBudget = monthlyBudget * filteredMonthly.length
  const budgetUsage = periodBudget > 0 ? (totalSpending / periodBudget) * 100 : 0
  const isOverBudget = totalSpending > periodBudget

  const maxAmount = Math.max(...filteredMonthly.map((m) => m.amount), 1)

  const getCategoryColor = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'bg-blue-500': 'bg-blue-100 text-blue-700 border-blue-200',
      'bg-green-500': 'bg-green-100 text-green-700 border-green-200',
      'bg-purple-500': 'bg-purple-100 text-purple-700 border-purple-200',
      'bg-orange-500': 'bg-orange-100 text-orange-700 border-orange-200',
      'bg-red-500': 'bg-red-100 text-red-700 border-red-200',
    }
    return colorMap[color] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const colorHex: { [key: string]: string } = {
    'bg-blue-500': '#3B82F6',
    'bg-green-500': '#22C55E',
    'bg-purple-500': '#A855F7',
    'bg-orange-500': '#F97316',
    'bg-red-500': '#EF4444',
    'bg-slate-500': '#64748B',
  }

  let deg = 0
  const gradientParts = spendingCategories.map((cat) => {
    const from = deg
    deg += cat.percentage * 3.6
    const hex = colorHex[cat.color] || '#64748B'
    return `${hex} ${from}deg ${deg}deg`
  })

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />

      <div className="flex-1">
        {/* Header */}
        <header className="page-header border-b border-gray-200 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Spending Analysis</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Live insights and category distributions computed from your database.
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
                  className="w-10 h-10 rounded-full overflow-hidden shadow hover:scale-105 transition-transform"
                >
                  <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Time Range Selector */}
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">Analysis Period</h2>
              <p className="text-xs text-gray-500">Filter timeframe for trend evaluations</p>
            </div>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg py-2 px-3 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option>1 Month</option>
              <option>3 Months</option>
              <option>6 Months</option>
              <option>1 Year</option>
            </select>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <DollarSign className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Total Spending</h3>
              <p className="text-2xl font-bold text-blue-600">ETB {totalSpending.toFixed(2)}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Average Monthly</h3>
              <p className="text-2xl font-bold text-green-600">ETB {averageSpending.toFixed(2)}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Budget Usage</h3>
              <p className="text-2xl font-bold text-purple-600">{budgetUsage.toFixed(1)}%</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center">
              <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Budget Status</h3>
              <p
                className={`text-lg font-bold mt-1 ${
                  isOverBudget ? 'text-red-600' : 'text-green-600'
                }`}
              >
                {isOverBudget ? 'Over Budget' : 'On Track'}
              </p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Monthly Trend */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                Monthly Spending Trend
              </h2>

              <div className="space-y-4">
                {filteredMonthly.map((month) => (
                  <div key={month.month} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-semibold text-gray-800">{month.month}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gray-900">
                          ETB {month.amount.toFixed(2)}
                        </span>
                        {month.change !== 0 && (
                          <span
                            className={`flex items-center text-xs font-semibold ${
                              month.change > 0 ? 'text-red-500' : 'text-green-500'
                            }`}
                          >
                            {month.change > 0 ? '+' : ''}
                            {month.change}%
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
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-100 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-purple-600" />
                Category Breakdown
              </h2>

              <div className="space-y-4">
                {spendingCategories.map((category) => (
                  <div
                    key={category.name}
                    className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-white shadow-sm`}>
                        {category.icon}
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
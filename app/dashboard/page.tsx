'use client'

import Link from 'next/link'
import Sidebar from '../components/Sidebar'
import { Plus, Clock, BookOpen, Calendar, CheckCircle, ClipboardList, Wallet } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useUser } from '../components/UserProvider'
import { useAppData } from '../components/AppDataProvider'
import { Assignment } from '@/lib/api'

export default function DashboardPage() {
  const router = useRouter();
  const { firstName, avatarSrc } = useUser()
  const { stats } = useAppData()

  const handleProfileClick = () => {
    router.push('/profile');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="page-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="animate-fade-in-up">
                <h1 className="page-title">Dashboard</h1>
                <p className="page-subtitle mt-1">Welcome back, {firstName || 'User'}! Here&#39;s what&#39;s happening today.</p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleProfileClick}
                  className="hidden sm:block flex-shrink-0 w-12 h-12 rounded-full overflow-hidden shadow-lg hover:scale-110 transition-transform duration-200 cursor-pointer"
                >
                  <img
                    src={avatarSrc}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Quick Stats */}
          <div className="stat-grid md:grid-cols-2 lg:grid-cols-4 animate-fade-in-up">
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Active Courses</h3>
              <p className="text-3xl font-bold text-blue-600">{stats?.counts?.activeCourses ?? 0}</p>
            </div>
            
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Completed Tasks</h3>
              <p className="text-3xl font-bold text-green-600">{stats?.counts?.completedTasks ?? 0}</p>
            </div>
            
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Class Hours / Week</h3>
              <p className="text-3xl font-bold text-purple-600">{stats?.counts?.weeklyClassHours ?? 0}</p>
            </div>
            
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Upcoming Exams</h3>
              <p className="text-3xl font-bold text-orange-600">{stats?.counts?.upcomingExams ?? 0}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="stat-grid md:grid-cols-3 animate-slide-in-left">
            <Link href="/Assignments" className="card p-5 sm:p-6 text-center hover-lift cursor-pointer">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">View Assignments</h3>
              <p className="text-gray-600">Check your upcoming deadlines</p>
            </Link>
            
            <Link href="/ClassSchedule" className="card p-5 sm:p-6 text-center hover-lift cursor-pointer">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Class Schedule</h3>
              <p className="text-gray-600">See today&#39;s classes</p>
            </Link>
            
            <Link href="/BudgetTracker" className="card p-5 sm:p-6 text-center hover-lift cursor-pointer">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Budget Overview</h3>
              <p className="text-gray-600">Track your expenses</p>
            </Link>
          </div>

          {/* Recent Activity */}
          <div className="card p-5 sm:p-8 animate-fade-in-up">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Clock className="w-6 h-6 text-blue-600" />
              Recent Activity
            </h2>
            
            <div className="space-y-4">
              {stats && stats.recentAssignments && stats.recentAssignments.length > 0 ? (
                stats.recentAssignments.map((assignment: Assignment) => (
                  <div key={assignment._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-[10rem]">
                      <p className="font-medium text-gray-900">{assignment.title}</p>
                      <p className="text-sm text-gray-600">{assignment.subject} - {assignment.status}</p>
                    </div>
                    <span className="text-sm text-gray-500">Due: {assignment.dueDate}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">
                  Nothing here yet. Add your first assignment to get started.
                </p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

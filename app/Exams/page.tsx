'use client'

import Sidebar from '../components/Sidebar'
import { useState, useEffect } from 'react'
import { Calendar, Clock, MapPin, BookOpen, AlertCircle, CheckCircle, XCircle, Search, Plus, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getExams, createExam, updateExam, deleteExam, errorMessage, Exam } from '@/lib/api'
import { daysUntil } from '@/lib/dates'
import { useUser } from '../components/UserProvider'
import { useAppData } from '../components/AppDataProvider'

export default function ExamsPage() {
  const router = useRouter();
  const { avatarSrc } = useUser()
  const { refreshStats } = useAppData()

  const [exams, setExams] = useState<Exam[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [subjectFilter, setSubjectFilter] = useState('All Subjects')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [newExam, setNewExam] = useState({ title: '', subject: '', date: '', time: '', location: '', duration: '', priority: 'Medium' })

  const fetchExams = async () => {
    try {
      const data = await getExams();
      setExams(data);
    } catch (err) {
      setError(errorMessage(err, 'Failed to fetch exams'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setNewExam({ ...newExam, [e.target.name]: e.target.value })
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const created = await createExam({
        title: newExam.title,
        subject: newExam.subject,
        date: newExam.date,
        time: newExam.time,
        location: newExam.location,
        duration: newExam.duration,
        priority: newExam.priority as 'High' | 'Medium' | 'Low',
        status: 'Upcoming'
      })
      setExams([created, ...exams])
      setNewExam({ title: '', subject: '', date: '', time: '', location: '', duration: '', priority: 'Medium' })
      setIsAddModalOpen(false)
      refreshStats()
    } catch (err) {
      setError(errorMessage(err, 'Failed to add exam'));
    }
  }

  const handleMarkAsCompleted = async (id: string) => {
    try {
      const updated = await updateExam(id, { status: 'Completed' })
      setExams(exams.map(e => e._id === id ? updated : e))
      refreshStats()
    } catch (err) {
      setError(errorMessage(err, 'Failed to update exam status'));
    }
  }

  const handleDelete = async (exam: Exam) => {
    if (!window.confirm(`Delete "${exam.title}"?`)) return
    try {
      await deleteExam(exam._id)
      setExams(prev => prev.filter(e => e._id !== exam._id))
      refreshStats()
    } catch (err) {
      setError(errorMessage(err, 'Failed to delete exam'))
    }
  }

  const handleGlobalMarkAsDone = async () => {
    const upcomingExams = exams.filter(exam => exam.status === 'Upcoming')
    if (upcomingExams.length === 0) return
    const sortedUpcoming = [...upcomingExams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const next = sortedUpcoming[0]
    await handleMarkAsCompleted(next._id)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-700 border-green-200'
      case 'Cancelled': return 'bg-red-100 text-red-700 border-red-200'
      case 'Upcoming': return 'bg-blue-100 text-blue-700 border-blue-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-700 border-red-200'
      case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Low': return 'bg-green-100 text-green-700 border-green-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.title.toLowerCase().includes(search.toLowerCase()) ||
                         exam.subject.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All Status' || exam.status === statusFilter
    const matchesSubject = subjectFilter === 'All Subjects' || exam.subject === subjectFilter
    return matchesSearch && matchesStatus && matchesSubject
  })

  const upcomingExams = exams.filter(exam => exam.status === 'Upcoming')
  const completedExams = exams.filter(exam => exam.status === 'Completed')

  const subjects = ['All Subjects', ...new Set(exams.map(e => e.subject))]

  let nextExamText = 'N/A'
  if (upcomingExams.length > 0) {
    const sorted = [...upcomingExams].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    const days = daysUntil(sorted[0].date)
    nextExamText = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
     
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="page-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="animate-fade-in-up">
                <h1 className="page-title">Exams</h1>
                <p className="page-subtitle mt-1">Track your upcoming and past exams.</p>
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
          {error && <div className="card p-4 text-sm text-red-600">{error}</div>}

          {/* Quick Stats */}
          <div className="stat-grid md:grid-cols-3 animate-fade-in-up">
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Upcoming</h3>
              <p className="text-3xl font-bold text-blue-600">{upcomingExams.length}</p>
            </div>
           
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Completed</h3>
              <p className="text-3xl font-bold text-green-600">{completedExams.length}</p>
            </div>
           
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Next Exam</h3>
              <p className="text-3xl font-bold text-purple-600">{nextExamText}</p>
            </div>
          </div>

          {/* Search + Filters */}
          <div className="card p-5 sm:p-6 animate-slide-in-left">
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search exams..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 lg:flex [&>:last-child:nth-child(odd)]:col-span-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field lg:w-auto"
                >
                  <option>All Status</option>
                  <option>Upcoming</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="input-field lg:w-auto"
                >
                  {subjects.map(sub => <option key={sub}>{sub}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Upcoming Exams */}
          {isLoading ? (
            <div className="card p-5 sm:p-8 text-center text-gray-600">Loading exams...</div>
          ) : (
            <div className="card p-5 sm:p-8 animate-fade-in-up">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Clock className="w-6 h-6 text-blue-600" />
                Upcoming Exams
              </h2>
             
              <div className="space-y-4">
                {!filteredExams.some(exam => exam.status === 'Upcoming') && (
                  <p className="text-gray-500">No upcoming exams.</p>
                )}
                {filteredExams.filter(exam => exam.status === 'Upcoming').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((exam, index) => (
                  <div
                    key={exam._id}
                    className="p-4 sm:p-6 border border-gray-200 rounded-lg hover-lift"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <h3 className="min-w-0 break-words text-xl font-semibold text-gray-900">{exam.title}</h3>
                          <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getPriorityColor(exam.priority)}`}>
                            {exam.priority} Priority
                          </span>
                          <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(exam.status)}`}>
                            {exam.status}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-4">{exam.subject}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{exam.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{exam.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span>{exam.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            <span>{exam.duration}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 md:ml-6">
                        <button 
                          onClick={() => handleMarkAsCompleted(exam._id)}
                          className="p-2 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 transition-colors duration-200" 
                          title="Mark as completed"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(exam)}
                          className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors duration-200"
                          title="Delete exam"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past Exams */}
          {!isLoading && (
            <div className="card p-5 sm:p-8 animate-slide-in-left">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                Past Exams
              </h2>
             
              <div className="space-y-4">
                {!filteredExams.some(exam => exam.status !== 'Upcoming') && (
                  <p className="text-gray-500">No past exams.</p>
                )}
                {filteredExams.filter(exam => exam.status !== 'Upcoming').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((exam, index) => (
                  <div
                    key={exam._id}
                    className="p-4 sm:p-6 border border-gray-200 rounded-lg hover-lift"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <h3 className="min-w-0 break-words text-xl font-semibold text-gray-900">{exam.title}</h3>
                          <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(exam.status)}`}>
                            {exam.status}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-4">{exam.subject}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{exam.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{exam.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span>{exam.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            <span>{exam.duration}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 md:ml-6">
                        <button
                          onClick={() => handleDelete(exam)}
                          className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors duration-200"
                          title="Delete exam"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="stat-grid md:grid-cols-3 animate-fade-in-up">
            <div className="card p-5 sm:p-6 text-center hover-lift cursor-pointer" onClick={() => setIsAddModalOpen(true)}>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Exam</h3>
              <p className="text-gray-600">Schedule a new exam</p>
            </div>
           
            <div className="card p-5 sm:p-6 text-center hover-lift cursor-pointer" onClick={handleGlobalMarkAsDone}>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Mark as Done</h3>
              <p className="text-gray-600">Mark next exam as completed</p>
            </div>
           
            <div
              className="card p-5 sm:p-6 text-center hover-lift cursor-pointer"
              onClick={() => router.push('/resources')}
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Study Materials</h3>
              <p className="text-gray-600">Access resources</p>
            </div>
          </div>
        </main>
      </div>

      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-panel">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
             aria-label="Close">
              <XCircle className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Add New Exam</h2>
            <form onSubmit={handleAddSubmit}>
              <input
                name="title"
                value={newExam.title}
                onChange={handleInputChange}
                placeholder="Exam Name"
                className="input-field mb-4 w-full"
                required
              />
              <input
                name="subject"
                value={newExam.subject}
                onChange={handleInputChange}
                placeholder="Subject"
                className="input-field mb-4 w-full"
                required
              />
              <input
                name="date"
                type="date"
                value={newExam.date}
                onChange={handleInputChange}
                className="input-field mb-4 w-full font-sans"
                required
              />
              <input
                name="time"
                value={newExam.time}
                onChange={handleInputChange}
                placeholder="Time (e.g., 9:00 AM)"
                className="input-field mb-4 w-full"
                required
              />
              <input
                name="location"
                value={newExam.location}
                onChange={handleInputChange}
                placeholder="Venue"
                className="input-field mb-4 w-full"
                required
              />
              <input
                name="duration"
                value={newExam.duration}
                onChange={handleInputChange}
                placeholder="Total Time (e.g., 2 hours)"
                className="input-field mb-4 w-full"
                required
              />
              <select
                name="priority"
                value={newExam.priority}
                onChange={handleInputChange}
                className="input-field mb-4 w-full"
                required
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
              <button type="submit" className="btn-primary w-full mb-4">Submit</button>
            </form>
            <button 
              onClick={() => setIsAddModalOpen(false)} 
              className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
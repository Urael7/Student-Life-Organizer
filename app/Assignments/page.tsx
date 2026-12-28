'use client'

import Sidebar from '../components/Sidebar'
import { useState, useEffect } from 'react'
import { Search, Plus, Calendar, BookOpen, CheckCircle, Clock, X, Upload, Download, Paperclip, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getAssignments, createAssignment, updateAssignment, deleteAssignment, submitAssignmentFile, downloadAssignmentFile, errorMessage, Assignment } from '@/lib/api'
import { MAX_UPLOAD_MB } from '@/lib/config'
import { daysUntil, dueLabel } from '@/lib/dates'
import { useUser } from '../components/UserProvider'
import { useAppData } from '../components/AppDataProvider'

export default function AssignmentsPage() {
  const router = useRouter();
  const { avatarSrc } = useUser()
  const { refreshStats } = useAppData()

  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [subjectFilter, setSubjectFilter] = useState('All Subjects')
  const [dueFilter, setDueFilter] = useState('Due Date')
  const [showAddPopup, setShowAddPopup] = useState(false)

  // Add Assignment Form State
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newSubject, setNewSubject] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [newPriority, setNewPriority] = useState<Assignment['priority']>('Medium')

  const fetchAssignments = async () => {
    try {
      const data = await getAssignments();
      setAssignments(data);
    } catch (err) {
      setError(errorMessage(err, 'Failed to fetch assignments'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const toggleComplete = async (id: string) => {
    const target = assignments.find(a => a._id === id);
    if (!target) return;
    try {
      const updated = await updateAssignment(id, {
        completed: !target.completed
      });
      setAssignments(assignments.map(a => a._id === id ? updated : a));
      refreshStats();
    } catch (err) {
      setError(errorMessage(err, 'Failed to update assignment status'));
    }
  };

  const handleDelete = async (assignment: Assignment) => {
    if (!window.confirm(`Delete "${assignment.title}"? This also removes its uploaded file.`)) return;
    try {
      await deleteAssignment(assignment._id);
      setAssignments(prev => prev.filter(a => a._id !== assignment._id));
      refreshStats();
    } catch (err) {
      setError(errorMessage(err, 'Failed to delete assignment'));
    }
  };

  const handleFileUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Cleared so that picking the same file again still triggers an upload.
    e.target.value = '';
    if (!file) return;
    try {
      const updated = await submitAssignmentFile(id, file);
      setAssignments(assignments.map(a => a._id === id ? updated : a));
      refreshStats();
    } catch (err) {
      setError(errorMessage(err, 'Failed to upload submission file'));
    }
  };

  const handleFileDownload = async (id: string, filename: string) => {
    try {
      await downloadAssignmentFile(id, filename);
    } catch (err) {
      setError(errorMessage(err, 'Failed to download submission file'));
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-700 border-red-200'
      case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'Low': return 'bg-green-100 text-green-700 border-green-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-700 border-green-200'
      case 'Overdue': return 'bg-red-100 text-red-700 border-red-200'
      case 'Pending': return 'bg-blue-100 text-blue-700 border-blue-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(search.toLowerCase()) ||
                         assignment.subject.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All Status' || assignment.status === statusFilter
    const matchesSubject = subjectFilter === 'All Subjects' || assignment.subject === subjectFilter
    const days = daysUntil(assignment.dueDate)
    let matchesDue = true
    if (dueFilter === 'Due Today') matchesDue = days === 0
    else if (dueFilter === 'Next 7 Days') matchesDue = days >= 0 && days <= 7
    else if (dueFilter === 'In 8-14 Days') matchesDue = days > 7 && days <= 14
    else if (dueFilter === 'Due Soon') matchesDue = !assignment.completed && days >= 0 && days <= 2
    return matchesSearch && matchesStatus && matchesSubject && matchesDue
  })

  const subjects = [...new Set(assignments.map(a => a.subject))]

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const created = await createAssignment({
        title: newTitle,
        subject: newSubject,
        description: newDescription,
        dueDate: newDueDate,
        priority: newPriority,
      })
      setAssignments([created, ...assignments])
      setShowAddPopup(false)
      setNewTitle('')
      setNewDescription('')
      setNewSubject('')
      setNewDueDate('')
      setNewPriority('Medium')
      refreshStats()
    } catch (err) {
      setError(errorMessage(err, 'Failed to create assignment'));
    }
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
                <h1 className="page-title">Assignments</h1>
                <p className="page-subtitle mt-1">Track and manage your academic assignments.</p>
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

          {/* Search + Filters */}
          <div className="card p-5 sm:p-6 animate-slide-in-left">
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search assignments..."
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
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Overdue</option>
                </select>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="input-field lg:w-auto"
                >
                  <option>All Subjects</option>
                  {subjects.map(subject => <option key={subject}>{subject}</option>)}
                </select>
                <select
                  value={dueFilter}
                  onChange={(e) => setDueFilter(e.target.value)}
                  className="input-field lg:w-auto"
                >
                  <option>Due Date</option>
                  <option>Due Today</option>
                  <option>Next 7 Days</option>
                  <option>In 8-14 Days</option>
                  <option>Due Soon</option>
                </select>
              </div>
            </div>
          </div>

          {/* Assignments List */}
          {isLoading ? (
            <div className="card p-5 sm:p-8 text-center text-gray-600">Loading assignments...</div>
          ) : (
            <div className="space-y-4 animate-fade-in-up">
              {filteredAssignments.map((assignment, index) => (
                <div
                  key={assignment._id}
                  className="card p-5 sm:p-6 hover-lift"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <h3 className="min-w-0 break-words text-xl font-semibold text-gray-900">{assignment.title}</h3>
                        <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getPriorityColor(assignment.priority)}`}>
                          {assignment.priority}
                        </span>
                        <span className={`px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(assignment.status)}`}>
                          {assignment.status}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-4">{assignment.description}</p>
                      
                      {assignment.submissionOriginalName && (
                        <div className="text-sm text-green-600 mb-4 flex items-center gap-1.5 p-2 bg-green-50 rounded-lg max-w-md">
                          <Paperclip className="w-4 h-4" />
                          <span className="font-medium truncate">
                            Submitted: {assignment.submissionOriginalName} ({(assignment.submissionFileSize ? assignment.submissionFileSize / 1024 : 0).toFixed(1)} KB)
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4" />
                          <span>{assignment.subject}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>Due: {assignment.dueDate}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>{assignment.completed ? 'Done' : dueLabel(assignment.dueDate)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 md:ml-6">
                      <button
                        onClick={() => toggleComplete(assignment._id)}
                        className={`p-2 rounded-lg transition-colors duration-200 ${
                          assignment.completed
                            ? 'bg-green-100 text-green-600 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        title={assignment.completed ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>

                      {/* File Upload Button */}
                      <label className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors duration-200 cursor-pointer" title={`Upload submission (up to ${MAX_UPLOAD_MB} MB)`}>
                        <Upload className="w-5 h-5" />
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleFileUpload(assignment._id, e)}
                        />
                      </label>

                      {/* Download Submission (only if uploaded) */}
                      {assignment.submissionOriginalName && (
                        <button
                          onClick={() => handleFileDownload(assignment._id, assignment.submissionOriginalName || 'submission')}
                          className="p-2 rounded-lg bg-purple-100 text-purple-600 hover:bg-purple-200 transition-colors duration-200"
                          title={`Download ${assignment.submissionOriginalName}`}
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(assignment)}
                        className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors duration-200"
                        title="Delete assignment"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredAssignments.length === 0 && (
            <div className="text-center py-16 animate-fade-in-up">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No assignments found</h3>
              <p className="text-gray-600 mb-6">Try adjusting your search or filters.</p>
              <button
                onClick={() => {
                  setSearch('');
                  setStatusFilter('All Status');
                  setSubjectFilter('All Subjects');
                  setDueFilter('Due Date');
                }}
                className="btn-primary"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Quick Actions */}
          <div className="stat-grid md:grid-cols-3 animate-fade-in-up">
            <div
              className="card p-5 sm:p-6 text-center hover-lift cursor-pointer"
              onClick={() => setShowAddPopup(true)}
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Assignment</h3>
              <p className="text-gray-600">Create a new assignment</p>
            </div>
            
            <div className="card p-5 sm:p-6 text-center hover-lift cursor-pointer" onClick={() => setStatusFilter('Pending')}>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">To Do</h3>
              <p className="text-gray-600">Show pending assignments</p>
            </div>
            
            <div
              className="card p-5 sm:p-6 text-center hover-lift cursor-pointer"
              onClick={() => setDueFilter('Due Soon')}
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Due Soon</h3>
              <p className="text-gray-600">View upcoming deadlines</p>
            </div>
          </div>
        </main>
      </div>

      {/* Add Assignment Popup */}
      {showAddPopup && (
        <div className="modal-overlay">
          <div className="modal-panel">
            <button
              onClick={() => setShowAddPopup(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
             aria-label="Close">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Add Assignment</h2>
            <form onSubmit={handleAddAssignment} className="space-y-4">
              <input
                type="text"
                placeholder="Assignment Name"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="input-field"
                required
              />
              <input
                type="text"
                placeholder="Chapters to Study / Description"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="input-field"
                required
              />
              <input
                type="text"
                placeholder="Subject"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="input-field"
                required
              />
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="input-field"
                required
              />
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as Assignment['priority'])}
                aria-label="Priority"
                className="input-field"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
              <button type="submit" className="btn-primary w-full">Submit</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client'

import Sidebar from '../components/Sidebar'
import { Calendar, Clock, MapPin, User, BookOpen, Trash2, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { getSchedule, createScheduleItem, deleteScheduleItem, errorMessage, ScheduleItem } from '@/lib/api'
import { formatClock, parseClassTime } from '@/lib/classTime'
import { useUser } from '../components/UserProvider'
import { useAppData } from '../components/AppDataProvider'

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function ClassSchedulePage() {
  const router = useRouter();
  const { avatarSrc } = useUser()
  const { refreshStats } = useAppData()

  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [newClass, setNewClass] = useState({
    subject: '',
    start: '',
    end: '',
    room: '',
    professor: '',
    day: 'Monday',
  });

  const fetchSchedule = async () => {
    try {
      const data = await getSchedule();
      setScheduleItems(data);
    } catch (err) {
      setError(errorMessage(err, 'Failed to load schedule items'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const handleAddClass = () => {
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setFormError('');
    setNewClass({
      subject: '',
      start: '',
      end: '',
      room: '',
      professor: '',
      day: 'Monday',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newClass.end <= newClass.start) {
      setFormError('The class must end after it starts');
      return;
    }

    const colors = [
      'bg-blue-200 border-blue-500',
      'bg-green-200 border-green-500',
      'bg-purple-200 border-purple-500',
      'bg-orange-200 border-orange-500',
      'bg-red-200 border-red-500',
      'bg-yellow-200 border-yellow-500',
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    try {
      const created = await createScheduleItem({
        subject: newClass.subject,
        time: `${formatClock(newClass.start)} - ${formatClock(newClass.end)}`,
        room: newClass.room,
        professor: newClass.professor,
        day: newClass.day,
        color: randomColor,
      });

      setScheduleItems([...scheduleItems, created]);
      handleClosePopup();
      refreshStats();
    } catch (err) {
      setFormError(errorMessage(err, 'Failed to add class'));
    }
  };

  const handleDelete = async (item: ScheduleItem) => {
    if (!window.confirm(`Delete ${item.subject} on ${item.day}?`)) return;
    try {
      await deleteScheduleItem(item._id);
      setScheduleItems(prev => prev.filter(s => s._id !== item._id));
      refreshStats();
    } catch (err) {
      setError(errorMessage(err, 'Failed to delete class'));
    }
  };

  const startHour = (item: ScheduleItem) => {
    const parsed = parseClassTime(item.time)
    return parsed ? Math.floor(parsed.start / 60) : null
  }

  // Weekend columns appear only when there are weekend classes.
  const days = WEEK_DAYS.filter(
    (day, index) => index < 5 || scheduleItems.some(item => item.day === day)
  )

  // 8 AM to 5 PM, stretched to fit any earlier or later class. `null` is the row
  // for classes whose time could not be read.
  const hours = scheduleItems.map(startHour)
  const knownHours = hours.filter(hour => hour !== null)
  const firstHour = Math.min(8, ...knownHours)
  const lastHour = Math.max(17, ...knownHours)
  const rows: (number | null)[] = Array.from({ length: lastHour - firstHour + 1 }, (_, i) => firstHour + i)
  if (hours.includes(null)) rows.push(null)

  const byStartTime = (a: ScheduleItem, b: ScheduleItem) =>
    (parseClassTime(a.time)?.start ?? Infinity) - (parseClassTime(b.time)?.start ?? Infinity)

  const getTodayName = () => {
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return daysOfWeek[new Date().getDay()];
  };

  const todayName = getTodayName();
  const todayClasses = scheduleItems.filter(s => s.day === todayName).sort(byStartTime);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="page-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="animate-fade-in-up">
                <h1 className="page-title">Class Schedule</h1>
                <p className="page-subtitle mt-1">View your weekly class schedule and manage your time.</p>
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

          {/* Schedule Grid */}
          {isLoading ? (
            <div className="card p-5 sm:p-8 text-center text-gray-600">Loading schedule...</div>
          ) : (
            <div className="card p-5 sm:p-8 animate-fade-in-up">
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left p-4 font-semibold text-gray-900">Time</th>
                      {days.map((day) => (
                        <th key={day} className="text-center p-4 font-semibold text-gray-900">
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((hour) => (
                      <tr key={hour ?? 'other'} className="border-t border-gray-200">
                        <td className="p-4 text-sm font-medium text-gray-600 whitespace-nowrap">
                          {hour === null ? 'Other' : formatClock(`${hour}:00`)}
                        </td>
                        {days.map((day) => {
                          const classes = scheduleItems
                            .filter(item => item.day === day && startHour(item) === hour)
                            .sort(byStartTime)
                          return (
                            <td key={day} className="p-2 space-y-2 align-top">
                              {classes.map((classInfo) => (
                                <div key={classInfo._id} className={`p-3 rounded-lg border-2 ${classInfo.color}`}>
                                  <div className="flex items-start justify-between gap-2">
                                    <h3 className="font-semibold text-gray-900 text-sm mb-1 break-words">
                                      {classInfo.subject}
                                    </h3>
                                    <button
                                      onClick={() => handleDelete(classInfo)}
                                      className="flex-shrink-0 text-gray-600 hover:text-red-600"
                                      title={`Delete ${classInfo.subject}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                  <div className="space-y-1 text-xs text-gray-700">
                                    <div className="flex items-center gap-1">
                                      <Clock className="w-3 h-3 flex-shrink-0" />
                                      <span>{classInfo.time}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 flex-shrink-0" />
                                      <span>Room {classInfo.room}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <User className="w-3 h-3 flex-shrink-0" />
                                      <span>{classInfo.professor}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              {classes.length === 0 && (
                                <div className="p-3 text-gray-400 text-center">
                                  <span className="text-xs">Free</span>
                                </div>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* A seven-column table does not fit a phone, so list the days instead */}
              <div className="space-y-6 md:hidden">
                {days.map((day) => {
                  const classes = scheduleItems.filter(item => item.day === day).sort(byStartTime)
                  return (
                    <section key={day}>
                      <h2 className="mb-2 font-semibold text-gray-900">
                        {day}
                        {day === todayName && <span className="ml-2 text-sm text-blue-600">Today</span>}
                      </h2>
                      {classes.length === 0 && <p className="text-sm text-gray-500">No classes</p>}
                      <div className="space-y-2">
                        {classes.map((classInfo) => (
                          <div key={classInfo._id} className={`flex items-start justify-between gap-3 p-3 rounded-lg border-2 ${classInfo.color}`}>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-gray-900 break-words">{classInfo.subject}</h3>
                              <p className="text-sm text-gray-700">{classInfo.time}</p>
                              <p className="text-sm text-gray-700">Room {classInfo.room} · {classInfo.professor}</p>
                            </div>
                            <button
                              onClick={() => handleDelete(classInfo)}
                              className="flex-shrink-0 text-gray-600 hover:text-red-600"
                              title={`Delete ${classInfo.subject}`}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
                  )
                })}
              </div>
            </div>
          )}

          {/* Today's Classes */}
          {!isLoading && (
            <div className="card hidden md:block p-5 sm:p-8 animate-slide-in-left">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-600" />
                Today&#39;s Classes
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {todayClasses.map((classInfo, index) => (
                  <div
                    key={classInfo._id}
                    className={`p-6 rounded-xl border-2 ${classInfo.color} hover-lift`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{classInfo.subject}</h3>
                      <BookOpen className="w-6 h-6 text-gray-600" />
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-gray-700">
                        <Clock className="w-4 h-4" />
                        <span className="font-medium">{classInfo.time} ({classInfo.day})</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700">
                        <MapPin className="w-4 h-4" />
                        <span className="font-medium">Room {classInfo.room}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700">
                        <User className="w-4 h-4" />
                        <span className="font-medium">{classInfo.professor}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {todayClasses.length === 0 && (
                  <div className="col-span-full text-center py-6 text-gray-500">
                    No classes scheduled for today.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="stat-grid md:grid-cols-3 animate-fade-in-up">
            <div
              onClick={handleAddClass}
              className="card p-5 sm:p-6 text-center hover-lift cursor-pointer"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Class</h3>
              <p className="text-gray-600">Schedule a new class</p>
            </div>
            
            <div
              className="card p-5 sm:p-6 text-center hover-lift cursor-pointer"
              onClick={() => { router.push('/resources'); }}
            >
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Class Materials</h3>
              <p className="text-gray-600">Access your class materials</p>
            </div>

            <div
              className="card p-5 sm:p-6 text-center hover-lift cursor-pointer"
              onClick={() => { router.push('/dashboard'); }}
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Dashboard</h3>
              <p className="text-gray-600">Go to dashboard overview</p>
            </div>
          </div>
        </main>
      </div>

      {/* Add Class Popup */}
      {showPopup && (
        <div className="modal-overlay">
          <div className="modal-panel">
            <button
              onClick={handleClosePopup}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
             aria-label="Close">
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Class</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && <p className="text-sm text-red-600">{formError}</p>}
              <input
                type="text"
                placeholder="Subject Name"
                value={newClass.subject}
                onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
                className="w-full border rounded-lg p-3 text-black placeholder-gray-400 input-field"
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <label className="text-sm text-gray-700">
                  Starts
                  <input
                    type="time"
                    value={newClass.start}
                    onChange={(e) => setNewClass({ ...newClass, start: e.target.value })}
                    className="w-full border rounded-lg p-3 text-black input-field"
                    required
                  />
                </label>
                <label className="text-sm text-gray-700">
                  Ends
                  <input
                    type="time"
                    value={newClass.end}
                    onChange={(e) => setNewClass({ ...newClass, end: e.target.value })}
                    className="w-full border rounded-lg p-3 text-black input-field"
                    required
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Room"
                value={newClass.room}
                onChange={(e) => setNewClass({ ...newClass, room: e.target.value })}
                className="w-full border rounded-lg p-3 text-black placeholder-gray-400 input-field"
                required
              />
              <input
                type="text"
                placeholder="Teacher Name"
                value={newClass.professor}
                onChange={(e) => setNewClass({ ...newClass, professor: e.target.value })}
                className="w-full border rounded-lg p-3 text-black placeholder-gray-400 input-field"
                required
              />
              <select
                value={newClass.day}
                onChange={(e) => setNewClass({ ...newClass, day: e.target.value })}
                className="w-full border rounded-lg p-3 text-black placeholder-gray-400 bg-white input-field"
                required
              >
                {WEEK_DAYS.map(day => <option key={day}>{day}</option>)}
              </select>
              <button
                type="submit"
                className="w-full btn-primary text-sm"
              >
                Submit
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

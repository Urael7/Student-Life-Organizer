"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Sidebar from '../components/Sidebar';
import { User, Mail, Phone, BookOpen, Award, Calendar, CheckCircle, ClipboardList, Clock, Edit3, Save, X, Camera, GraduationCap } from 'lucide-react';
import { errorMessage, getCurrentUser, getSchedule, updateProfile } from '@/lib/api';
import { useUser } from '../components/UserProvider';
import { useAppData } from '../components/AppDataProvider';
import axios from 'axios';

interface Course {
  name: string;
  professor: string;
}

interface Profile {
  name: string;
  major: string;
  year: string;
  studentId: string;
  email: string;
  phone: string;
  bio: string;
}

const emptyProfile: Profile = {
  name: '',
  major: '',
  year: '',
  studentId: '',
  email: '',
  phone: '',
  bio: '',
};

const ProfilePage: React.FC = () => {
  const router = useRouter();
  const { avatarSrc, setUser, handleAvatarUpload } = useUser();
  const { stats } = useAppData();
  const [courses, setCourses] = useState<Course[]>([]);
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(profile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const [user, schedule] = await Promise.all([getCurrentUser(), getSchedule()]);
        setCourses(
          [...new Map(schedule.map((item) => [item.subject, item.professor]))]
            .map(([name, professor]) => ({ name, professor }))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        const loadedProfile: Profile = {
          name: user.name,
          major: user.major,
          year: user.year,
          studentId: user.studentId,
          email: user.email,
          phone: user.phone,
          bio: user.bio,
        };
        setProfile(loadedProfile);
        setEditedProfile(loadedProfile);
      } catch (requestError) {
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          router.push('/login');
          return;
        }
        setError('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError('');

    try {
      const updatedUser = await updateProfile({
        name: editedProfile.name,
        email: editedProfile.email,
        phone: editedProfile.phone,
        bio: editedProfile.bio,
        major: editedProfile.major,
        year: editedProfile.year,
      });

      const savedProfile: Profile = {
        name: updatedUser.name,
        major: updatedUser.major,
        year: updatedUser.year,
        studentId: updatedUser.studentId,
        email: updatedUser.email,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
      };

      setProfile(savedProfile);
      setEditedProfile(savedProfile);
      setUser(updatedUser);
      setIsEditing(false);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Failed to save profile'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditedProfile({ ...editedProfile, [name]: value });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="page-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="animate-fade-in-up">
                <h1 className="page-title">Profile</h1>
                <p className="page-subtitle mt-1">Manage your personal information and preferences.</p>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={isEditing ? handleSave : handleEdit}
                  disabled={isSaving}
                  className={`flex items-center gap-2 ${
                    isEditing ? 'btn-success' : 'btn-primary'
                  }`}
                >
                  {isEditing ? (
                    <>
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-4 h-4" />
                      Edit Profile
                    </>
                  )}
                </button>
                {isEditing && (
                  <button
                    onClick={handleCancel}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 sm:py-8 px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {isLoading ? (
            <div className="card p-5 sm:p-8 text-center text-gray-600">Loading profile...</div>
          ) : (
          <>
          {error && <div className="card p-4 text-sm text-red-600">{error}</div>}
          {/* Profile Header */}
          <div className="card p-5 sm:p-8 text-center animate-fade-in-up">
            <div className="relative inline-block mb-6">
              <img
                src={avatarSrc}
                alt="Profile"
                className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-white shadow-lg hover:scale-105 transition-transform duration-200 object-cover"
              />
              {isEditing && (
                <label className="absolute bottom-4 right-4 bg-blue-600 p-3 rounded-full cursor-pointer hover:bg-blue-700 transition-colors duration-200 shadow-lg">
                  <Camera className="w-5 h-5 text-white" />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          await handleAvatarUpload(file);
                        } catch (err) {
                          setError(errorMessage(err, 'Failed to upload profile picture'));
                        }
                      }
                    }}
                  />
                </label>
              )}
            </div>
            
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={editedProfile.name}
                onChange={handleChange}
                className="text-2xl font-bold mb-3 w-full text-center input-field max-w-xs mx-auto"
              />
            ) : (
              <h2 className="text-2xl font-bold text-gray-900 mb-3">{profile.name}</h2>
            )}
            
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="flex items-center gap-2 text-gray-600">
                <GraduationCap className="w-4 h-4" />
                <span>{profile.major || 'Not set'}</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{profile.year || 'Not set'}</span>
              </div>
            </div>
            
            <p className="text-gray-600">Student ID: {profile.studentId || 'Not set'}</p>
            <Link href="/profile/edit" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
              Edit student ID, address and date of birth
            </Link>
          </div>

          {/* Personal Information */}
          <div className="card p-5 sm:p-8 animate-slide-in-left">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-blue-600" />
              Personal Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {isEditing ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={editedProfile.email}
                        onChange={handleChange}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                      <input
                        type="tel"
                        name="phone"
                        value={editedProfile.phone}
                        onChange={handleChange}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Mail className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{profile.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Phone className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-900">{profile.phone || 'Not set'}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Academic Information */}
          <div className="card p-5 sm:p-8 animate-slide-in-left">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Award className="w-6 h-6 text-purple-600" />
              Academic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {isEditing ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Major</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-3 text-purple-600 w-5 h-5" />
                      <input
                        type="text"
                        name="major"
                        value={editedProfile.major}
                        onChange={handleChange}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 text-orange-600 w-5 h-5" />
                      <input
                        type="text"
                        name="year"
                        value={editedProfile.year}
                        onChange={handleChange}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <GraduationCap className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Major</p>
                      <p className="font-medium text-gray-900">{profile.major || 'Not set'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Calendar className="w-5 h-5 text-orange-600" />
                    <div>
                      <p className="text-sm text-gray-600">Year</p>
                      <p className="font-medium text-gray-900">{profile.year || 'Not set'}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              {isEditing ? (
                <textarea
                  name="bio"
                  value={editedProfile.bio}
                  onChange={handleChange}
                  className="input-field"
                  rows={3}
                />
              ) : (
                <p className="text-gray-700 p-4 bg-gray-50 rounded-lg">{profile.bio || 'Not set'}</p>
              )}
            </div>
          </div>

          {/* Enrolled Courses */}
          <div className="card p-5 sm:p-8 animate-fade-in-up">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-green-600" />
              Enrolled Courses
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.length === 0 && (
                <p className="col-span-full text-gray-500">
                  Courses appear here once you add classes to your{' '}
                  <Link href="/ClassSchedule" className="text-blue-600 hover:underline">schedule</Link>.
                </p>
              )}
              {courses.map((course) => (
                <div key={course.name} className="p-4 border border-gray-200 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-1">{course.name}</h4>
                  <p className="text-sm text-gray-600">{course.professor}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="stat-grid md:grid-cols-4 animate-fade-in-up">
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Courses</h3>
              <p className="text-3xl font-bold text-blue-600">{courses.length}</p>
            </div>
            
            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Completed Tasks</h3>
              <p className="text-3xl font-bold text-green-600">{stats?.counts.completedTasks ?? 0}</p>
            </div>

            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Pending Tasks</h3>
              <p className="text-3xl font-bold text-purple-600">{stats?.counts.pendingTasks ?? 0}</p>
            </div>

            <div className="card p-5 sm:p-6 text-center hover-lift">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Upcoming Exams</h3>
              <p className="text-3xl font-bold text-orange-600">{stats?.counts.upcomingExams ?? 0}</p>
            </div>
          </div>
          </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
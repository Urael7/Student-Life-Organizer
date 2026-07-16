"use client";

import Sidebar from '../../components/Sidebar'
import { useEffect, useState } from 'react'
import { User, Mail, Phone, MapPin, GraduationCap, Calendar, Save, X, Camera, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { getCurrentUser, updateProfile } from '@/lib/api'
import { useUser } from '../../components/UserProvider'
import axios from 'axios'

interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
  major: string
  year: string
  studentId: string
  bio: string
  address: string
  dateOfBirth: string
}

function splitName(fullName: string): Pick<ProfileData, 'firstName' | 'lastName'> {
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ');
  return { firstName, lastName };
}

const emptyProfileData: ProfileData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  major: '',
  year: '',
  studentId: '',
  bio: '',
  address: '',
  dateOfBirth: '',
}

export default function ProfileEditPage() {
  const router = useRouter();
  const { avatarSrc } = useUser();
  const [isEditing, setIsEditing] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [originalProfileData, setOriginalProfileData] = useState<ProfileData>(emptyProfileData)

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const [profileData, setProfileData] = useState<ProfileData>(emptyProfileData)

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = await getCurrentUser();
        const { firstName, lastName } = splitName(user.name);
        const loadedProfile: ProfileData = {
          firstName,
          lastName,
          email: user.email,
          phone: user.phone,
          major: user.major,
          year: user.year,
          studentId: user.studentId,
          bio: user.bio,
          address: user.address,
          dateOfBirth: user.dateOfBirth,
        };
        setProfileData(loadedProfile);
        setOriginalProfileData(loadedProfile);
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setProfileData(prev => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    setIsSaving(true)
    setError('')

    try {
      await updateProfile({
        name: `${profileData.firstName} ${profileData.lastName}`.trim(),
        email: profileData.email,
        phone: profileData.phone,
        major: profileData.major,
        year: profileData.year,
        studentId: profileData.studentId,
        bio: profileData.bio,
        address: profileData.address,
        dateOfBirth: profileData.dateOfBirth,
      })

      setOriginalProfileData(profileData)
      setIsSaving(false)
      setIsEditing(false)
      router.push('/profile')
    } catch (requestError) {
      const message = axios.isAxiosError(requestError)
        ? requestError.response?.data?.message || 'Failed to save profile'
        : 'Failed to save profile'
      setError(message)
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setProfileData(originalProfileData)
    setIsEditing(false)
  }

  const goBack = () => {
    router.push('/profile')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Header */}
        <header className="page-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="animate-fade-in-up">
                <div className="flex items-center gap-4">
                  <button
                    onClick={goBack}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <div>
                    <h1 className="page-title">Edit Profile</h1>
                    <p className="page-subtitle mt-1">Update your personal information and preferences.</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleProfileClick}
                  className="w-12 h-12 rounded-full overflow-hidden shadow-lg hover:scale-110 transition-transform duration-200 cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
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

        <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          {isLoading ? (
            <div className="card p-8 text-center text-gray-600">Loading profile...</div>
          ) : (
          <>
          {error && <div className="card p-4 text-sm text-red-600">{error}</div>}
          {/* Profile Picture Section */}
          <div className="card p-8 text-center animate-fade-in-up">
            <div className="relative inline-block mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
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
                    accept="image/*"
                    className="hidden"
                  />
                </label>
              )}
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              {profileData.firstName} {profileData.lastName}
            </h2>
            <p className="text-gray-600">{profileData.major} • {profileData.year}</p>
          </div>

          {/* Personal Information */}
          <div className="card p-8 animate-slide-in-left">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <User className="w-6 h-6 text-blue-600" />
              Personal Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={profileData.firstName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={profileData.lastName}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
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
                    value={profileData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={profileData.dateOfBirth}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="address"
                    value={profileData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div className="card p-8 animate-slide-in-left">
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-purple-600" />
              Academic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Major</label>
                <select
                  name="major"
                  value={profileData.major}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="input-field"
                >
                  <option>Computer Science</option>
                  <option>Mathematics</option>
                  <option>Physics</option>
                  <option>Chemistry</option>
                  <option>Biology</option>
                  <option>History</option>
                  <option>English Literature</option>
                  <option>Economics</option>
                  <option>Psychology</option>
                  <option>Engineering</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                <select
                  name="year"
                  value={profileData.year}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="input-field"
                >
                  <option>Freshman</option>
                  <option>Sophomore</option>
                  <option>Junior</option>
                  <option>Senior</option>
                  <option>Graduate</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Student ID</label>
                <input
                  type="text"
                  name="studentId"
                  value={profileData.studentId}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Bio Section */}
          <div className="card p-8 animate-fade-in-up">
            <h3 className="text-xl font-bold text-gray-900 mb-6">About Me</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              <textarea
                name="bio"
                value={profileData.bio}
                onChange={handleInputChange}
                disabled={!isEditing}
                rows={4}
                className="input-field"
                placeholder="Tell us about yourself..."
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 animate-fade-in-up">
            {isEditing ? (
              <>
                <button
                  onClick={handleCancel}
                  className="btn-secondary flex items-center gap-2"
                  disabled={isSaving}
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="btn-success flex items-center gap-2"
                  disabled={isSaving}
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="btn-primary flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Edit Profile
              </button>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
            <div className="card p-6 text-center hover-lift cursor-pointer">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">View Profile</h3>
              <p className="text-gray-600">See your current profile</p>
            </div>
            
            <div className="card p-6 text-center hover-lift cursor-pointer">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Change Photo</h3>
              <p className="text-gray-600">Update profile picture</p>
            </div>
            
            <div className="card p-6 text-center hover-lift cursor-pointer">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Academic Info</h3>
              <p className="text-gray-600">Update course details</p>
            </div>
          </div>
          </>
          )}
        </main>
      </div>
    </div>
  );
}

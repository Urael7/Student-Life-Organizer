"use client";
import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Search, Upload, FileText, FileImage, FileVideo, Download, Trash2, FolderOpen, Calendar, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getResources, deleteResource, downloadResourceFile, errorMessage, Resource } from '@/lib/api';
import { useUser } from '../components/UserProvider';
import { useAppData } from '../components/AppDataProvider';

const ResourcesPage: React.FC = () => {
  const router = useRouter();
  const { user, avatarSrc } = useUser();
  const { refreshStats } = useAppData();

  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');
  const [sortBy, setSortBy] = useState('Upload Date');

  const fetchResources = async () => {
    try {
      const data = await getResources();
      setResources(data);
    } catch (err) {
      setError(errorMessage(err, 'Failed to fetch resources'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleProfileClick = () => {
    router.push('/profile');
  };

  const handleDownload = async (id: string, filename: string) => {
    try {
      await downloadResourceFile(id, filename);
      // Increment download count locally for instant UI update
      setResources(prev => prev.map(r => r._id === id ? { ...r, downloads: r.downloads + 1 } : r));
      refreshStats();
    } catch (err) {
      setError(errorMessage(err, 'Failed to download resource'));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;
    try {
      await deleteResource(id);
      setResources(prev => prev.filter(r => r._id !== id));
      refreshStats();
    } catch (err) {
      setError(errorMessage(err, 'Failed to delete resource'));
    }
  };

  const getFileExtension = (name: string) => {
    return name.split('.').pop() || 'file';
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (resource.originalName && resource.originalName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesSubject = selectedSubject === 'All Subjects' || 
                           resource.courseCode === selectedSubject || 
                           resource.category === selectedSubject;
    return matchesSearch && matchesSubject;
  }).sort((a, b) => {
    if (sortBy === 'Upload Date') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortBy === 'Downloads') {
      return b.downloads - a.downloads;
    } else if (sortBy === 'Name') {
      return a.title.localeCompare(b.title);
    }
    return 0;
  });

  const getFileIcon = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'pdf': return <FileText className="w-6 h-6 text-red-500" />;
      case 'docx':
      case 'doc': return <FileText className="w-6 h-6 text-blue-500" />;
      case 'pptx':
      case 'ppt': return <FileText className="w-6 h-6 text-orange-500" />;
      case 'jpg':
      case 'png':
      case 'gif': return <FileImage className="w-6 h-6 text-green-500" />;
      case 'mp4':
      case 'avi':
      case 'mov': return <FileVideo className="w-6 h-6 text-purple-500" />;
      default: return <FileText className="w-6 h-6 text-gray-500" />;
    }
  };

  const getFileTypeColor = (fileType: string) => {
    switch (fileType.toLowerCase()) {
      case 'pdf': return 'bg-red-100 text-red-700 border-red-200';
      case 'docx':
      case 'doc': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'pptx':
      case 'ppt': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'jpg':
      case 'png':
      case 'gif': return 'bg-green-100 text-green-700 border-green-200';
      case 'mp4':
      case 'avi':
      case 'mov': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const totalResources = resources.length;
  const totalDownloads = resources.reduce((sum, r) => sum + r.downloads, 0);
  const contributorCount = new Set(
    resources.map((r) => {
      if (typeof r.user === 'object' && r.user) {
        return r.user._id;
      }
      return r.user || 'default';
    })
  ).size;
  const fileTypeCount = new Set(resources.map(r => getFileExtension(r.originalName))).size;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="page-header">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="animate-fade-in-up">
                <h1 className="page-title">Resources</h1>
                <p className="page-subtitle mt-1">Access and share study materials and resources.</p>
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
                <button
                  className="btn-primary flex items-center gap-2"
                  onClick={() => router.push('/resources/upload')}
                  aria-label="Upload resource"
                >
                  <Upload className="w-4 h-4" />
                  <span className="hidden text-inherit min-[360px]:inline">Upload</span>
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
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 lg:flex [&>:last-child:nth-child(odd)]:col-span-2">
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="input-field lg:w-auto"
                >
                  <option>All Subjects</option>
                  <option>Physics</option>
                  <option>Chemistry</option>
                  <option>Computer Science</option>
                  <option>Biology</option>
                  <option>Mathematics</option>
                  <option>History</option>
                  <option>Lecture Notes</option>
                  <option>Assignments</option>
                  <option>Study Guides</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field lg:w-auto"
                >
                  <option>Upload Date</option>
                  <option>Downloads</option>
                  <option>Name</option>
                </select>
              </div>
            </div>
          </div>

          {/* Resources List */}
          {isLoading ? (
            <div className="card p-5 sm:p-8 text-center text-gray-600">Loading resources...</div>
          ) : (
            <div className="space-y-4 animate-fade-in-up">
              {filteredResources.map((resource, index) => {
                const ext = getFileExtension(resource.originalName);
                return (
                  <div
                    key={resource._id}
                    className="card p-5 sm:p-6 hover-lift"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="p-3 bg-gray-50 rounded-lg">
                          {getFileIcon(ext)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                            <h3 className="min-w-0 break-words text-lg font-semibold text-gray-900">{resource.title}</h3>
                            <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getFileTypeColor(ext)}`}>
                              {ext.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              <span>
                                by{' '}
                                {typeof resource.user === 'object' && resource.user
                                  ? resource.user.name
                                  : (user?.name || 'Student')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <FolderOpen className="w-4 h-4" />
                              <span>{resource.courseCode || resource.category}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(resource.createdAt).toLocaleDateString()}</span>
                            </div>
                            <span>{formatFileSize(resource.fileSize)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 md:block md:text-center">
                          <p className="text-sm text-gray-600">Downloads</p>
                          <p className="font-semibold text-gray-900">{resource.downloads}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDownload(resource._id, resource.originalName)}
                            className="p-2 rounded-lg hover:bg-green-100 text-green-600 transition-colors duration-200"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          {user &&
                            (typeof resource.user === 'object' && resource.user
                              ? resource.user._id === user.id
                              : resource.user === user.id) && (
                            <button
                              onClick={() => handleDelete(resource._id)}
                              className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition-colors duration-200"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty State */}
          {!isLoading && filteredResources.length === 0 && (
            <div className="text-center py-16 animate-fade-in-up">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FolderOpen className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No resources found</h3>
              <p className="text-gray-600 mb-6">Try adjusting your search or filters.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedSubject('All Subjects');
                }}
                className="btn-primary"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Quick Stats */}
          {!isLoading && (
            <div className="stat-grid md:grid-cols-4 animate-fade-in-up">
              <div className="card p-5 sm:p-6 text-center hover-lift">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderOpen className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Resources</h3>
                <p className="text-3xl font-bold text-blue-600">{totalResources}</p>
              </div>
              
              <div className="card p-5 sm:p-6 text-center hover-lift">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Download className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Downloads</h3>
                <p className="text-3xl font-bold text-green-600">{totalDownloads}</p>
              </div>
              
              <div className="card p-5 sm:p-6 text-center hover-lift">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Contributors</h3>
                <p className="text-3xl font-bold text-purple-600">{contributorCount}</p>
              </div>
              
              <div className="card p-5 sm:p-6 text-center hover-lift">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">File Types</h3>
                <p className="text-3xl font-bold text-orange-600">{fileTypeCount}</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ResourcesPage;
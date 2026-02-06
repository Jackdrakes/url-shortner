'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await authApi.getProfile();
        
        if (response.success && response.data) {
          setUser(response.data.user);
        } else {
          // If profile fetch fails, redirect to login
          router.push('/login');
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    // Check if user is logged in by trying to fetch profile
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    } else {
      fetchUserProfile();
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700 dark:text-gray-300">Welcome, {user?.email}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Your Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <p className="mt-1 text-gray-900 dark:text-white">{user?.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">User ID</label>
              <p className="mt-1 text-gray-900 dark:text-white">{user?.id}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Quick Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50/80 dark:bg-blue-900/30 p-6 rounded-lg">
              <h3 className="text-lg font-medium text-blue-800 dark:text-blue-200">Active Links</h3>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">0</p>
            </div>
            <div className="bg-green-50/80 dark:bg-green-900/30 p-6 rounded-lg">
              <h3 className="text-lg font-medium text-green-800 dark:text-green-200">Total Clicks</h3>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">0</p>
            </div>
            <div className="bg-purple-50/80 dark:bg-purple-900/30 p-6 rounded-lg">
              <h3 className="text-lg font-medium text-purple-800 dark:text-purple-200">Conversion Rate</h3>
              <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-2">0%</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
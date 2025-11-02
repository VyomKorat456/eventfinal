import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import ManageUsers from './ManageUsers'
import ManageEvents from './ManageEvents'
import ManagePayments from './ManagePayments'
import ManageTickits from './ManageTickits'

const Dashboard = () => {
  const navigate = useNavigate()
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('overview')
  const [showUserMenu, setShowUserMenu] = useState(false)

  const [overview, setOverview] = useState({ totalEvents: 0, totalUsers: 0, activeEvents: 0, recentEvents: [], recentUsers: [] })

  const handleLogout = () => {
    // Remove the admin token
    localStorage.removeItem('adminToken')
    // Redirect to login page
    navigate('/')
  }
  const [loadingOverview, setLoadingOverview] = useState(false)
  const [overviewError, setOverviewError] = useState('')
  const [totalRevenue, setTotalRevenue] = useState(0)

  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080'
  const resolveImage = (src) => {
    if (!src) return src
    // If image is stored under /uploads on the backend, prefix backend host
    if (src.startsWith('/uploads/')) return `${API_BASE}${src}`
    return src
  }

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    setLoadingOverview(true)

    // Fetch dashboard overview
    const dashboardPromise = axios.get('http://localhost:8080/api/dashboard', { 
      headers: { Authorization: `Bearer ${token}` } 
    });

    // Fetch total revenue
    const revenuePromise = axios.get('http://localhost:8080/api/payments/total-revenue', {
      headers: { Authorization: `Bearer ${token}` }
    });

    // Use Promise.all to fetch both in parallel
    Promise.all([dashboardPromise, revenuePromise])
      .then(([dashboardRes, revenueRes]) => {
        setOverview(dashboardRes.data)
        setTotalRevenue(revenueRes.data)
        setLoadingOverview(false)
      })
      .catch(err => {
        console.error('Failed to load dashboard', err)
        setOverviewError(err.response?.data?.message || err.message || 'Failed to load dashboard')
        setLoadingOverview(false)
      })
  }, [])

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800'
      case 'Completed':
        return 'bg-gray-100 text-gray-800'
      case 'Upcoming':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getEventImage = (name) => {
    const n = name.toLowerCase()
    if (n.includes('tech')) return '/tech.jpg'
    if (n.includes('music')) return '/music.jpg'
    if (n.includes('art')) return '/art.jpg'
    if (n.includes('sport') || n.includes('cricket')) return '/sport.jpg'
    return '/tech.jpg'
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white text-gray-900 border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            {/* Left: Hamburger */}
            <button
              aria-label="Open menu"
              onClick={() => setIsSidebarOpen(true)}
              className="group p-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white"
            >
              <div className="space-y-1.5">
                <span className="block w-6 h-0.5 bg-current"></span>
                <span className="block w-6 h-0.5 bg-current"></span>
                <span className="block w-6 h-0.5 bg-current"></span>
              </div>
            </button>

            {/* Right: Admin profile (no hover color change, click to open menu) */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                aria-haspopup="menu"
                aria-expanded={showUserMenu}
              >
                <div className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center shadow">A</div>
                <div className="leading-tight text-right">
                  <div className="text-sm font-semibold">Admin</div>
                  <div className="text-xs text-gray-500">Administrator</div>
                </div>
                <svg className="w-4 h-4 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50">
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">
                    change profile
                  </button>
                  <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" role="menuitem">
                    Show Profile
                  </button>
                  <div className="h-px bg-gray-200 my-1" />
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50" 
                    role="menuitem"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <button
          aria-label="Close menu overlay"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-40"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-white text-gray-900 border-r border-gray-200 z-50 transform transition-transform duration-200 ease-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <span className="text-sm font-semibold tracking-wide text-gray-700">Menu</span>
          <button
            aria-label="Close menu"
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Sidebar profile (very first) */}
        <div className="px-4 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shadow">A</div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-gray-900">Admin</div>
              <div className="text-xs text-gray-500">Administrator</div>
            </div>
          </div>
        </div>

        <nav className="p-3">
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => {
                  setActiveSection('users')
                  setIsSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-3 text-left px-3 py-3 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white ${
                  activeSection === 'users' ? 'bg-black text-white' : ''
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="3" strokeWidth="2" />
                </svg>
                <span className="font-medium">Manage User</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setActiveSection('events')
                  setIsSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-3 text-left px-3 py-3 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white ${
                  activeSection === 'events' ? 'bg-black text-white' : ''
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-medium">Manage Event</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setActiveSection('payments')
                  setIsSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-3 text-left px-3 py-3 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white ${
                  activeSection === 'payments' ? 'bg-black text-white' : ''
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 10v1" />
                </svg>
                <span className="font-medium">Manage Payment</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setActiveSection('tickits')
                  setIsSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-3 text-left px-3 py-3 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white ${
                  activeSection === 'tickits' ? 'bg-black text-white' : ''
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5h14a2 2 0 012 2v3a2 2 0 110 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 110-4V7a2 2 0 012-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7v2m0 4v2m0 4v2" />
                </svg>
                <span className="font-medium">Tickit Release</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setIsSidebarOpen(false)
                  navigate('/reports')
                }}
                className={`w-full flex items-center gap-3 text-left px-3 py-3 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 hover:bg-black hover:text-white`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="font-medium">Reports</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <main className="px-4 sm:px-6 py-8">
        {/* Section header with Overview button */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            {activeSection === 'overview' && 'Dashboard Overview'}
            {activeSection === 'users' && 'Manage Users'}
            {activeSection === 'events' && 'Manage Events'}
            {activeSection === 'payments' && 'Manage Payments'}
            {activeSection === 'tickits' && 'Tickit Release'}
          </h1>
          <button
            onClick={() => setActiveSection('overview')}
            className={`px-4 py-2 rounded-md border transition-colors hover:bg-black hover:text-white ${
              activeSection === 'overview' ? 'bg-black text-white border-black' : 'border-gray-300'
            }`}
          >
            Overview
          </button>
        </div>

        {/* Overview with fake data */}
        {activeSection === 'overview' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer">
                <div className="text-sm text-gray-600">Total Events</div>
                <div className="mt-2 text-3xl font-bold">{loadingOverview ? '—' : overview.totalEvents}</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer">
                <div className="text-sm text-gray-600">Total Users</div>
                <div className="mt-2 text-3xl font-bold">{loadingOverview ? '—' : overview.totalUsers}</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer">
                <div className="text-sm text-gray-600">Total Revenue</div>
                <div className="mt-2 text-3xl font-bold">₹{loadingOverview ? '—' : totalRevenue.toLocaleString('en-IN')}</div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer">
                <div className="text-sm text-gray-600">Active Events</div>
                <div className="mt-2 text-3xl font-bold">{loadingOverview ? '—' : overview.activeEvents}</div>
              </div>
            </div>

            {/* Recent events and users */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Recent Events</h2>
                </div>
                <div className="space-y-3">
                  {loadingOverview ? (
                    <div className="text-gray-500">Loading...</div>
                  ) : (
                    overview.recentEvents.map((e) => (
                      <div key={e.id} className="flex items-center justify-between p-3 rounded-md bg-gray-50 transition-all hover:bg-gray-100 hover:-translate-y-0.5 hover:shadow cursor-pointer">
                      <div className="flex items-center gap-3">
                        <img src={resolveImage(e.imageUrl || getEventImage(e.name))} alt={e.name} className="w-12 h-12 rounded-md object-cover border border-gray-200" />
                        <div>
                          <div className="font-medium">{e.name}</div>
                          <div className="text-sm text-gray-600">{e.date} • {e.currentAttendees || 0} attendees</div>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(e.status)}`}>{e.status}</span>
                    </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold">Recent Users</h2>
                </div>
                <div className="space-y-3">
                  {loadingOverview ? (
                    <div className="text-gray-500">Loading...</div>
                  ) : (
                    overview.recentUsers.map((u) => (
                      <div key={u.id} className="flex items-center justify-between p-3 rounded-md bg-gray-50 transition-all hover:bg-gray-100 hover:-translate-y-0.5 hover:shadow cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center">{u.fullName ? u.fullName[0] : '?'}</div>
                        <div>
                          <div className="font-medium">{u.fullName}</div>
                          <div className="text-sm text-gray-600">{u.emailAddress}</div>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">{u.joinedAt || ''}</div>
                    </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty placeholders for menu sections (no fake data) */}
        {activeSection === 'users' && (
          <ManageUsers />
        )}
        {activeSection === 'events' && (
          <ManageEvents />
        )}
        {activeSection === 'payments' && (
          <ManagePayments />
        )}
        {activeSection === 'tickits' && (
          <ManageTickits />
        )}
      </main>
    </div>
  )
}

export default Dashboard

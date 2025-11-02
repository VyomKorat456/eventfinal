import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

 const initialPayments = []

 const ManagePayments = () => {
  const [payments, setPayments] = useState(initialPayments)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080'
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 5
  const filtered = useMemo(() => {
    if (!query.trim()) return payments
    const q = query.toLowerCase()
    return payments.filter(p =>
      p.user.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.event.toLowerCase().includes(q) ||
      p.method.toLowerCase().includes(q) ||
      String(p.amount).includes(q)
    )
  }, [payments, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  const setStatus = async (id, status) => {
    const token = localStorage.getItem('userToken') || localStorage.getItem('adminToken')
    try {
      const { data } = await axios.put(`${API_BASE}/api/payments/${id}/status`, null, {
        params: { status },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      setPayments(prev => {
        const next = prev.map(p => p.id === id ? { ...p, status: data.status } : p)
        const confirmed = next.filter(p => p.status === 'Confirmed')
        try { localStorage.setItem('admin_confirmed_payments', JSON.stringify(confirmed)) } catch {}
        return next
      })
    } catch (e) {
      console.error('Failed to update payment status', e)
      alert('Failed to update payment status. Please try again.')
    }
  }

  // Fetch payments on mount
  useEffect(() => {
    const fetchPayments = async () => {
      setLoading(true)
      setError('')
      const token = localStorage.getItem('userToken') || localStorage.getItem('adminToken')
      try {
        const { data } = await axios.get(`${API_BASE}/api/payments`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        setPayments(Array.isArray(data) ? data : [])
        const confirmed = (Array.isArray(data) ? data : []).filter(p => p.status === 'Confirmed')
        try { localStorage.setItem('admin_confirmed_payments', JSON.stringify(confirmed)) } catch {}
      } catch (e) {
        console.error('Failed to fetch payments', e)
        setError('Failed to fetch payments')
      } finally {
        setLoading(false)
      }
    }
    fetchPayments()
  }, [])

  const badge = (status) => status === 'Confirmed'
    ? 'bg-green-100 text-green-800'
    : 'bg-yellow-100 text-yellow-800'

  const getEventImage = (name) => {
    const n = String(name || '').toLowerCase()
    if (n.includes('tech')) return '/tech.jpg'
    if (n.includes('music')) return '/music.jpg'
    if (n.includes('art')) return '/art.jpg'
    if (n.includes('sport') || n.includes('cricket')) return '/sport.jpg'
    if (n.includes('food')) return '/food.jpg'
    if (n.includes('marriage') || n.includes('wedding') || n.includes('expo')) return '/marriage.jpg'
    return '/tech.jpg'
  }

  return (
    <div className="space-y-6">
      {error && (<div className="px-4 py-2 rounded-md bg-red-50 text-red-700 border border-red-200">{error}</div>)}
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1) }}
          placeholder="Search payments..."
          className="w-64 max-w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-300"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">User</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Event</th>
                 <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Tickit Category</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Method</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Date</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Status</th>
                <th className="px-5 py-3 text-right text-xs font-semibold tracking-wider text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
             <tbody className="divide-y divide-gray-200">
               {pageItems.map((p) => (
                <tr key={p.id} className="transition-all hover:bg-gray-50 cursor-pointer">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center shadow">{p.user[0]}</div>
                      <div>
                        <div className="font-medium text-gray-900">{p.user}</div>
                        <div className="text-xs text-gray-500">{p.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">
                    <div className="flex items-center gap-3">
                      <img src={getEventImage(p.event)} alt={p.event} className="w-10 h-10 rounded-md object-cover border border-gray-200" />
                      <div className="font-medium text-gray-900">{p.event}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{p.ticketCategory}</td>
                  <td className="px-5 py-3 text-gray-900">{p.method}</td>
                  <td className="px-5 py-3 text-gray-900">₹{p.amount}</td>
                  <td className="px-5 py-3 text-gray-900">{p.date}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge(p.status)}`}>{p.status}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setStatus(p.id, 'Pending')}
                        className={`px-3 py-1.5 rounded-md border text-sm transition-all ${p.status === 'Pending' ? 'border-yellow-600 text-yellow-700 bg-yellow-50' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-100'}`}
                      >
                        Pending
                      </button>
                      <button
                        onClick={() => setStatus(p.id, 'Confirmed')}
                        className={`px-3 py-1.5 rounded-md border text-sm transition-all ${p.status === 'Confirmed' ? 'border-green-700 text-white bg-green-700' : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-100'}`}
                      >
                        Confirm
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
               {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-gray-500">No payments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-md">
        <div className="text-sm text-gray-600">Page {currentPage} of {totalPages}</div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1.5 rounded-md border text-sm transition-all ${currentPage === 1 ? 'border-gray-200 text-gray-400' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
          >
            Prev
          </button>
          {Array.from({ length: totalPages }).map((_, i) => {
            const n = i + 1
            return (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`px-3 py-1.5 rounded-md border text-sm transition-all ${n === currentPage ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
              >
                {n}
              </button>
            )
          })}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1.5 rounded-md border text-sm transition-all ${currentPage === totalPages ? 'border-gray-200 text-gray-400' : 'border-gray-300 text-gray-700 hover:bg-gray-100'}`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default ManagePayments



import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = 'http://localhost:8080/api'
const PAGE_SIZE = 5

// Helper function to parse stored payment data
const parsePayment = (p) => {
  if (typeof p === 'string') {
    try {
      return JSON.parse(p)
    } catch {
      return p
    }
  }
  return p
}

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken')
  console.log('Using auth token:', token) // Debug log
  
  if (!token) {
    toast.error('Authentication token not found. Please login again.')
    throw new Error('No authentication token')
  }
  
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
}

const ManageTickits = () => {
  const navigate = useNavigate()
  const [tickets, setTickets] = useState([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [releasingIds, setReleasingIds] = useState(new Set())

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      navigate('/')
      return
    }
  }, [])

  // Load confirmed payments and check their ticket status
  useEffect(() => {
    const loadTickets = async () => {
      try {
        setLoading(true)
        // First get confirmed payments
        const raw = localStorage.getItem('admin_confirmed_payments')
        if (!raw) {
          setTickets([])
          return
        }

        let payments
        try {
          payments = JSON.parse(raw)
          if (!Array.isArray(payments)) {
            payments = [payments]
          }
        } catch (err) {
          console.error('Error parsing payments:', err)
          toast.error('Invalid payment data')
          return
        }

        console.log('Stored payments:', payments) // Debug log

        // Fetch events
        const eventsResponse = await fetch(`${API_BASE_URL}/admin/events`, {
          headers: getAuthHeaders()
        })

        if (!eventsResponse.ok) {
          if (eventsResponse.status === 403) {
            toast.error('Session expired. Please login again')
            localStorage.removeItem('adminToken')
            navigate('/')
            return
          }
          throw new Error('Failed to fetch events')
        }

        const eventsResult = await eventsResponse.json()
        console.log('Events data:', eventsResult)

        if (!eventsResult.data || !Array.isArray(eventsResult.data)) {
          toast.error('Invalid events data received')
          return
        }

        // Create a map of event details
        const eventMap = new Map(eventsResult.data.map(e => [e.id, e]))
        
        // Create ticket rows with event details
        const rows = payments.map((p, idx) => {
          const paymentData = parsePayment(p)
          console.log('Processing payment:', paymentData)

          // Find event by name since we don't have event ID in payment data
          const event = eventsResult.data.find(e => 
            e.name.toLowerCase() === (paymentData.event || '').toLowerCase())
          
          console.log('Found event:', event)
          
          return {
            id: paymentData.id ?? idx + 1,
            eventId: event?.id, // Use the found event's ID
            event: event?.name || paymentData.event || 'Unknown Event',
            type: paymentData.ticketType || paymentData.ticketCategory || 'General',
            price: paymentData.amount,
            user: paymentData.userName || paymentData.user,
            email: paymentData.userEmail || paymentData.email,
            method: paymentData.paymentMethod || paymentData.method || 'UPI',
            released: false,
            image: (() => {
              const n = String(event?.name || '').toLowerCase()
              if (n.includes('tech')) return '/tech.jpg'
              if (n.includes('music')) return '/music.jpg'
              if (n.includes('art')) return '/art.jpg'
              if (n.includes('sport') || n.includes('cricket')) return '/sport.jpg'
              if (n.includes('food')) return '/food.jpg'
              if (n.includes('marriage') || n.includes('wedding')) return '/marriage.jpg'
              return '/tech.jpg'
            })(),
          }
        })

        // Get unique event IDs from payments
        const eventIds = new Set(rows
          .map(row => row.eventId)
          .filter(id => id != null))

        // Check which tickets are already released
        for (const eventId of eventIds) {
          try {
            const ticketsResponse = await fetch(`${API_BASE_URL}/admin/event/${eventId}/tickets`, {
              headers: getAuthHeaders()
            })
            
            if (!ticketsResponse.ok) {
              if (ticketsResponse.status === 403) {
                toast.error('Session expired. Please login again')
                localStorage.removeItem('adminToken')
                navigate('/')
                return
              }
              throw new Error(`Failed to fetch tickets for event ${eventId}`)
            }

            const ticketsData = await ticketsResponse.json()
            if (!ticketsData.data || !Array.isArray(ticketsData.data)) {
              console.warn(`Invalid ticket data for event ${eventId}:`, ticketsData)
              continue
            }
            
            // Mark tickets as released if they exist
            const releasedEmails = new Set(ticketsData.data.map(t => t.userEmail))
            rows.forEach(row => {
              if (row.eventId === eventId && releasedEmails.has(row.email)) {
                row.released = true
              }
            })
          } catch (error) {
            console.error(`Error checking tickets for event ${eventId}:`, error)
            // Continue with other events even if one fails
            continue
          }
        }

        setTickets(rows)
        setPage(1)

      } catch (error) {
        console.error('Error loading tickets:', error)
        toast.error('Failed to load tickets')
      } finally {
        setLoading(false)
      }
    }

    loadTickets()
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return tickets
    const q = query.toLowerCase()
    return tickets.filter(t =>
      t.event.toLowerCase().includes(q) ||
      String(t.user || '').toLowerCase().includes(q) ||
      String(t.email || '').toLowerCase().includes(q) ||
      String(t.method || '').toLowerCase().includes(q) ||
      t.type.toLowerCase().includes(q) ||
      String(t.price).includes(q)
    )
  }, [tickets, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  const release = async (ticket) => {
    if (releasingIds.has(ticket.id)) return
    
    try {
      if (!ticket.eventId) {
        toast.error('Invalid event ID')
        return
      }

      if (!ticket.email) {
        toast.error('Invalid email address')
        return
      }

      if (!ticket.type) {
        toast.error('Invalid ticket type')
        return
      }

      setReleasingIds(prev => new Set([...prev, ticket.id]))
      console.log('Releasing ticket:', ticket) // Debug log
      
      // Validate eventId before sending
      if (!ticket.eventId) {
        toast.error('Event ID not found. Please refresh the page and try again.')
        return
      }

      const requestData = {
        email: ticket.email,
        eventId: String(ticket.eventId), // Ensure eventId is sent as a string
        ticketType: ticket.type
      }
      console.log('Sending request data:', requestData)
      
      const response = await fetch(`${API_BASE_URL}/admin/release-ticket`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(requestData)
      })

      let data;
      try {
        const textResponse = await response.text();
        console.log('Raw server response:', textResponse);
        
        try {
          data = JSON.parse(textResponse);
          console.log('Parsed server response:', data);
        } catch (parseError) {
          console.error('Failed to parse server response:', parseError);
          throw new Error('Invalid server response format');
        }
      } catch (error) {
        console.error('Error reading server response:', error);
        throw error;
      }
      
      if (response.ok) {
        setTickets(prev => prev.map(t => 
          t.id === ticket.id ? { ...t, released: true } : t
        ))
        toast.success(`Ticket released for ${ticket.email}`)
      } else {
        // Show detailed error message
        const errorMessage = data?.error || data?.message || 'Failed to release ticket'
        console.error('Server error details:', data)
        throw new Error(errorMessage)
      }
    } catch (error) {
      console.error('Error releasing ticket:', error)
      toast.error(error.message || 'Failed to release ticket')
    } finally {
      setReleasingIds(prev => {
        const next = new Set(prev)
        next.delete(ticket.id)
        return next
      })
    }
  }

  const releaseAll = async () => {
    const unreleased = tickets.filter(t => !t.released)
    if (unreleased.length === 0) {
      toast.info('No tickets to release')
      return
    }

    try {
      setLoading(true)
      const requests = unreleased.map(ticket => ({
        email: ticket.email,
        eventId: ticket.eventId,
        ticketType: ticket.type
      }))

      const response = await fetch(`${API_BASE_URL}/admin/release-all-tickets`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(requests)
      })

      const data = await response.json()
      
      if (response.ok) {
        const releasedEmails = new Set(data.data.successes.map(s => s.userEmail))
        setTickets(prev => prev.map(t => 
          releasedEmails.has(t.email) ? { ...t, released: true } : t
        ))
        toast.success(`Released ${data.data.successes.length} tickets`)
        
        if (data.data.errors.length > 0) {
          toast.error(`Failed to release ${data.data.errors.length} tickets`)
        }
      } else {
        throw new Error(data.message || 'Failed to release tickets')
      }
    } catch (error) {
      console.error('Error releasing all tickets:', error)
      toast.error(error.message || 'Failed to release tickets')
    } finally {
      setLoading(false)
    }
  }

  const statusBadge = (released) => released ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1) }}
            placeholder="Search tickets..."
            className="w-64 max-w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
          <button
            onClick={releaseAll}
            disabled={loading || tickets.every(t => t.released)}
            className={`px-4 py-2 rounded-md border text-sm transition-all ${
              loading ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
              tickets.every(t => t.released) ? 'border-gray-200 text-gray-400' :
              'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? 'Processing...' : 'Release All Tickets'}
          </button>
        </div>
        <div className="text-sm text-gray-500">
          {tickets.filter(t => t.released).length} of {tickets.length} tickets released
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Event</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">User</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Ticket Category</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Method</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Status</th>
                <th className="px-5 py-3 text-right text-xs font-semibold tracking-wider text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading && filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Loading tickets...
                    </div>
                  </td>
                </tr>
              ) : pageItems.map((t) => (
                <tr key={t.id} className="transition-all hover:bg-gray-50">
                  <td className="px-5 py-3 text-gray-900">
                    <div className="flex items-center gap-3">
                      <img src={t.image} alt={t.event} className="w-12 h-12 rounded-md object-cover border border-gray-200" />
                      <div className="font-medium text-gray-900">{t.event}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">
                    <div className="font-medium">{t.user}</div>
                    <div className="text-xs text-gray-500">{t.email}</div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{t.type}</td>
                  <td className="px-5 py-3 text-gray-900">{t.method}</td>
                  <td className="px-5 py-3 text-gray-900">₹{t.price}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge(t.released)}`}>
                      {t.released ? 'Released' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => release(t)}
                        disabled={t.released || releasingIds.has(t.id)}
                        className={`px-3 py-1.5 rounded-md border text-sm transition-all ${
                          t.released ? 'border-gray-200 text-gray-400 cursor-not-allowed' :
                          releasingIds.has(t.id) ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-wait' :
                          'border-gray-900 bg-gray-900 text-white hover:-translate-y-0.5 hover:shadow'
                        }`}
                      >
                        {t.released ? 'Released' : 
                         releasingIds.has(t.id) ? 'Releasing...' : 
                         'Release Ticket'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-8 text-center text-gray-500">No tickets found.</td>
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

export default ManageTickits



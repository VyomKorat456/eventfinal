import { useMemo, useState, useEffect } from 'react'
import axios from 'axios'

const ManageEvents = () => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 5
  const [showModal, setShowModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [form, setForm] = useState({
    name: '',
    category: '',
    ticketCategory: 'General',
    image: '/tech.jpg',
    imageFile: null,
    imagePreview: '',
    date: '',
    time: '',
    location: '',
    price: '',
    maxAttendees: '',
    status: 'Active',
  })

  const filtered = useMemo(() => {
    if (!query.trim()) return events
    const q = query.toLowerCase()
    return events.filter(e =>
      e.name.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      String(e.price).includes(q)
    )
  }, [events, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  const openAdd = () => {
    setEditingEvent(null)
    setForm({ name: '', category: '', ticketCategory: 'General', image: '/tech.jpg', imageFile: null, imagePreview: '', date: '', time: '', location: '', price: '', maxAttendees: '', status: 'Active' })
    setError('')
    setShowModal(true)
  }

  const openEdit = (ev) => {
    setEditingEvent(ev)
    setForm({
      name: ev.name,
      category: ev.category,
      ticketCategory: ev.ticketCategory || 'General',
      image: ev.image || '/tech.jpg',
      imageFile: null,
      imagePreview: '',
      date: ev.date,
      time: ev.time,
      location: ev.location,
      price: ev.price,
      maxAttendees: ev.maxAttendees,
      status: ev.status,
    })
    setError('')
    setShowModal(true)
  }

  const onDelete = (id) => {
    if (!window.confirm('Delete this event?')) return
    const token = localStorage.getItem('adminToken')
    axios.delete(`http://localhost:8080/api/events/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => setEvents(prev => prev.filter(e => e.id !== id)))
      .catch(err => { console.error('Delete event error', err); alert('Failed to delete event') })
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const token = localStorage.getItem('adminToken')
    const payloadBase = {
      name: form.name,
      category: form.category,
      ticketCategory: form.ticketCategory,
      date: form.date,
      time: form.time,
      location: form.location,
      price: Number(form.price),
      maxAttendees: Number(form.maxAttendees),
      status: form.status,
    }

    const doCreateOrUpdate = (imageUrl) => {
      const payload = { ...payloadBase, imageUrl: imageUrl || form.image }
      if (editingEvent) {
        axios.put(`http://localhost:8080/api/events/${editingEvent.id}`, payload, { headers: { Authorization: `Bearer ${token}` } })
          .then(res => {
            const ev = res.data
            setEvents(prev => prev.map(e => e.id === editingEvent.id ? { id: ev.id, name: ev.name, category: ev.category, ticketCategory: ev.ticketCategory, date: ev.date, time: ev.time, location: ev.location, price: ev.price, maxAttendees: ev.maxAttendees, currentAttendees: ev.currentAttendees, status: ev.status, image: ev.imageUrl } : e))
            setShowModal(false)
            setEditingEvent(null)
            setError('')
          })
          .catch(err => { console.error('Update event error', err); setError(err.response?.data?.message || err.message || 'Failed to update event') })
      } else {
        axios.post('http://localhost:8080/api/events', payload, { headers: { Authorization: `Bearer ${token}` } })
          .then(res => {
            const ev = res.data
            setEvents(prev => [...prev, { id: ev.id, name: ev.name, category: ev.category, ticketCategory: ev.ticketCategory, date: ev.date, time: ev.time, location: ev.location, price: ev.price, maxAttendees: ev.maxAttendees, currentAttendees: ev.currentAttendees, status: ev.status, image: ev.imageUrl }])
            setShowModal(false)
            setError('')
          })
          .catch(err => { console.error('Create event error', err); setError(err.response?.data?.message || err.message || 'Failed to create event') })
      }
    }

    // if an image file is selected, upload it first
    if (form.imageFile) {
      const fd = new FormData()
      fd.append('file', form.imageFile)
      axios.post('http://localhost:8080/api/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } })
        .then(res => {
          const imageUrl = res.data?.imageUrl
          doCreateOrUpdate(imageUrl)
        })
        .catch(err => {
          console.error('Event image upload error', err)
          setError('Failed to upload image')
        })
    } else {
      doCreateOrUpdate(form.image)
    }
  }

  const statusBadge = (status) => status === 'Active' ? 'bg-green-100 text-green-800' : status === 'Completed' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'

  // fetch events
  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    setLoading(true)
    axios.get('http://localhost:8080/api/events', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        const data = res.data.map(ev => ({ id: ev.id, name: ev.name, category: ev.category, ticketCategory: ev.ticketCategory, date: ev.date, time: ev.time, location: ev.location, price: ev.price, maxAttendees: ev.maxAttendees, currentAttendees: ev.currentAttendees || 0, status: ev.status, image: ev.imageUrl }))
        setEvents(data)
        setLoading(false)
      })
      .catch(err => { console.error('Fetch events error', err); setError('Failed to load events'); setLoading(false) })
  }, [])

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1) }}
          placeholder="Search events..."
          className="w-64 max-w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-300"
        />
        <button
          onClick={openAdd}
          className="px-4 py-2 rounded-md border border-gray-900 bg-gray-900 text-white transition-all hover:-translate-y-0.5 hover:shadow"
        >
          Add Event
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Event</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Event Category</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Tickit Category</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Date & Time</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Location</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Price</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Attendees</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Status</th>
                <th className="px-5 py-3 text-right text-xs font-semibold tracking-wider text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pageItems.map((e) => (
                <tr key={e.id} className="transition-all hover:bg-gray-50 cursor-pointer">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const src = e.image && e.image.startsWith('/') ? `http://localhost:8080${e.image}` : e.image
                        return <img src={src} alt={e.name} className="w-12 h-12 rounded-md object-cover border border-gray-200" />
                      })()}
                      <div className="font-medium text-gray-900">{e.name}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{e.category}</td>
                  <td className="px-5 py-3 text-gray-900">{e.ticketCategory}</td>
                  <td className="px-5 py-3 text-gray-900">{e.date} • {e.time}</td>
                  <td className="px-5 py-3 text-gray-900">{e.location}</td>
                  <td className="px-5 py-3 text-gray-900">₹{e.price}</td>
                  <td className="px-5 py-3 text-gray-900">{e.currentAttendees}/{e.maxAttendees}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge(e.status)}`}>{e.status}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(e)}
                        className="p-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                        aria-label="Edit event"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536M16.5 3.964a2.25 2.25 0 113.182 3.182L7.5 19.328 3 21l1.672-4.5L16.5 3.964z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(e.id)}
                        className="p-2 rounded-md border border-red-600 bg-red-600 text-white hover:-translate-y-0.5 hover:shadow"
                        aria-label="Delete event"
                        title="Delete"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m-7 0l1-3h4l1 3" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-5 py-8 text-center text-gray-500">No events found.</td>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white border border-gray-200 rounded-lg shadow-xl w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
              <div className="font-semibold">{editingEvent ? 'Edit Event' : 'Add Event'}</div>
              <button
                onClick={() => { setShowModal(false); setEditingEvent(null) }}
                className="p-2 rounded-md hover:bg-gray-100"
                aria-label="Close"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={onSubmit} className="px-5 py-4 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">{error}</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Event Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Event Category</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Ticket Category</label>
                  <select
                    value={form.ticketCategory || 'General'}
                    onChange={(e) => setForm({ ...form, ticketCategory: e.target.value })}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    <option>VIP</option>
                    <option>General</option>
                    <option>Premium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Event Image (Upload)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files && e.target.files[0]
                      if (!file) {
                        setForm({ ...form, imageFile: null, imagePreview: '' })
                        return
                      }
                      const preview = URL.createObjectURL(file)
                      setForm({ ...form, imageFile: file, imagePreview: preview })
                    }}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                  {/* Preview removed as requested */}
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Location</label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    min="0"
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Max Attendees</label>
                  <input
                    type="number"
                    value={form.maxAttendees}
                    onChange={(e) => setForm({ ...form, maxAttendees: e.target.value })}
                    min="1"
                    required
                    className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Upcoming</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingEvent(null) }}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md border border-gray-900 bg-gray-900 text-white transition-all hover:-translate-y-0.5 hover:shadow"
                >
                  {editingEvent ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageEvents



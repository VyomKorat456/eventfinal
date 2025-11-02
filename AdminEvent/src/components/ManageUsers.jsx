import { useMemo, useState, useEffect } from 'react'
import axios from 'axios'

const PAGE_SIZE = 5

const ManageUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'Viewer', status: 'Active', photoUrl: '', location: '' })
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewSrc, setPreviewSrc] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return users
    const q = query.toLowerCase()
    return users.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      u.status.toLowerCase().includes(q)
    )
  }, [users, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  const resetForm = () => setForm({ name: '', email: '', role: 'Viewer', status: 'Active', photoUrl: '', location: '' })
  // also reset file selection
  const resetFile = () => { setSelectedFile(null); setPreviewSrc('') }

  const openAdd = () => {
    setEditingUser(null)
    resetForm()
    resetFile()
    setError('')
    setShowModal(true)
  }

  const openEdit = (user) => {
    setEditingUser(user)
    setForm({ name: user.name, email: user.email, role: user.role, status: user.status, photoUrl: user.photoUrl || '', location: user.location || '' })
    // prepare preview if available
    if (user.photoUrl) {
      setPreviewSrc(user.photoUrl.startsWith('/') ? `http://localhost:8080${user.photoUrl}` : user.photoUrl)
    } else {
      setPreviewSrc('')
    }
    setError('')
    setShowModal(true)
  }

  const onDelete = (id) => {
    if (!window.confirm('Delete this user?')) return
    // call backend
    const token = localStorage.getItem('adminToken')
    axios.delete(`http://localhost:8080/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(() => {
        setUsers(prev => prev.filter(u => u.id !== id))
      })
      .catch(err => {
        console.error('Delete error', err)
        alert('Failed to delete user')
      })
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const token = localStorage.getItem('adminToken')
    const payloadBase = {
      fullName: form.name,
      emailAddress: form.email,
      role: form.role,
      status: form.status,
      location: form.location || ''
    }

    const doCreateOrUpdate = (photoUrl) => {
      const payload = { ...payloadBase, photoUrl: photoUrl || null }

      if (editingUser) {
        axios.put(`http://localhost:8080/api/users/${editingUser.id}`, payload, { headers: { Authorization: `Bearer ${token}` } })
          .then(res => {
            setUsers(prev => prev.map(u => (u.id === editingUser.id ? { ...u, name: res.data.fullName, email: res.data.emailAddress, role: res.data.role, status: res.data.status, photoUrl: res.data.photoUrl, joinedAt: res.data.joinedAt } : u)))
            setShowModal(false)
            setEditingUser(null)
            resetForm()
            resetFile()
            setError('')
          })
          .catch(err => {
            console.error('Update user error', err)
            const status = err.response?.status
            const data = err.response?.data
            if (status === 409) setError(data?.message || 'Email already exists')
            else if (status === 403) setError(data?.message || 'Action forbidden')
            else setError(err.message || 'Failed to update user')
          })
      } else {
        axios.post('http://localhost:8080/api/users', payload, { headers: { Authorization: `Bearer ${token}` } })
          .then(res => {
            const u = res.data
            setUsers(prev => [...prev, { id: u.id, name: u.fullName, email: u.emailAddress, role: u.role, status: u.status, joinedAt: u.joinedAt, photoUrl: u.photoUrl }])
            setShowModal(false)
            resetForm()
            resetFile()
            setError('')
          })
          .catch(err => {
            console.error('Create user error', err)
            const status = err.response?.status
            const data = err.response?.data
            if (status === 409) {
              setError(data?.message || 'Email already exists')
            } else if (status === 403) {
              setError(data?.message || 'Action forbidden or email already exists')
            } else if (status === 400) {
              setError(data?.message || 'Invalid request')
            } else {
              setError(err.message || 'Failed to create user')
            }
          })
      }
    }

    // if a file is selected, upload it first
    if (selectedFile) {
      const fd = new FormData()
      fd.append('file', selectedFile)
      axios.post('http://localhost:8080/api/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } })
        .then(res => {
          const imageUrl = res.data?.imageUrl
          doCreateOrUpdate(imageUrl)
        })
        .catch(err => {
          console.error('Upload error', err)
          setError('Failed to upload photo')
        })
    } else {
      doCreateOrUpdate(form.photoUrl || null)
    }

    if (editingUser) {
      axios.put(`http://localhost:8080/api/users/${editingUser.id}`, payload, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          setUsers(prev => prev.map(u => (u.id === editingUser.id ? { ...u, name: res.data.fullName, email: res.data.emailAddress, role: res.data.role, status: res.data.status, photoUrl: res.data.photoUrl, joinedAt: res.data.joinedAt } : u)))
          setShowModal(false)
          setEditingUser(null)
          resetForm()
          setError('')
        })
        .catch(err => {
          console.error('Update user error', err)
          const status = err.response?.status
          const data = err.response?.data
          if (status === 409) setError(data?.message || 'Email already exists')
          else if (status === 403) setError(data?.message || 'Action forbidden')
          else setError(err.message || 'Failed to update user')
        })
    } else {
      console.log('Creating user, token:', token)
      axios.post('http://localhost:8080/api/users', payload, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          const u = res.data
          setUsers(prev => [...prev, { id: u.id, name: u.fullName, email: u.emailAddress, role: u.role, status: u.status, joinedAt: u.joinedAt, photoUrl: u.photoUrl }])
          setShowModal(false)
          resetForm()
          setError('')
        })
        .catch(err => {
          console.error('Create user error', err)
          // handle common backend responses for duplicate email or forbidden
          const status = err.response?.status
          const data = err.response?.data
          if (status === 409) {
            setError(data?.message || 'Email already exists')
          } else if (status === 403) {
            // backend may return 403 when email is duplicate or action forbidden
            setError(data?.message || 'Action forbidden or email already exists')
          } else if (status === 400) {
            setError(data?.message || 'Invalid request')
          } else {
            setError(err.message || 'Failed to create user')
          }
        })
    }
  }

  const Badge = ({ children, tone = 'gray' }) => (
    <span
      className={
        `px-2 py-1 rounded-full text-xs font-medium ` +
        (tone === 'green' ? 'bg-green-100 text-green-800' :
         tone === 'red' ? 'bg-red-100 text-red-800' :
         'bg-gray-100 text-gray-800')
      }
    >
      {children}
    </span>
  )

  // fetch users on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    setLoading(true)
    axios.get('http://localhost:8080/api/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        const data = res.data.map(u => ({ id: u.id, name: u.fullName, email: u.emailAddress, role: u.role || 'Viewer', status: u.status || 'Active', joinedAt: u.joinedAt || '', photoUrl: u.photoUrl, location: u.location || '' }))
        setUsers(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Fetch users error', err)
        setError('Failed to load users')
        setLoading(false)
      })
  }, [])

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1) }}
            placeholder="Search users..."
            className="w-64 max-w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2 rounded-md border border-gray-900 bg-gray-900 text-white transition-all hover:-translate-y-0.5 hover:shadow"
        >
          Add User
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">User</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Email</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Role</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold tracking-wider text-gray-600 uppercase">Joined</th>
                <th className="px-5 py-3 text-right text-xs font-semibold tracking-wider text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pageItems.map((u) => (
                <tr key={u.id} className="transition-all hover:bg-gray-50 cursor-pointer">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center shadow overflow-hidden">
                        {u.photoUrl ? (
                          (() => {
                            const imageSrc = u.photoUrl.startsWith('/') ? `http://localhost:8080${u.photoUrl}` : u.photoUrl
                            return <img src={imageSrc} alt={u.name} className="w-full h-full object-cover" />
                          })()
                        ) : (
                          <span className="text-white font-semibold">{u.name ? u.name[0] : '?'}</span>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{u.name}</div>
                        <div className="text-xs text-gray-500">ID: {u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{u.email}</td>
                  <td className="px-5 py-3 text-gray-900">{u.role}</td>
                  <td className="px-5 py-3">
                    <Badge tone={u.status === 'Active' ? 'green' : 'red'}>{u.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{u.joinedAt}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(u)}
                        className="px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 bg-white transition-all hover:bg-gray-100"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(u.id)}
                        className="px-3 py-1.5 rounded-md border border-red-600 text-white bg-red-600 transition-all hover:-translate-y-0.5 hover:shadow"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-8 text-center text-gray-500">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white border border-gray-200 rounded-lg shadow-xl w-full max-w-md mx-4 animate-[popup_0.2s_ease-out]">
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
              <div className="font-semibold">{editingUser ? 'Edit User' : 'Add User'}</div>
              <button
                onClick={() => { setShowModal(false); setEditingUser(null) }}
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
              <div>
                <label className="block text-sm text-gray-700 mb-1">Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Location</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Photo URL</label>
                <input
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="https://... (or choose a file below)"
                  className="w-full px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0]
                      if (f) {
                        setSelectedFile(f)
                        const reader = new FileReader()
                        reader.onload = (ev) => setPreviewSrc(ev.target.result)
                        reader.readAsDataURL(f)
                      } else {
                        resetFile()
                      }
                    }}
                    className="text-sm"
                  />
                  {previewSrc && (
                    <div className="mt-2">
                      <img src={previewSrc} alt="preview" className="w-20 h-20 object-cover rounded-md border" />
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    <option>Viewer</option>
                    <option>Editor</option>
                    <option>Manager</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingUser(null) }}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md border border-gray-900 bg-gray-900 text-white transition-all hover:-translate-y-0.5 hover:shadow"
                >
                  {editingUser ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageUsers




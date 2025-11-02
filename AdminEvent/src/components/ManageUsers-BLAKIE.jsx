import { useMemo, useState } from 'react'

const PAGE_SIZE = 5

const initialUsers = [
  { id: 1,  name: 'Aarav Patel',     email: 'aaravpatel@gmail.com',     status: 'Active',   joinedAt: '2025-07-01' },
  { id: 2,  name: 'Priya Sharma',    email: 'priyasharma@gmail.com',    status: 'Active',   joinedAt: '2025-09-02' },
  { id: 3,  name: 'Rohan Mehta',     email: 'rohanmehta@gmail.com',     status: 'Active',   joinedAt: '2025-04-03' },
  { id: 4,  name: 'Ananya Gupta',    email: 'ananyagupta@gmail.com',    status: 'Inactive', joinedAt: '2025-06-04' },
  { id: 5,  name: 'Vivek Kumar',     email: 'vivekkumar@gmail.com',     status: 'Active',   joinedAt: '2025-05-05' },
  { id: 6,  name: 'Sneha Reddy',     email: 'snehareddy@gmail.com',     status: 'Active',   joinedAt: '2025-03-06' },
  { id: 7,  name: 'Karan Singh',     email: 'karansingh@gmail.com',     status: 'Active',   joinedAt: '2025-02-07' },
  { id: 8,  name: 'Nisha Verma',     email: 'nishaverma@gmail.com',     status: 'Inactive', joinedAt: '2025-07-08' },
  { id: 9,  name: 'Arjun Nair',      email: 'arjunnair@gmail.com',      status: 'Active',   joinedAt: '2025-09-09' },
  { id:10,  name: 'Pooja Iyer',      email: 'poojaiyer@gmail.com',      status: 'Active',   joinedAt: '2025-10-10' },
  { id:11,  name: 'Rahul Das',       email: 'rahuldas@gmail.com',       status: 'Active',   joinedAt: '2025-04-11' },
  { id:12,  name: 'Kavya Menon',     email: 'kavyamenon@gmail.com',     status: 'Inactive', joinedAt: '2025-06-12' },
  { id:13,  name: 'Siddharth Jain',  email: 'siddharthjain@gmail.com',  status: 'Active',   joinedAt: '2025-07-13' },
  { id:14,  name: 'Meera Kapoor',    email: 'meerakapoor@gmail.com',    status: 'Active',   joinedAt: '2025-09-14' },
  { id:15,  name: 'Devika Rao',      email: 'devikarao@gmail.com',      status: 'Active',   joinedAt: '2025-08-15' },
]

const ManageUsers = () => {
  const [users, setUsers] = useState(initialUsers)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', status: 'Active' })

  const filtered = useMemo(() => {
    if (!query.trim()) return users
    const q = query.toLowerCase()
    return users.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.status.toLowerCase().includes(q)
    )
  }, [users, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(start, start + PAGE_SIZE)

  const resetForm = () => setForm({ name: '', email: '', status: 'Active' })

  const openAdd = () => {
    setEditingUser(null)
    resetForm()
    setShowModal(true)
  }

  const openEdit = (user) => {
    setEditingUser(user)
    setForm({ name: user.name, email: user.email, status: user.status })
    setShowModal(true)
  }

  const onDelete = (id) => {
    if (!window.confirm('Delete this user?')) return
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (editingUser) {
      setUsers(prev => prev.map(u => (u.id === editingUser.id ? { ...u, ...form } : u)))
    } else {
      const nextId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1
      setUsers(prev => [
        ...prev,
        { id: nextId, joinedAt: new Date().toISOString().slice(0, 10), ...form },
      ])
    }
    setShowModal(false)
    setEditingUser(null)
    resetForm()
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
                      <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center shadow">{u.name[0]}</div>
                      <div>
                        <div className="font-medium text-gray-900">{u.name}</div>
                        <div className="text-xs text-gray-500">ID: {u.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{u.email}</td>
                  <td className="px-5 py-3">
                    <Badge tone={u.status === 'Active' ? 'green' : 'red'}>{u.status}</Badge>
                  </td>
                  <td className="px-5 py-3 text-gray-900">{u.joinedAt}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(u)}
                        className="p-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                        aria-label="Edit user"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536M16.5 3.964a2.25 2.25 0 113.182 3.182L7.5 19.328 3 21l1.672-4.5L16.5 3.964z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onDelete(u.id)}
                        className="p-2 rounded-md border border-red-600 bg-red-600 text-white hover:-translate-y-0.5 hover:shadow"
                        aria-label="Delete user"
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
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-gray-500">No users found.</td>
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




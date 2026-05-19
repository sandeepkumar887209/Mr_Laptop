import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminGetUsers, adminUpdateUser } from '../services/api'
import Spinner from '../components/Spinner'
import toast from 'react-hot-toast'
import { FiUsers, FiSearch, FiShield, FiUser, FiBox, FiTag, FiShoppingCart, FiTrendingUp, FiGrid, FiLock, FiUnlock } from 'react-icons/fi'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  useEffect(() => {
    setLoading(true)
    adminGetUsers(roleFilter ? { role: roleFilter } : {})
      .then(res => setUsers(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [roleFilter])

  const handleToggleActive = async (u) => {
    const newState = !u.is_active
    try {
      await adminUpdateUser(u.id, { is_active: newState })
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, is_active: newState } : x))
      toast.success(newState ? `${u.username} unblocked` : `${u.username} blocked`)
    } catch { toast.error('Failed') }
  }

  const handleChangeRole = async (u, role) => {
    try {
      await adminUpdateUser(u.id, { role })
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, role } : x))
      toast.success(`${u.username} set as ${role}`)
    } catch { toast.error('Failed') }
  }

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30">
        <div className="container-pad flex items-center gap-4 py-3">
          <span className="text-xl font-black flex items-center gap-2"><FiGrid size={20} className="text-primary-700"/>Admin</span>
          <nav className="hidden md:flex gap-1">
            {[{to:'/admin/dashboard',l:'Dashboard',icon:FiTrendingUp},{to:'/admin/products',l:'Products',icon:FiBox},{to:'/admin/orders',l:'Orders',icon:FiShoppingCart},{to:'/admin/users',l:'Users',icon:FiUsers},{to:'/admin/reviews',l:'Reviews',icon:FiShield},{to:'/admin/coupons',l:'Coupons',icon:FiTag}].map(x=>(
              <Link key={x.to} to={x.to} className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-primary-800 hover:bg-primary-50 rounded-lg flex items-center gap-1.5"><x.icon size={13}/>{x.l}</Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="container-pad py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Users ({users.length})</h2>
          <div className="flex gap-3">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15}/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users..." className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl bg-white w-56 focus:outline-none focus:ring-2 focus:ring-primary-500"/>
            </div>
            <select value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} className="text-sm border border-slate-200 rounded-xl px-3 py-2 bg-white">
              <option value="">All Roles</option>
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        {loading ? <Spinner/> : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100 bg-slate-50">
                    <th className="p-4">User</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Orders</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-primary-700 to-primary-900 text-white rounded-full flex items-center justify-center font-bold text-sm">
                            {u.first_name?.[0] || u.username[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{u.first_name ? `${u.first_name} ${u.last_name}` : u.username}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600">{u.phone || '—'}</td>
                      <td className="p-4">
                        <select value={u.role} onChange={e=>handleChangeRole(u, e.target.value)} className={`text-xs font-bold px-2 py-1 rounded-full border-0 cursor-pointer ${u.role==='admin'?'bg-primary-100 text-primary-800':'bg-slate-100 text-slate-700'}`}>
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="p-4 font-semibold text-slate-700">{u.order_count || 0}</td>
                      <td className="p-4 text-xs text-slate-400">{new Date(u.date_joined).toLocaleDateString('en-IN')}</td>
                      <td className="p-4">
                        <span className={`badge text-xs ${u.is_active?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700'}`}>
                          {u.is_active?'Active':'Blocked'}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={()=>handleToggleActive(u)}
                          title={u.is_active?'Block user':'Unblock user'}
                          className={`p-2 rounded-lg transition-colors ${u.is_active?'text-slate-400 hover:text-red-600 hover:bg-red-50':'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`}
                        >
                          {u.is_active?<FiLock size={15}/>:<FiUnlock size={15}/>}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length===0&&<div className="text-center py-12 text-slate-400 text-sm">No users found.</div>}
          </div>
        )}
      </div>
    </div>
  )
}

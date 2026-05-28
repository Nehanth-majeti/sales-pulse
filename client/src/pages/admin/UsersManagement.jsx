import React, { useEffect, useState, useCallback } from 'react';
import { Search, Trash2, UserCheck, UserX, Shield, Plus, Eye, EyeOff } from 'lucide-react';
import {
  getUsers, createUser, updateUserRole, updateUserStatus, deleteUser,
} from '../../services/admin.service';
import Modal from '../../components/ui/Modal';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { formatDate, getRoleBadge } from '../../utils/helpers';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const ROLES = ['user', 'manager', 'admin'];

const UsersManagement = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Modals
  const [createModal, setCreateModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [roleTarget, setRoleTarget] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const load = useCallback((page = 1) => {
    setLoading(true);
    getUsers({ page, limit: 15, search, role: roleFilter })
      .then(({ data }) => {
        setUsers(data.data);
        setPagination(data.pagination);
      })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, [search, roleFilter]);

  useEffect(() => { load(1); }, [load]);

  const handleCreateUser = async (data) => {
    try {
      await createUser(data);
      toast.success(`${data.role.charAt(0).toUpperCase() + data.role.slice(1)} account created for ${data.name}`);
      setCreateModal(false);
      reset();
      load(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    }
  };

  const handleStatusToggle = async (u) => {
    try {
      await updateUserStatus(u._id, !u.isActive);
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
      load(pagination.page);
    } catch { toast.error('Failed to update status'); }
  };

  const handleRoleUpdate = async () => {
    if (!roleTarget || !newRole) return;
    setActionLoading(true);
    try {
      await updateUserRole(roleTarget._id, newRole);
      toast.success('Role updated');
      setRoleTarget(null);
      load(pagination.page);
    } catch { toast.error('Failed to update role'); }
    finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await deleteUser(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      load(pagination.page);
    } catch { toast.error('Failed to delete user'); }
    finally { setActionLoading(false); }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
          <p className="text-sm text-gray-500">{pagination.total} total users</p>
        </div>
        <button
          onClick={() => { reset(); setShowPassword(false); setCreateModal(true); }}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus size={16} /> Create User
        </button>
      </div>

      {/* Role quick-filter cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'All Users', value: '', color: 'bg-gray-50 border-gray-200 text-gray-700' },
          { label: 'Managers', value: 'manager', color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { label: 'Admins', value: 'admin', color: 'bg-red-50 border-red-200 text-red-700' },
        ].map(({ label, value, color }) => (
          <button
            key={label}
            onClick={() => setRoleFilter(value)}
            className={`border-2 rounded-xl py-2.5 text-sm font-semibold transition-all ${color} ${roleFilter === value ? 'ring-2 ring-offset-1 ring-blue-400' : 'opacity-70 hover:opacity-100'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card py-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-full sm:w-40"
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
          >
            <option value="">All roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            Users <span className="text-gray-400 font-normal text-sm">({pagination.total})</span>
          </h3>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><LoadingSpinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  {['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={getRoleBadge(u.role)}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.isActive ? 'badge-green' : 'badge-red'}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      {currentUser._id !== u._id && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => { setRoleTarget(u); setNewRole(u.role); }}
                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                            title="Change role"
                          >
                            <Shield size={15} />
                          </button>
                          <button
                            onClick={() => handleStatusToggle(u)}
                            className={`p-1.5 rounded-lg transition-colors ${u.isActive ? 'hover:bg-red-50 text-red-500' : 'hover:bg-green-50 text-green-600'}`}
                            title={u.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {u.isActive ? <UserX size={15} /> : <UserCheck size={15} />}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(u)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                            title="Delete user"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-10 text-gray-400 text-sm">No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">Page {pagination.page} of {pagination.pages}</span>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}
                className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Prev</button>
              <button disabled={pagination.page >= pagination.pages} onClick={() => load(pagination.page + 1)}
                className="btn-secondary text-xs py-1 px-3 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* ── CREATE USER MODAL ── */}
      <Modal isOpen={createModal} onClose={() => setCreateModal(false)} title="Create New User">
        <form onSubmit={handleSubmit(handleCreateUser)} className="space-y-4">
          {/* Role selector — prominent at top */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Account Role</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'user', label: 'User', desc: 'Billing access only', color: 'peer-checked:border-gray-500 peer-checked:bg-gray-50' },
                { value: 'manager', label: 'Manager', desc: 'Analytics & monitoring', color: 'peer-checked:border-blue-500 peer-checked:bg-blue-50' },
                { value: 'admin', label: 'Admin', desc: 'Full platform access', color: 'peer-checked:border-red-500 peer-checked:bg-red-50' },
              ].map(({ value, label, desc, color }) => (
                <label key={value} className="cursor-pointer">
                  <input type="radio" value={value} className="peer sr-only"
                    {...register('role', { required: 'Please select a role' })}
                    defaultChecked={value === 'user'}
                  />
                  <div className={`border-2 border-gray-200 rounded-xl p-3 text-center transition-all ${color}`}>
                    <p className="font-semibold text-sm text-gray-900">{label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  </div>
                </label>
              ))}
            </div>
            {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                className={`input ${errors.name ? 'border-red-500' : ''}`}
                placeholder="e.g. Jane Smith"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                className={`input ${errors.email ? 'border-red-500' : ''}`}
                placeholder="e.g. jane@company.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                })}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`input pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="Min 6 characters"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Min 6 characters' },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
          </div>

          {/* Info box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
            The new user can log in immediately with these credentials. Share them securely.
          </div>

          <div className="flex gap-3 justify-end pt-1">
            <button type="button" onClick={() => setCreateModal(false)} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary text-sm px-6">
              {isSubmitting ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Role change modal */}
      <Modal isOpen={!!roleTarget} onClose={() => setRoleTarget(null)} title="Change User Role" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Update role for <strong>{roleTarget?.name}</strong></p>
          <select className="input" value={newRole} onChange={e => setNewRole(e.target.value)}>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setRoleTarget(null)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleRoleUpdate} disabled={actionLoading} className="btn-primary text-sm">
              {actionLoading ? 'Saving...' : 'Update Role'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete User" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Permanently delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteTarget(null)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleDelete} disabled={actionLoading} className="btn-danger text-sm">
              {actionLoading ? 'Deleting...' : 'Delete User'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UsersManagement;

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, ShieldAlert } from 'lucide-react';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

const ManageUsers = () => {
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const res = await api.get('/api/users');
      return res.data;
    },
  });

  const roleMutation = useMutation({
    mutationFn: async ({ id, role }) => {
      const res = await api.patch(`/api/users/${id}/role`, { role });
      return res.data;
    },
    onSuccess: () => {
      toast.success('User role updated successfully');
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update user role');
    },
  });

  const toggleRole = (user) => {
    if (user.email === 'admin@sportnest.com') {
      return toast.error('Cannot change the role of the primary admin');
    }
    
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (window.confirm(`Are you sure you want to change ${user.name}'s role to ${newRole}?`)) {
      roleMutation.mutate({ id: user._id, role: newRole });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
        <h1 className="text-3xl font-bold">Manage Users</h1>
      </div>

      {isLoading ? (
        <div className="loader"></div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users?.map(user => (
                <tr key={user._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <img 
                        src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff`} 
                        alt={user.name} 
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    {user.role === 'admin' ? (
                      <span className="badge bg-primary/20 text-primary-light flex items-center gap-1 w-max">
                        <Shield size={14} /> Admin
                      </span>
                    ) : (
                      <span className="badge bg-slate-800 text-muted flex items-center gap-1 w-max">
                        <ShieldAlert size={14} /> User
                      </span>
                    )}
                  </td>
                  <td>
                    <button 
                      onClick={() => toggleRole(user)}
                      disabled={roleMutation.isPending}
                      className={`btn-outline px-3 py-1 text-xs ${user.role === 'admin' ? 'border-error text-error hover:bg-error hover:text-white' : 'border-primary text-primary-light hover:bg-primary hover:text-white'}`}
                    >
                      {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;

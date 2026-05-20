import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

const ManageBookings = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminBookings', page, filterStatus],
    queryFn: async () => {
      const statusParam = filterStatus ? `&status=${filterStatus}` : '';
      const res = await api.get(`/api/admin/bookings?page=${page}&limit=10${statusParam}`);
      return res.data;
    },
    keepPreviousData: true,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.patch(`/api/bookings/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      toast.success('Booking status updated');
      queryClient.invalidateQueries({ queryKey: ['adminBookings'] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    },
  });

  const handleStatusChange = (id, currentStatus, newStatus) => {
    if (currentStatus === 'completed' || currentStatus === 'cancelled') {
      toast.error(`Cannot change status of a ${currentStatus} booking`);
      return;
    }
    
    if (window.confirm(`Are you sure you want to mark this booking as ${newStatus}?`)) {
      updateStatusMutation.mutate({ id, status: newStatus });
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
        <h1 className="text-3xl font-bold">Manage Bookings</h1>
        <div className="flex items-center gap-2 text-muted">
          <label>Filter by Status:</label>
          <select 
            className="filter-select"
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          >
            <option value="">All Bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loader"></div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID / Date</th>
                  <th>User</th>
                  <th>Facility</th>
                  <th>Schedule</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.bookings.map(booking => (
                  <tr key={booking._id}>
                    <td>
                      <div className="font-mono text-xs text-muted mb-1">{booking._id.slice(-6)}</div>
                      <div className="font-medium">{new Date(booking.date).toLocaleDateString()}</div>
                    </td>
                    <td>
                      <div className="font-medium">{booking.userName}</div>
                      <div className="text-xs text-muted">{booking.userEmail}</div>
                    </td>
                    <td>
                      <div className="font-medium text-primary-light">{booking.facility?.name}</div>
                      <div className="text-xs text-muted">{booking.facility?.sportType}</div>
                    </td>
                    <td className="whitespace-nowrap">
                      {booking.startTime} - {booking.endTime}
                    </td>
                    <td className="font-semibold text-secondary">
                      ${booking.totalPrice.toFixed(2)}
                    </td>
                    <td>
                      <span className={`badge badge-${booking.status}`}>{booking.status}</span>
                    </td>
                    <td>
                      {booking.status === 'pending' && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleStatusChange(booking._id, booking.status, 'confirmed')}
                            className="btn-outline text-success border-success hover:bg-success hover:text-white px-2 py-1 text-xs"
                            disabled={updateStatusMutation.isPending}
                          >
                            Confirm
                          </button>
                          <button 
                            onClick={() => handleStatusChange(booking._id, booking.status, 'cancelled')}
                            className="btn-outline text-error border-error hover:bg-error hover:text-white px-2 py-1 text-xs"
                            disabled={updateStatusMutation.isPending}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                      
                      {booking.status === 'confirmed' && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleStatusChange(booking._id, booking.status, 'completed')}
                            className="btn-outline text-info border-info hover:bg-info hover:text-white px-2 py-1 text-xs"
                            disabled={updateStatusMutation.isPending}
                          >
                            Complete
                          </button>
                          <button 
                            onClick={() => handleStatusChange(booking._id, booking.status, 'cancelled')}
                            className="btn-outline text-error border-error hover:bg-error hover:text-white px-2 py-1 text-xs"
                            disabled={updateStatusMutation.isPending}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                      
                      {(booking.status === 'cancelled' || booking.status === 'completed') && (
                        <span className="text-muted text-xs italic">No actions</span>
                      )}
                    </td>
                  </tr>
                ))}
                
                {data?.bookings.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-8 text-muted">No bookings found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {data?.totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-8">
              <button 
                className="btn-outline" 
                disabled={page === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="text-muted">Page {page} of {data.totalPages}</span>
              <button 
                className="btn-outline" 
                disabled={page === data.totalPages}
                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ManageBookings;

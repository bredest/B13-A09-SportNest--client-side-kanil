import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

const ManageFacilities = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['adminFacilities', page],
    queryFn: async () => {
      const res = await api.get(`/api/facilities?page=${page}&limit=10`);
      return res.data;
    },
    keepPreviousData: true,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/facilities/${id}`);
    },
    onSuccess: () => {
      toast.success('Facility deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['adminFacilities'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete facility');
    },
  });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this facility? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
        <h1 className="text-3xl font-bold">Manage Facilities</h1>
        <Link to="/admin/facilities/add" className="btn-primary">
          <Plus size={20} /> Add New Facility
        </Link>
      </div>

      {isLoading ? (
        <div className="loader"></div>
      ) : (
        <>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Sport</th>
                  <th>Location</th>
                  <th>Price/Hr</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.facilities.map(facility => (
                  <tr key={facility._id}>
                    <td className="font-medium">
                      <div className="flex items-center gap-3">
                        <img src={facility.image} alt="" className="w-10 h-10 rounded object-cover" />
                        {facility.name}
                      </div>
                    </td>
                    <td>{facility.sportType}</td>
                    <td>{facility.location}</td>
                    <td>${facility.pricePerHour}</td>
                    <td>
                      {facility.isAvailable ? (
                        <span className="badge bg-success/20 text-success flex items-center gap-1 w-max">
                          <CheckCircle size={14} /> Available
                        </span>
                      ) : (
                        <span className="badge bg-error/20 text-error flex items-center gap-1 w-max">
                          <XCircle size={14} /> Unavailable
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        {/* Edit functionality would go here, omitting for simplicity of assignment */}
                        <button 
                          className="p-2 text-error hover:bg-error/10 rounded transition-colors"
                          onClick={() => handleDelete(facility._id)}
                          title="Delete Facility"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

export default ManageFacilities;

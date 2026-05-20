import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, DollarSign, XCircle, Star } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [reviewModal, setReviewModal] = useState({ isOpen: false, booking: null, rating: 5, comment: '' });

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['myBookings'],
    queryFn: async () => {
      const res = await api.get('/api/bookings/my');
      return res.data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/api/bookings/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Booking cancelled successfully');
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post('/api/reviews', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Review submitted successfully!');
      setReviewModal({ isOpen: false, booking: null, rating: 5, comment: '' });
      queryClient.invalidateQueries({ queryKey: ['myBookings'] }); // Invalidate to possibly show review status in future
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    },
  });

  const handleCancel = (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      cancelMutation.mutate(id);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    reviewMutation.mutate({
      facilityId: reviewModal.booking.facility._id,
      rating: reviewModal.rating,
      comment: reviewModal.comment
    });
  };

  if (isLoading) return <div className="loading-screen"><div className="loader"></div></div>;

  const filterBookings = () => {
    const now = new Date().toISOString().split('T')[0];
    
    if (activeTab === 'upcoming') {
      return bookings?.filter(b => b.date >= now && b.status !== 'cancelled' && b.status !== 'completed');
    }
    if (activeTab === 'past') {
      return bookings?.filter(b => b.date < now && b.status !== 'cancelled' || b.status === 'completed');
    }
    if (activeTab === 'cancelled') {
      return bookings?.filter(b => b.status === 'cancelled');
    }
    return bookings;
  };

  const filteredBookings = filterBookings();

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container">
        <div className="section-header text-left">
          <h1 className="section-title text-3xl">My Bookings</h1>
          <p className="section-subtitle ml-0">Manage your facility reservations</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-border pb-2">
          <button 
            className={`pb-2 px-1 font-medium text-lg transition-colors relative ${activeTab === 'upcoming' ? 'text-primary-light' : 'text-muted hover:text-white'}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming
            {activeTab === 'upcoming' && <span className="absolute bottom-[-2px] left-0 w-full h-0.5 bg-primary-light"></span>}
          </button>
          <button 
            className={`pb-2 px-1 font-medium text-lg transition-colors relative ${activeTab === 'past' ? 'text-primary-light' : 'text-muted hover:text-white'}`}
            onClick={() => setActiveTab('past')}
          >
            Past/Completed
            {activeTab === 'past' && <span className="absolute bottom-[-2px] left-0 w-full h-0.5 bg-primary-light"></span>}
          </button>
          <button 
            className={`pb-2 px-1 font-medium text-lg transition-colors relative ${activeTab === 'cancelled' ? 'text-error' : 'text-muted hover:text-white'}`}
            onClick={() => setActiveTab('cancelled')}
          >
            Cancelled
            {activeTab === 'cancelled' && <span className="absolute bottom-[-2px] left-0 w-full h-0.5 bg-error"></span>}
          </button>
        </div>

        {filteredBookings?.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-xl border border-border">
            <h3 className="text-2xl mb-2">No {activeTab} bookings found</h3>
            <p className="text-muted mb-6">Looks like you don't have any bookings in this category.</p>
            <Link to="/facilities" className="btn-primary">Browse Facilities</Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredBookings?.map(booking => (
              <div key={booking._id} className="bg-card border border-border rounded-xl p-6 flex flex-col md:flex-row gap-6 items-center">
                <img 
                  src={booking.facility?.image || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400'} 
                  alt={booking.facility?.name} 
                  className="w-full md:w-48 h-32 object-cover rounded-lg"
                />
                
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-start mb-2">
                    <Link to={`/facilities/${booking.facility?._id}`} className="text-xl font-bold hover:text-primary-light transition-colors">
                      {booking.facility?.name}
                    </Link>
                    <span className={`badge badge-${booking.status}`}>{booking.status}</span>
                  </div>
                  
                  <div className="text-muted flex items-center gap-2 mb-4 text-sm">
                    <MapPin size={16} /> {booking.facility?.location}
                  </div>
                  
                  <div className="grid grid-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Calendar size={18} className="text-primary-light" />
                      <span>{new Date(booking.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={18} className="text-primary-light" />
                      <span>{booking.startTime} - {booking.endTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign size={18} className="text-primary-light" />
                      <span className="font-semibold">${booking.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-auto flex flex-col gap-3">
                  {booking.status === 'pending' || booking.status === 'confirmed' ? (
                    <button 
                      className="btn-outline text-error border-error hover:bg-error/10 hover:text-error"
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancelMutation.isPending}
                    >
                      <XCircle size={18} /> Cancel
                    </button>
                  ) : null}

                  {activeTab === 'past' && booking.status !== 'cancelled' && (
                    <button 
                      className="btn-outline text-warning border-warning hover:bg-warning/10 hover:text-warning"
                      onClick={() => setReviewModal({ isOpen: true, booking, rating: 5, comment: '' })}
                    >
                      <Star size={18} /> Leave Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Review Modal */}
        {reviewModal.isOpen && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-card border border-border p-8 rounded-xl max-w-md w-full">
              <h3 className="text-2xl font-bold mb-2">Review Facility</h3>
              <p className="text-muted mb-6">How was your experience at {reviewModal.booking.facility.name}?</p>
              
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-6">
                  <label className="block text-sm mb-2 text-muted">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button 
                        key={star} 
                        type="button" 
                        onClick={() => setReviewModal({...reviewModal, rating: star})}
                        className="p-1 focus:outline-none"
                      >
                        <Star 
                          size={32} 
                          fill={star <= reviewModal.rating ? "#f59e0b" : "none"} 
                          color={star <= reviewModal.rating ? "#f59e0b" : "#64748b"} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm mb-2 text-muted">Your Review</label>
                  <textarea 
                    className="form-input w-full" 
                    rows="4" 
                    required
                    placeholder="Tell others what you thought about this facility..."
                    value={reviewModal.comment}
                    onChange={(e) => setReviewModal({...reviewModal, comment: e.target.value})}
                  ></textarea>
                </div>
                
                <div className="flex gap-4">
                  <button type="button" className="btn-ghost flex-1" onClick={() => setReviewModal({ isOpen: false, booking: null, rating: 5, comment: '' })}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary flex-1" disabled={reviewMutation.isPending}>
                    {reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;

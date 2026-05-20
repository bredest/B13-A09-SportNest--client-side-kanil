import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { Calendar as CalendarIcon, Clock, CreditCard, ChevronLeft } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

const BookingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [availability, setAvailability] = useState([]);

  const { data: facility, isLoading } = useQuery({
    queryKey: ['facility', id],
    queryFn: async () => {
      const res = await api.get(`/api/facilities/${id}`);
      return res.data;
    },
  });

  // Fetch availability when date changes
  useEffect(() => {
    const checkAvailability = async () => {
      if (!date) return;
      try {
        const res = await api.get(`/api/bookings/availability?facilityId=${id}&date=${date}`);
        setAvailability(res.data);
      } catch (error) {
        console.error('Error fetching availability:', error);
      }
    };
    checkAvailability();
  }, [date, id]);

  const calculateTotal = () => {
    if (!startTime || !endTime || !facility) return 0;
    
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const totalHours = (endH * 60 + endM - (startH * 60 + startM)) / 60;
    
    if (totalHours <= 0) return 0;
    return totalHours * facility.pricePerHour;
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    
    const totalHours = calculateTotal() / (facility?.pricePerHour || 1);
    if (totalHours <= 0) {
      return toast.error('End time must be after start time');
    }

    setLoading(true);
    try {
      const res = await api.post('/api/bookings', {
        facilityId: id,
        date,
        startTime,
        endTime,
        specialRequests
      });
      
      toast.success('Booking confirmed successfully!');
      navigate('/bookings');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  // Get today's date in YYYY-MM-DD for min date attribute
  const today = new Date().toISOString().split('T')[0];

  if (isLoading) return <div className="loading-screen"><div className="loader"></div></div>;
  if (!facility) return <div className="container mt-12 text-center text-error">Facility not found</div>;

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <button className="btn-ghost mb-6" onClick={() => navigate(-1)} style={{ padding: '0.5rem 0' }}>
          <ChevronLeft size={20} /> Back to Facility
        </button>

        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-lg">
          <div className="bg-primary/10 p-6 border-b border-border">
            <h1 className="text-2xl font-bold font-heading mb-2">Complete your booking</h1>
            <div className="flex items-center gap-4 text-muted">
              <img src={facility.image} alt={facility.name} className="w-16 h-16 rounded-lg object-cover" />
              <div>
                <div className="font-semibold text-white text-lg">{facility.name}</div>
                <div>{facility.location}</div>
              </div>
            </div>
          </div>

          <div className="p-8">
            <form onSubmit={handleBooking}>
              <div className="grid grid-2 gap-6 mb-6">
                <div className="form-group mb-0">
                  <label className="form-label">Booking Date</label>
                  <div style={{ position: 'relative' }}>
                    <CalendarIcon size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="date"
                      className="form-input"
                      style={{ paddingLeft: '3rem' }}
                      min={today}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-2 gap-6 mb-6">
                <div className="form-group mb-0">
                  <label className="form-label">Start Time</label>
                  <div style={{ position: 'relative' }}>
                    <Clock size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="time"
                      className="form-input"
                      style={{ paddingLeft: '3rem' }}
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group mb-0">
                  <label className="form-label">End Time</label>
                  <div style={{ position: 'relative' }}>
                    <Clock size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="time"
                      className="form-input"
                      style={{ paddingLeft: '3rem' }}
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {date && availability.length > 0 && (
                <div className="mb-6 p-4 bg-warning/10 border border-warning/20 rounded-lg text-sm text-warning">
                  <strong>Note:</strong> The following time slots are already booked on {date}:
                  <ul className="list-disc pl-5 mt-2">
                    {availability.map((b, i) => (
                      <li key={i}>{b.startTime} - {b.endTime}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Special Requests (Optional)</label>
                <textarea
                  className="form-input"
                  rows="3"
                  placeholder="Any specific requirements?"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                ></textarea>
              </div>

              <hr className="border-border my-6" />

              <div className="bg-slate-800/50 p-6 rounded-lg border border-border mb-8">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <CreditCard size={20} /> Payment Summary
                </h3>
                <div className="flex justify-between mb-2 text-muted">
                  <span>Rate per hour</span>
                  <span>${facility.pricePerHour}</span>
                </div>
                <div className="flex justify-between mb-4 text-muted">
                  <span>Duration</span>
                  <span>{calculateTotal() > 0 ? (calculateTotal() / facility.pricePerHour).toFixed(1) : 0} hours</span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t border-border pt-4">
                  <span>Total Amount</span>
                  <span className="text-primary-light">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary w-full py-4 text-lg"
                disabled={loading || calculateTotal() <= 0}
              >
                {loading ? <span className="loader" style={{ width: '24px', height: '24px', borderWidth: '3px' }}></span> : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;

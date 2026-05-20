import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Star, Users, CheckCircle, Clock } from 'lucide-react';
import api from '../lib/axios';

const FacilityDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: facility, isLoading, error } = useQuery({
    queryKey: ['facility', id],
    queryFn: async () => {
      const res = await api.get(`/api/facilities/${id}`);
      return res.data;
    },
  });

  const { data: reviews } = useQuery({
    queryKey: ['reviews', id],
    queryFn: async () => {
      const res = await api.get(`/api/reviews/facility/${id}`);
      return res.data;
    },
  });

  if (isLoading) return <div className="loading-screen"><div className="loader"></div></div>;
  if (error || !facility) return <div className="container mt-12 text-center text-error text-2xl">Facility not found</div>;

  return (
    <div className="facility-details">
      <div className="container">
        <div className="facility-header">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-primary/20 text-primary-light px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-wider">
                {facility.sportType}
              </span>
              {!facility.isAvailable && (
                <span className="bg-error/20 text-error px-3 py-1 rounded-full text-sm font-semibold">
                  Currently Unavailable
                </span>
              )}
            </div>
            <h1 className="facility-title">{facility.name}</h1>
            <div className="facility-meta">
              <span className="meta-item"><MapPin size={18} /> {facility.location}</span>
              <span className="meta-item"><Star size={18} className="text-warning" fill="currentColor" /> {facility.rating} ({facility.totalReviews} reviews)</span>
              <span className="meta-item"><Users size={18} /> Capacity: {facility.capacity}</span>
            </div>
          </div>
          
          <div className="facility-price-box">
            <div className="text-muted text-sm uppercase tracking-wider mb-1">Price</div>
            <div className="price">${facility.pricePerHour} <span className="text-sm font-normal text-muted">/ hour</span></div>
          </div>
        </div>

        <div className="facility-gallery">
          <img src={facility.image} alt={facility.name} />
        </div>

        <div className="facility-content-grid">
          <div className="facility-main-content">
            <div className="content-section">
              <h3>About this facility</h3>
              <p className="text-muted text-lg leading-relaxed">{facility.description}</p>
            </div>

            <div className="content-section">
              <h3>Amenities</h3>
              <div className="amenities-list">
                {facility.amenities.map((amenity, i) => (
                  <div key={i} className="amenity-item">
                    <CheckCircle size={20} className="text-secondary" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="content-section">
              <h3>Reviews ({reviews?.length || 0})</h3>
              {reviews?.length === 0 ? (
                <p className="text-muted">No reviews yet for this facility.</p>
              ) : (
                <div className="space-y-4">
                  {reviews?.map(review => (
                    <div key={review._id} className="review-card">
                      <div className="review-header">
                        <div className="reviewer-info">
                          <img 
                            src={review.userPhoto || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.userName)}&background=6366f1&color=fff`} 
                            alt={review.userName} 
                            className="reviewer-avatar"
                          />
                          <div>
                            <div className="font-semibold">{review.userName}</div>
                            <div className="text-xs text-muted">{new Date(review.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="review-rating">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={16} fill={i < review.rating ? 'currentColor' : 'none'} className={i < review.rating ? 'text-warning' : 'text-muted'} />
                          ))}
                        </div>
                      </div>
                      <p className="text-muted">{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="facility-sidebar">
            <div className="booking-card">
              <h3 className="text-xl mb-4 text-center">Ready to play?</h3>
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-muted">
                  <Clock size={20} /> Open from 08:00 to 22:00
                </div>
                {facility.isAvailable ? (
                  <button 
                    className="btn-primary w-full py-3 text-lg"
                    onClick={() => navigate(`/facilities/${facility._id}/book`)}
                  >
                    Book Now
                  </button>
                ) : (
                  <button className="btn-secondary w-full py-3 text-lg opacity-50 cursor-not-allowed" disabled>
                    Currently Unavailable
                  </button>
                )}
                <p className="text-center text-sm text-muted mt-2">
                  You won't be charged yet.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacilityDetails;

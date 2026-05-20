import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Star, Clock, ShieldCheck, Trophy, Target, Activity } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';

const Home = () => {
  const [featuredFacilities, setFeaturedFacilities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/api/facilities/featured');
        setFeaturedFacilities(res.data);
      } catch (error) {
        console.error('Failed to fetch featured facilities:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const sportsCategories = [
    { name: 'Football', icon: <Target size={32} />, color: '#10b981' },
    { name: 'Cricket', icon: <Activity size={32} />, color: '#3b82f6' },
    { name: 'Basketball', icon: <Target size={32} />, color: '#f59e0b' },
    { name: 'Tennis', icon: <Activity size={32} />, color: '#ec4899' },
    { name: 'Badminton', icon: <Activity size={32} />, color: '#8b5cf6' },
    { name: 'Swimming', icon: <Activity size={32} />, color: '#06b6d4' },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg"></div>
        <img 
          src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1600" 
          alt="Sports background" 
          className="hero-bg-image" 
        />
        <div className="hero-container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1>Play Your Best Game. <br/>Book With Ease.</h1>
            <p>
              Discover and book premium sports facilities around you. From professional football turfs to elite tennis courts, we've got your game covered.
            </p>
            <div className="hero-buttons">
              <Link to="/facilities" className="btn-primary">
                <Search size={20} />
                Explore Facilities
              </Link>
              <Link to="/register" className="btn-outline">
                Join Now
              </Link>
            </div>
          </motion.div>

          <motion.div 
            className="hero-image"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <img 
              src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800" 
              alt="Football Field" 
            />
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-value">50+</span>
                <span className="stat-label">Venues</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">10k+</span>
                <span className="stat-label">Bookings</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">4.8</span>
                <span className="stat-label">Avg Rating</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section bg-card">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Explore by Sport</h2>
            <p className="section-subtitle">Find the perfect venue for your favorite sport</p>
          </div>
          <div className="grid grid-3">
            {sportsCategories.map((category, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Link to={`/facilities?sportType=${category.name}`} className="category-card">
                  <div className="category-icon" style={{ color: category.color }}>
                    {category.icon}
                  </div>
                  <h3>{category.name}</h3>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Facilities */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Featured Venues</h2>
            <p className="section-subtitle">Top-rated facilities chosen by our community</p>
          </div>

          {loading ? (
            <div className="loading-screen" style={{ minHeight: '300px' }}>
              <div className="loader"></div>
            </div>
          ) : (
            <div className="grid grid-3">
              {featuredFacilities.map((facility, index) => (
                <motion.div
                  key={facility._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="card"
                >
                  <div className="card-image-wrap">
                    <img src={facility.image} alt={facility.name} className="card-image" />
                    <div className="card-badge">
                      <Star size={14} className="text-warning" fill="currentColor" />
                      {facility.rating}
                    </div>
                  </div>
                  <div className="card-content">
                    <div className="card-sport">{facility.sportType}</div>
                    <h3 className="card-title">{facility.name}</h3>
                    <div className="card-location">
                      <MapPin size={16} /> {facility.location}
                    </div>
                    <div className="card-price">
                      ${facility.pricePerHour} <span className="text-sm font-normal text-muted">/ hour</span>
                    </div>
                    <Link to={`/facilities/${facility._id}`} className="btn-primary w-full mt-4">
                      Book Now
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link to="/facilities" className="btn-outline">
              View All Facilities
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="section bg-card">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Book your game in 3 simple steps</p>
          </div>
          
          <div className="grid grid-3 text-center">
            <div className="step-card">
              <div className="step-icon">
                <Search size={40} />
              </div>
              <h3>1. Find Venue</h3>
              <p className="text-muted">Search by location, sport, or price to find your perfect match.</p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <Clock size={40} />
              </div>
              <h3>2. Choose Time</h3>
              <p className="text-muted">Select an available time slot that fits your schedule.</p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <ShieldCheck size={40} />
              </div>
              <h3>3. Book & Play</h3>
              <p className="text-muted">Confirm your booking securely and get ready for the game.</p>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .category-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          transition: var(--transition-normal);
        }
        .category-card:hover {
          transform: translateY(-5px);
          border-color: var(--primary);
          background: var(--bg-card-hover);
        }
        .category-icon {
          background: rgba(255,255,255,0.05);
          padding: 1rem;
          border-radius: 50%;
        }
        .card-sport {
          color: var(--primary-light);
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          text-transform: uppercase;
        }
        .step-card {
          padding: 2rem;
        }
        .step-icon {
          width: 80px;
          height: 80px;
          margin: 0 auto 1.5rem;
          background: linear-gradient(135deg, rgba(79, 70, 229, 0.2), rgba(79, 70, 229, 0.05));
          border: 1px solid var(--primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary-light);
        }
        .step-card h3 {
          margin-bottom: 1rem;
          font-size: 1.5rem;
        }
      `}</style>
    </div>
  );
};

export default Home;

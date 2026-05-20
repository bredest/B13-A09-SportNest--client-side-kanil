import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Star, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../lib/axios';

const Facilities = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sportType, setSportType] = useState(searchParams.get('sportType') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'createdAt');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const sports = ['All', 'Football', 'Cricket', 'Basketball', 'Tennis', 'Badminton', 'Swimming', 'Volleyball', 'Table Tennis', 'Gym', 'Other'];

  const { data, isLoading, error } = useQuery({
    queryKey: ['facilities', { search, sportType, sort, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (sportType && sportType !== 'All') params.append('sportType', sportType);
      if (sort) params.append('sort', sort);
      params.append('page', page.toString());
      
      const res = await api.get(`/api/facilities?${params.toString()}`);
      return res.data;
    },
    keepPreviousData: true,
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    updateParams();
  };

  const updateParams = () => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (sportType !== 'All') params.append('sportType', sportType);
    if (sort !== 'createdAt') params.append('sort', sort);
    if (page > 1) params.append('page', page);
    setSearchParams(params);
  };

  useEffect(() => {
    updateParams();
  }, [sportType, sort, page]);

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container">
        <div className="section-header">
          <h1 className="section-title">Sports Facilities</h1>
          <p className="section-subtitle">Find and book the perfect venue for your next game</p>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <form onSubmit={handleSearch} className="filter-group" style={{ flex: '1' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search by name or location..."
                className="search-input"
                style={{ paddingLeft: '3rem', width: '100%' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{ padding: '0.75rem 1rem' }}>Search</button>
          </form>

          <div className="filter-group">
            <Filter size={20} className="text-muted" />
            <select 
              className="filter-select"
              value={sportType}
              onChange={(e) => { setSportType(e.target.value); setPage(1); }}
            >
              {sports.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select 
              className="filter-select"
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
            >
              <option value="createdAt">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="loading-screen" style={{ minHeight: '400px' }}>
            <div className="loader"></div>
          </div>
        ) : error ? (
          <div className="text-center text-error p-8 bg-card rounded-xl">
            Failed to load facilities. Please try again.
          </div>
        ) : data?.facilities?.length === 0 ? (
          <div className="text-center p-12 bg-card rounded-xl border border-border">
            <h3 className="text-2xl mb-2">No Facilities Found</h3>
            <p className="text-muted">Try adjusting your search or filters.</p>
            <button 
              className="btn-outline mt-4"
              onClick={() => {
                setSearch('');
                setSportType('All');
                setSort('createdAt');
                setPage(1);
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-3">
              {data.facilities.map((facility) => (
                <div key={facility._id} className="card">
                  <div className="card-image-wrap">
                    <img src={facility.image} alt={facility.name} className="card-image" />
                    <div className="card-badge">
                      <Star size={14} className="text-warning" fill="currentColor" />
                      {facility.rating} ({facility.totalReviews})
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
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <button 
                  className="btn-outline" 
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ padding: '0.5rem 1rem' }}
                >
                  <ChevronLeft size={20} /> Prev
                </button>
                <span className="text-muted">Page {page} of {data.totalPages}</span>
                <button 
                  className="btn-outline" 
                  disabled={page === data.totalPages}
                  onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Next <ChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Facilities;

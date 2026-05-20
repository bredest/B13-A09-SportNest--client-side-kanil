import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, ChevronLeft, Plus, X } from 'lucide-react';
import api from '../../lib/axios';
import toast from 'react-hot-toast';

const AddFacility = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    pricePerHour: '',
    location: '',
    image: '',
    sportType: 'Football',
    capacity: '',
  });
  
  const [amenities, setAmenities] = useState([]);
  const [currentAmenity, setCurrentAmenity] = useState('');

  const sportTypes = [
    'Football', 'Cricket', 'Basketball', 'Tennis', 
    'Badminton', 'Swimming', 'Volleyball', 'Table Tennis', 'Gym', 'Other'
  ];

  const mutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post('/api/facilities', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success('Facility created successfully!');
      queryClient.invalidateQueries({ queryKey: ['adminFacilities'] });
      navigate('/admin/facilities');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create facility');
    },
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addAmenity = () => {
    if (currentAmenity.trim() && !amenities.includes(currentAmenity.trim())) {
      setAmenities([...amenities, currentAmenity.trim()]);
      setCurrentAmenity('');
    }
  };

  const removeAmenity = (index) => {
    setAmenities(amenities.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (amenities.length === 0) {
      toast.error('Please add at least one amenity');
      return;
    }
    
    mutation.mutate({
      ...formData,
      pricePerHour: Number(formData.pricePerHour),
      capacity: Number(formData.capacity),
      amenities
    });
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-6 border-b border-border pb-4">
        <Link to="/admin/facilities" className="p-2 bg-slate-800 rounded hover:bg-slate-700 transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-3xl font-bold">Add New Facility</h1>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 max-w-4xl">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-2 gap-6 mb-6">
            <div className="form-group mb-0">
              <label className="form-label">Facility Name</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group mb-0">
              <label className="form-label">Sport Type</label>
              <select
                name="sportType"
                className="form-input"
                value={formData.sportType}
                onChange={handleChange}
              >
                {sportTypes.map(sport => (
                  <option key={sport} value={sport}>{sport}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-3 gap-6 mb-6">
            <div className="form-group mb-0">
              <label className="form-label">Price per Hour ($)</label>
              <input
                type="number"
                name="pricePerHour"
                className="form-input"
                min="0"
                step="0.01"
                value={formData.pricePerHour}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group mb-0">
              <label className="form-label">Capacity (Persons)</label>
              <input
                type="number"
                name="capacity"
                className="form-input"
                min="1"
                value={formData.capacity}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="form-group mb-0">
              <label className="form-label">Location (City, Area)</label>
              <input
                type="text"
                name="location"
                className="form-input"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group mb-6">
            <label className="form-label">Image URL</label>
            <input
              type="url"
              name="image"
              className="form-input"
              placeholder="https://images.unsplash.com/photo-..."
              value={formData.image}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group mb-6">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-input"
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
            ></textarea>
          </div>

          <div className="form-group mb-8">
            <label className="form-label">Amenities</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Air Conditioning, Parking, Showers..."
                value={currentAmenity}
                onChange={(e) => setCurrentAmenity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
              />
              <button 
                type="button" 
                className="btn-secondary whitespace-nowrap"
                onClick={addAmenity}
              >
                <Plus size={20} /> Add
              </button>
            </div>
            
            {amenities.length > 0 && (
              <div className="flex flex-wrap gap-2 p-4 bg-slate-800/50 rounded-lg border border-border">
                {amenities.map((amenity, index) => (
                  <span key={index} className="bg-primary/20 text-primary-light px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    {amenity}
                    <button type="button" onClick={() => removeAmenity(index)} className="hover:text-white">
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button 
              type="submit" 
              className="btn-primary py-3 px-8 text-lg"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? <span className="loader" style={{ width: '24px', height: '24px', borderWidth: '3px' }}></span> : <><Save size={20} /> Create Facility</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFacility;

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Image as ImageIcon, Save } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';

const Profile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [name, setName] = useState(user?.name || '');
  const [photoURL, setPhotoURL] = useState(user?.image || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.patch('/api/users/me', { name, image: photoURL });
      toast.success('Profile updated successfully');
      // Forcing reload to update the auth context user data
      window.location.reload(); 
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section" style={{ paddingTop: '2rem' }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-lg">
          <div className="bg-slate-800/80 p-8 text-center border-b border-border">
            <div className="relative inline-block mb-4">
              <img 
                src={photoURL || user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=6366f1&color=fff&size=128`} 
                alt="Profile" 
                className="w-32 h-32 rounded-full object-cover border-4 border-primary"
              />
            </div>
            <h1 className="text-3xl font-bold">{user?.name}</h1>
            <p className="text-muted flex items-center justify-center gap-2 mt-2">
              <Mail size={16} /> {user?.email}
            </p>
            <div className="mt-4">
              <span className="bg-primary/20 text-primary-light px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="p-8">
            <h3 className="text-xl font-semibold mb-6 border-b border-border pb-2">Update Profile</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '3rem' }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Profile Photo URL</label>
                <div style={{ position: 'relative' }}>
                  <ImageIcon size={20} style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="url"
                    className="form-input"
                    style={{ paddingLeft: '3rem' }}
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                    placeholder="https://example.com/your-photo.jpg"
                  />
                </div>
                <p className="text-xs text-muted mt-2">Leave blank to use an auto-generated avatar based on your name.</p>
              </div>

              <button 
                type="submit" 
                className="btn-primary w-full mt-4"
                disabled={loading || (name === user?.name && photoURL === (user?.image || ''))}
              >
                {loading ? <span className="loader" style={{ width: '20px', height: '20px', borderWidth: '3px' }}></span> : <><Save size={20} /> Save Changes</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

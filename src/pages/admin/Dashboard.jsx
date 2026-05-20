import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LayoutDashboard, Building, CalendarCheck, Users, TrendingUp, DollarSign } from 'lucide-react';
import api from '../../lib/axios';

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const res = await api.get('/api/admin/stats');
      return res.data;
    },
  });

  const location = useLocation();
  const isIndex = location.pathname === '/admin';

  return (
    <div className="dashboard-grid">
      <aside className="sidebar">
        <h2 className="text-xl font-bold font-heading mb-6 px-4">Admin Panel</h2>
        <nav className="sidebar-nav">
          <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={20} /> Dashboard Overview
          </NavLink>
          <NavLink to="/admin/facilities" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Building size={20} /> Manage Facilities
          </NavLink>
          <NavLink to="/admin/bookings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <CalendarCheck size={20} /> Manage Bookings
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Users size={20} /> Manage Users
          </NavLink>
        </nav>
      </aside>

      <main className="dashboard-content">
        {isIndex && (
          <>
            <h1 className="text-3xl font-bold mb-8">Dashboard Overview</h1>
            
            {isLoading ? (
              <div className="loader"></div>
            ) : (
              <>
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="flex items-center gap-3 text-primary-light mb-2">
                      <DollarSign size={24} />
                      <h3 className="font-semibold text-lg">Total Revenue</h3>
                    </div>
                    <p className="text-3xl font-bold">${stats?.totalRevenue.toFixed(2)}</p>
                  </div>
                  
                  <div className="stat-card">
                    <div className="flex items-center gap-3 text-secondary mb-2">
                      <CalendarCheck size={24} />
                      <h3 className="font-semibold text-lg">Confirmed Bookings</h3>
                    </div>
                    <p className="text-3xl font-bold">{stats?.confirmedBookings}</p>
                  </div>
                  
                  <div className="stat-card">
                    <div className="flex items-center gap-3 text-warning mb-2">
                      <TrendingUp size={24} />
                      <h3 className="font-semibold text-lg">Total Bookings</h3>
                    </div>
                    <p className="text-3xl font-bold">{stats?.totalBookings}</p>
                  </div>
                  
                  <div className="stat-card">
                    <div className="flex items-center gap-3 text-info mb-2">
                      <Building size={24} />
                      <h3 className="font-semibold text-lg">Facilities</h3>
                    </div>
                    <p className="text-3xl font-bold">{stats?.totalFacilities}</p>
                  </div>
                </div>

                <div className="grid grid-2 gap-6">
                  <div className="bg-card border border-border rounded-xl p-6">
                    <h3 className="text-xl font-bold mb-4 border-b border-border pb-2">Revenue by Month (Last 6 Months)</h3>
                    {stats?.monthlyData.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {stats.monthlyData.map((data, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                            <span className="font-medium">{new Date(data._id.year, data._id.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
                            <div className="flex gap-4">
                              <span className="text-muted">{data.count} bookings</span>
                              <span className="text-primary-light font-bold">${data.revenue.toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted text-center py-4">No recent booking data available.</p>
                    )}
                  </div>

                  <div className="bg-card border border-border rounded-xl p-6">
                    <h3 className="text-xl font-bold mb-4 border-b border-border pb-2">Bookings by Sport</h3>
                    {stats?.sportDistribution.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {stats.sportDistribution.map((sport, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                            <span className="font-medium">{sport._id}</span>
                            <span className="text-secondary font-bold">{sport.count} bookings</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted text-center py-4">No sport distribution data available.</p>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}
        
        <Outlet />
      </main>
    </div>
  );
};

export default Dashboard;

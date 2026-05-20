import { Link } from 'react-router-dom';
import { Globe, Share2, MessageCircle, Link2, MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-grid">
        {/* Brand */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span>⚡</span> Sport<span className="logo-accent">Nest</span>
          </Link>
          <p className="footer-tagline">
            Your premier destination for booking top-class sports facilities. Play more, worry less.
          </p>
          <div className="footer-socials">
            <a href="#" className="social-icon"><Globe size={18} /></a>
            <a href="#" className="social-icon"><Share2 size={18} /></a>
            <a href="#" className="social-icon"><MessageCircle size={18} /></a>
            <a href="#" className="social-icon"><Link2 size={18} /></a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-links">
          <h4 className="footer-heading">Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/facilities">Browse Facilities</Link></li>
            <li><Link to="/bookings">My Bookings</Link></li>
            <li><Link to="/profile">My Profile</Link></li>
          </ul>
        </div>

        {/* Sports */}
        <div className="footer-links">
          <h4 className="footer-heading">Sports</h4>
          <ul>
            <li><Link to="/facilities?sportType=Football">Football</Link></li>
            <li><Link to="/facilities?sportType=Cricket">Cricket</Link></li>
            <li><Link to="/facilities?sportType=Basketball">Basketball</Link></li>
            <li><Link to="/facilities?sportType=Tennis">Tennis</Link></li>
            <li><Link to="/facilities?sportType=Badminton">Badminton</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="footer-contact">
          <h4 className="footer-heading">Contact Us</h4>
          <ul>
            <li><MapPin size={16} /> Dhaka, Bangladesh</li>
            <li><Phone size={16} /> +880 1700-000000</li>
            <li><Mail size={16} /> info@sportnest.com</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} SportNest. All rights reserved.</p>
        <p>Built with ❤️ for Sports Lovers</p>
      </div>
    </footer>
  );
};

export default Footer;

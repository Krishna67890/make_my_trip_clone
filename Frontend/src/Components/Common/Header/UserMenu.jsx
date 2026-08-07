import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Settings, LogOut, Heart, Clock, HelpCircle } from 'lucide-react';
import { useUser } from '../../../Context/UserContext.jsx';
import './UserMenu.css';

const UserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useUser();

  const go = (path) => () => {
    setIsOpen(false);
    navigate(path);
  };

  if (!isAuthenticated) {
    return (
      <button className="user-trigger" onClick={go('/auth/login')}>
        <div className="user-avatar">
          <User size={20} />
        </div>
        <span className="user-name">Sign in</span>
      </button>
    );
  }

  const menuItems = [
    { label: 'My Bookings', icon: Clock, onClick: go('/my-trips/upcoming') },
    { label: 'Past Trips', icon: Heart, onClick: go('/my-trips/past') },
    { label: 'Wallet', icon: Settings, onClick: go('/my-trips/wallet') },
    { label: 'Help & Support', icon: HelpCircle, onClick: go('/contact') },
    {
      label: 'Sign Out',
      icon: LogOut,
      onClick: async () => {
        setIsOpen(false);
        await logout();
        navigate('/');
      },
    },
  ];

  return (
    <div className="user-menu-container" ref={menuRef}>
      <button className="user-trigger" onClick={() => setIsOpen(!isOpen)}>
        <div className="user-avatar">
          <User size={20} />
        </div>
        <span className="user-name">{user.name.split(' ')[0]}</span>
      </button>

      {isOpen && (
        <div className="user-dropdown">
          <div className="user-info">
            <div className="user-avatar-large">
              <User size={24} />
            </div>
            <div className="user-details">
              <h4>{user.name}</h4>
              <p>{user.email}</p>
              <div className="user-points">
                <span>🌟 {user.loyaltyPoints} Points</span>
              </div>
            </div>
          </div>

          <div className="dropdown-divider" />

          <div className="menu-items">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.label} className="menu-item" onClick={item.onClick}>
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;

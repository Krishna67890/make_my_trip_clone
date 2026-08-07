import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../Header/Navbar';
import SearchBar from '../Header/SearchBar';
import Footer from '../Footer/Footer';
import QuickLinks from '../Footer/QuickLinks';
import './Layout.css';

const MainLayout = ({ hideSearch = false }) => {
  const [activeTab, setActiveTab] = useState('flights');

  return (
    <div className="main-layout">
      <header className="layout-header">
        <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
        {!hideSearch && <SearchBar activeTab={activeTab} />}
      </header>

      <main className="layout-main">
        <Outlet />
      </main>

      <QuickLinks />
      <Footer />
    </div>
  );
};

export default MainLayout;
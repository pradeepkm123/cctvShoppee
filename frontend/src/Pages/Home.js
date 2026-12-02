import React from 'react';
import Navbar from '../Components/Navbar';
import Footer from '../Components/Footer';
import './Home.css';
import TrendingProducts from '../Components/TrendingProducts';
import FilterProduct from '../Components/FilterProduct';
import Clients from '../Components/Clients';
import Category from '../Components/Category';
import HomeBanner from '../Components/HomeBanner';
import ServicesProvider from '../Components/ServicesProvider';
import Shopnow from '../Components/Shopnow';

function Home() {
  return (
    <div style={{ backgroundColor: '#F1F3F6', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1, paddingBottom: '28px' }}>
        {/* Full-Width Hero Deals Carousel */}
        <HomeBanner />

        {/* Horizontal Scrolling Category Strip */}
        <Category />

        {/* Trending & Top Deals Shelf */}
        <TrendingProducts />

        {/* Dual Promo Banners */}
        <Shopnow />

        {/* Best of CCTV & Electronics Split Showcase */}
        <FilterProduct />

        {/* Service Guarantees */}
        <ServicesProvider />

        {/* Trusted Brands & Partners */}
        <Clients />
      </main>
      <Footer />
    </div>
  );
}

export default Home;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import TopBar from './components/TopBar';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ClientLogos from './components/ClientLogos';
import Solutions from './components/Solutions';
import Features from './components/Features';
import ExtraFeatures from './components/ExtraFeatures';
import Testimonials from './components/Testimonials';
import Portfolio from './components/Portfolio';
import AdminDashboard from './components/AdminDashboard';
import FloatingButton from './components/FloatingButton';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-brand selection:text-white">
      <TopBar />
      <Navbar />
      <main className="flex-grow">
        <section id="home"><Hero /></section>
        <ClientLogos />
        <section id="services"><Solutions /></section>
        <Features />
        <ExtraFeatures />
        <section id="testimonials"><Testimonials /></section>
        <section id="portfolio"><Portfolio /></section>
      </main>
      <Footer />
      <FloatingButton />
    </div>
  );
}

function Footer() {
  const [siteSettings, setSiteSettings] = React.useState<any>({
    siteTitle: "BroCodeid"
  });
  const [navbarSettings, setNavbarSettings] = React.useState<any>({
    logoIcon: "B",
    logoImage: null
  });

  React.useEffect(() => {
    const unsubscribeGeneral = onSnapshot(doc(db, 'settings', 'general'), (snapshot) => {
      if (snapshot.exists()) {
        setSiteSettings(snapshot.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/general'));

    const unsubscribeNavbar = onSnapshot(doc(db, 'settings', 'navbar'), (snapshot) => {
      if (snapshot.exists()) {
        setNavbarSettings(snapshot.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/navbar'));

    return () => {
      unsubscribeGeneral();
      unsubscribeNavbar();
    };
  }, []);

  const brandName = siteSettings.siteTitle?.split(' - ')[0] || "BroCodeid";

  return (
    <footer className="bg-brand-dark text-white py-16 px-4 md:px-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-brand w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
               {navbarSettings.logoImage ? (
                 <img src={navbarSettings.logoImage} alt="Logo" className="w-full h-full object-cover" />
               ) : (
                 <span className="text-white font-bold italic text-lg">{navbarSettings.logoIcon || 'B'}</span>
               )}
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white italic">{brandName}</span>
          </div>
          <p className="text-white/60 max-w-md leading-relaxed mb-6">
             Layanan jasa pembuatan website profesional, toko online, website perusahaan, dan landing page dengan desain modern serta SEO friendly untuk pertumbuhan bisnis Anda.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold mb-6 text-lg">Layanan</h4>
          <ul className="space-y-3 text-white/50">
            <li><a href="#services" className="hover:text-white transition-colors">Website Perusahaan</a></li>
            <li><a href="#services" className="hover:text-white transition-colors">Toko Online</a></li>
            <li><a href="#portfolio" className="hover:text-white transition-colors">Landing Page</a></li>
            <li><a href="#home" className="hover:text-white transition-colors">Maintenance</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-bold mb-6 text-lg">Support</h4>
          <ul className="space-y-3 text-white/50">
            <li><a href="#" className="hover:text-white transition-colors">Hubungi Kami</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Syarat & Ketentuan</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-white/30 text-sm">
        <p>© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
        <Link to="/admin" className="hover:text-white/50 transition-colors opacity-20 hover:opacity-100">Admin Panel</Link>
      </div>
    </footer>
  );
}

export default function App() {
  React.useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'general'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.siteTitle) {
          document.title = data.siteTitle;
        }
        if (data.favicon) {
          let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.getElementsByTagName('head')[0].appendChild(link);
          }
          link.href = data.favicon;
        }
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/general'));

    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}


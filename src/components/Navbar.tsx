import { Menu, MessageSquare } from 'lucide-react';
import React from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function Navbar() {
  const [contactInfo, setContactInfo] = React.useState({
    whatsapp: "+62 822-2440-2025",
  });

  const [navbarSettings, setNavbarSettings] = React.useState({
    logoText: "BroCodeid",
    logoIcon: "B",
    logoImage: null,
    ctaText: "Konsultasi",
    ctaLink: "#"
  });

  const [siteTitle, setSiteTitle] = React.useState("");

  React.useEffect(() => {
    const unsubscribeContact = onSnapshot(doc(db, 'settings', 'contact'), (doc) => {
      if (doc.exists()) {
        setContactInfo(prev => ({ ...prev, ...doc.data() }));
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/contact'));

    const unsubscribeNavbar = onSnapshot(doc(db, 'settings', 'navbar'), (doc) => {
      if (doc.exists()) {
        setNavbarSettings(doc.data() as any);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/navbar'));

    const unsubscribeGeneral = onSnapshot(doc(db, 'settings', 'general'), (doc) => {
      if (doc.exists()) {
        setSiteTitle(doc.data().siteTitle || "");
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/general'));

    return () => {
      unsubscribeContact();
      unsubscribeNavbar();
      unsubscribeGeneral();
    };
  }, []);

  const whatsappLink = `https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <nav className="bg-white border-b border-gray-100 py-4 px-4 md:px-8 flex justify-between items-center sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5">
          <div className="bg-brand w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
             {navbarSettings.logoImage ? (
               <img src={navbarSettings.logoImage} alt="Logo" className="w-full h-full object-cover" />
             ) : (
               <span className="text-white font-bold italic text-lg">{navbarSettings.logoIcon || 'B'}</span>
             )}
          </div>
          <span className="text-xl font-extrabold tracking-tight text-brand italic">{navbarSettings.logoText}</span>
        </div>
      </div>
      
      <div className="hidden lg:flex items-center gap-8 font-semibold text-gray-700">
        <a href="#home" className="hover:text-brand transition-colors">Home</a>
        <a href="#services" className="hover:text-brand transition-colors">Services</a>
        <a href="#portfolio" className="hover:text-brand transition-colors">Portfolio</a>
        <a href="#testimonials" className="hover:text-brand transition-colors">Testimonials</a>
      </div>

      <div className="flex items-center gap-4">
        <button className="lg:hidden p-2 hover:bg-gray-100 rounded-md">
          <Menu size={24} />
        </button>
        <a 
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="hidden md:flex bg-brand hover:bg-brand-dark text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-brand/20 active:scale-95 items-center gap-2"
        >
           <MessageSquare size={18} />
           {navbarSettings.ctaText}
        </a>
      </div>
    </nav>
  );
}

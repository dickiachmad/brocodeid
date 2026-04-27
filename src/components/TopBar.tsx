import { Phone, Mail, Instagram, Facebook, MessageCircle } from 'lucide-react';
import React from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function TopBar() {
  const [contactInfo, setContactInfo] = React.useState({
    whatsapp: "+62 822-2440-2025",
    email: "info@brocode.id",
    instagram: "@_brocode.id",
    facebook: "BroCodeid Official",
  });

  React.useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'contact'), (doc) => {
      if (doc.exists()) {
        setContactInfo(doc.data() as any);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/contact'));
    return () => unsubscribe();
  }, []);

  const whatsappLink = `https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <div className="bg-linear-to-r from-brand to-brand-cyan text-white py-2 px-4 md:px-8 flex justify-between items-center text-xs md:text-sm font-medium">
      <div className="flex items-center gap-4">
        <a href={whatsappLink} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-white/80 transition-colors">
          <Phone size={14} />
          <span>{contactInfo.whatsapp}</span>
        </a>
        <div className="hidden sm:block h-3 w-px bg-white/30" />
        <a href={`mailto:${contactInfo.email}`} className="hidden sm:flex items-center gap-1.5 hover:text-white/80 transition-colors">
          <Mail size={14} />
          <span>{contactInfo.email}</span>
        </a>
      </div>
      <div className="flex items-center gap-3">
        <a href="#" className="hover:text-white/80 transition-colors">
          <Instagram size={16} />
        </a>
        <a href={whatsappLink} target="_blank" rel="noreferrer" className="hover:text-white/80 transition-colors">
          <MessageCircle size={16} />
        </a>
        <a href="#" className="hover:text-white/80 transition-colors">
          <Facebook size={16} />
        </a>
      </div>
    </div>
  );
}


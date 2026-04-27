import { MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function FloatingButton() {
  const [config, setConfig] = React.useState({
    text: "Hubungi Tim Kami",
    avatarUrl: "https://i.pravatar.cc/100?img=33",
    whatsappNumber: "6282224402025"
  });

  React.useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'floatingButton'), (doc) => {
      if (doc.exists()) {
        setConfig(doc.data() as any);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/floatingButton'));
    return () => unsubscribe();
  }, []);

  return (
    <motion.button 
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      onClick={() => {
        const val = config.whatsappNumber;
        if (val.startsWith('http')) {
          window.open(val, '_blank');
        } else {
          window.open(`https://wa.me/${val.replace(/[^0-9]/g, '')}`, '_blank');
        }
      }}
      className="fixed bottom-8 right-8 z-[100] flex items-center gap-3 bg-linear-to-r from-brand to-brand-cyan text-white pl-4 pr-1.5 py-1.5 rounded-full shadow-2xl hover:scale-105 transition-transform group font-bold"
    >
      <span className="text-xs uppercase tracking-widest px-2">{config.text}</span>
      <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white/20">
         <img src={config.avatarUrl || null} alt="Consultant" className="w-full h-full object-cover" />
         <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-brand rounded-full" />
      </div>
    </motion.button>
  );
}

import React from 'react';
import { Quote, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { doc, onSnapshot, collection } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';

export default function Testimonials() {
  const [settings, setSettings] = React.useState({
    heading: "Kata Mereka",
    highlight: "Tentang BroCodeid"
  });
  
  const [stats, setStats] = React.useState({
    prefix: "Lebih Dari",
    value: "2000 +",
    description: "Website Dari Berbagai Industri Telah Diselesaikan"
  });

  const [testimonials, setTestimonials] = React.useState<any[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, 'settings', 'testimonials'), (doc) => {
      if (doc.exists()) setSettings(doc.data() as any);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/testimonials'));

    const unsubStats = onSnapshot(doc(db, 'settings', 'stats'), (doc) => {
      if (doc.exists()) setStats(doc.data() as any);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/stats'));

    const unsubTestimonials = onSnapshot(collection(db, 'testimonials'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTestimonials(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'testimonials'));

    return () => {
      unsubSettings();
      unsubStats();
      unsubTestimonials();
    };
  }, []);

  const next = () => setActiveIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () => setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  if (testimonials.length === 0) return null;

  const current = testimonials[activeIndex];

  return (
    <section className="py-24 bg-slate-50 px-4 md:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-center text-3xl md:text-5xl font-black text-gray-900 mb-16 tracking-tight">
          {settings.heading} <span className="bg-linear-to-r from-brand to-brand-cyan bg-clip-text text-transparent">{settings.highlight}</span>
        </h2>
        
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white p-8 md:p-12 rounded-[40px] shadow-sm relative flex flex-col justify-center min-h-[450px]">
            <Quote className="text-brand/5 absolute top-8 right-8" size={120} />
            
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="relative z-10"
              >
                <p className="text-xl md:text-2xl text-gray-700 italic leading-relaxed mb-10 font-bold">
                  "{current.text}"
                </p>
                
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden ring-4 ring-brand/10 shadow-sm">
                     <img src={current.clientAvatar} alt={current.clientName} className="w-full h-full object-cover" />
                  </div>
                  <div>
                     <div className="flex items-center gap-2">
                        <h4 className="font-black text-gray-900 text-lg uppercase tracking-tight">{current.clientName}</h4>
                        {current.isVerified && <CheckCircle size={18} className="text-brand fill-brand/10" />}
                     </div>
                     <p className="text-xs text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Client Verified</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            
            <div className="flex gap-4 mt-12">
               <button 
                 onClick={prev}
                 className="p-4 border border-gray-100 rounded-2xl hover:bg-brand hover:text-white hover:border-brand transition-all shadow-sm active:scale-90"
               >
                 <ChevronLeft size={24} />
               </button>
               <button 
                 onClick={next}
                 className="p-4 border border-gray-100 rounded-2xl hover:bg-brand hover:text-white hover:border-brand transition-all shadow-sm active:scale-90"
               >
                 <ChevronRight size={24} />
               </button>
            </div>

            <div className="flex gap-2.5 mt-10 justify-center lg:justify-start">
               {testimonials.map((_, i) => (
                 <button 
                    key={i} 
                    onClick={() => setActiveIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${i === activeIndex ? 'w-8 bg-brand' : 'w-2 bg-slate-200'}`} 
                 />
               ))}
            </div>
          </div>
          
          <div className="lg:col-span-5 bg-linear-to-br from-brand to-brand-cyan rounded-[40px] p-8 md:p-14 flex flex-col justify-center text-white relative overflow-hidden shadow-2xl shadow-brand/30">
             <div className="relative z-10 transition-all duration-700">
                <p className="text-lg font-black uppercase tracking-[0.2em] opacity-60 mb-2">{stats.prefix}</p>
                <p className="text-7xl md:text-8xl font-black mb-8 tracking-tighter italic">
                  {stats.value}
                </p>
                <div className="w-20 h-2 bg-white rounded-full mb-10 shadow-lg" />
                <p className="text-2xl md:text-3xl font-black leading-tight">
                  {stats.description}
                </p>
             </div>
             
             {/* Abstract decor */}
             <div className="absolute -bottom-16 -right-16 w-64 h-64 border-[32px] border-white/5 rounded-full" />
             <div className="absolute top-10 right-10 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
}

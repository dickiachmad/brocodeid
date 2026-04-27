import { CheckCircle2, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function Hero() {
  const [heroContent, setHeroContent] = React.useState({
    preTitle: "JASA PEMBUATAN WEBSITE NO #1",
    prefix: "Bukan",
    highlight: "Desain Website",
    suffix: "Biasa",
    values: [
      "Website Custom, Bukan Template",
      "Kinerja Website Yang Optimal",
      "Halaman 1 Google",
      "Dukungan Teknis Yang Handal"
    ]
  });

  const [visualSettings, setVisualSettings] = React.useState({
    heroImage: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=800",
    warrantyTitle: "GARANSI",
    warrantyDesc: "Garansi Selamanya",
    supportTitle: "Customer Support",
    supportRating: "5.0",
    floatingPrimary: "Desain Premium",
    floatingSecondary: "Buat Websitemu Berkelas"
  });

  const [heroButtons, setHeroButtons] = React.useState({
    primaryText: "Konsultasi Gratis",
    primaryLink: "#",
    secondaryText: "Portofolio Kami",
    secondaryLink: "#"
  });

  React.useEffect(() => {
    const unsubHero = onSnapshot(doc(db, 'settings', 'hero'), (doc) => {
      if (doc.exists()) setHeroContent(doc.data() as any);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/hero'));

    const unsubVisuals = onSnapshot(doc(db, 'settings', 'visuals'), (doc) => {
      if (doc.exists()) setVisualSettings(doc.data() as any);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/visuals'));

    const unsubButtons = onSnapshot(doc(db, 'settings', 'heroButtons'), (doc) => {
      if (doc.exists()) setHeroButtons(doc.data() as any);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/heroButtons'));

    return () => {
      unsubHero();
      unsubVisuals();
      unsubButtons();
    };
  }, []);

  return (
    <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32 px-4 md:px-8">
      {/* Background Decors */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand/5 -z-10 rounded-l-[100px] hidden lg:block" />
      
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-brand font-bold uppercase tracking-wider mb-4 block">{heroContent.preTitle}</span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-[1.1] mb-8">
            {heroContent.prefix} <span className="text-brand italic underline decoration-brand/20 decoration-8 underline-offset-4">{heroContent.highlight}</span> {heroContent.suffix}
          </h1>
          
          <ul className="space-y-4 mb-10">
            {heroContent.values.map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                <CheckCircle2 className="text-green-500 shrink-0" size={20} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={() => {
                if (heroButtons.primaryLink.startsWith('http')) {
                  window.open(heroButtons.primaryLink, '_blank');
                } else if (heroButtons.primaryLink.startsWith('62')) {
                   window.open(`https://wa.me/${heroButtons.primaryLink}`, '_blank');
                } else {
                  document.querySelector(heroButtons.primaryLink)?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
              className="bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 transition-all shadow-xl shadow-brand/20 active:scale-95 group"
            >
              <MessageCircle size={20} className="group-hover:rotate-12 transition-transform" />
              {heroButtons.primaryText}
            </button>
            <button 
              onClick={() => {
                if (heroButtons.secondaryLink.startsWith('#')) {
                  document.querySelector(heroButtons.secondaryLink)?.scrollIntoView({ behavior: 'smooth' });
                } else {
                   window.open(heroButtons.secondaryLink, '_blank');
                }
              }}
              className="border-2 border-brand text-brand hover:bg-brand hover:text-white px-8 py-4 rounded-xl font-bold transition-all active:scale-95"
            >
              {heroButtons.secondaryText}
            </button>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="relative z-10 w-full aspect-square rounded-[60px] bg-linear-to-br from-brand to-brand-cyan overflow-hidden shadow-2xl">
             <img 
               src={visualSettings.heroImage || null} 
               alt="Professional Representative" 
               className="w-full h-full object-cover object-top"
             />
          </div>
          
          {/* Floating Badges */}
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-6 -left-6 z-20 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3"
          >
            <div className="bg-brand/10 p-2 rounded-lg">
              <CheckCircle2 className="text-brand" size={24} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 leading-none">{visualSettings.warrantyTitle}</p>
              <p className="text-sm font-bold text-gray-800">{visualSettings.warrantyDesc}</p>
            </div>
          </motion.div>
          
          <motion.div 
             animate={{ y: [0, 10, 0] }}
             transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
             className="absolute bottom-10 -left-10 z-20 bg-white p-4 rounded-2xl shadow-xl flex items-center gap-3"
          >
            <div className="flex -space-x-2">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                   <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" />
                </div>
              ))}
            </div>
            <div>
               <p className="text-sm font-bold text-gray-800">{visualSettings.supportTitle}</p>
               <div className="flex text-yellow-400">
                  {"".padStart(Math.floor(parseFloat(visualSettings.supportRating)), "★").padEnd(5, "☆").split('').map((s, i) => <span key={i}>{s}</span>)}
               </div>
            </div>
          </motion.div>

          <motion.div 
            animate={{ x: [0, 10, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-6 -right-6 z-20 bg-linear-to-r from-brand to-brand-cyan text-white p-4 rounded-2xl shadow-xl"
          >
            <p className="text-sm font-bold">{visualSettings.floatingPrimary}</p>
            <p className="text-[10px] opacity-80">{visualSettings.floatingSecondary}</p>
          </motion.div>
          
          {/* Background Shape */}
          <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand/5 rounded-full blur-3xl opacity-30" />
        </motion.div>
      </div>
    </section>
  );
}

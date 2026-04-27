import { MapPin, ChevronsRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

export default function Portfolio() {
  const [portfolioItems, setPortfolioItems] = React.useState<any[]>([]);

  React.useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'portfolio'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPortfolioItems(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'portfolio'));
    return () => unsubscribe();
  }, []);

  const showSlider = portfolioItems.length > 4;

  const PortfolioCard = ({ item, index }: { item: any, index: number }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="group bg-white rounded-xl overflow-hidden shadow-lg border border-slate-100 flex flex-col h-full mb-12"
    >
      {/* Top Section - White with Laptop */}
      <div className="p-8 pb-4 bg-white flex items-center justify-center min-h-[200px]">
        <div className="relative w-full max-w-[200px] filter drop-shadow-2xl">
          {/* Laptop Mockup */}
          <div className="bg-slate-800 rounded-lg p-1.5 aspect-[16/10] overflow-hidden border-2 border-slate-700">
             <img src={item.image || null} alt={item.name} className="w-full h-full object-cover rounded-sm group-hover:scale-105 transition-transform duration-500" />
          </div>
          <div className="mt-[-2px] h-2 w-full bg-slate-700 rounded-b-xl mx-auto shadow-sm" />
        </div>
      </div>

      {/* Location Badge - Floating */}
      <div className="relative flex justify-center -mb-4 z-10">
        <div className="bg-brand text-white px-4 py-1.5 rounded-md text-[10px] font-bold flex items-center gap-1.5 shadow-lg uppercase tracking-wider">
           <MapPin size={12} className="fill-white/20" />
           {item.location}
        </div>
      </div>

      {/* Bottom Section - Gray */}
      <div className="bg-[#F3F4F6] p-8 pt-10 flex flex-col items-center justify-between flex-grow text-center">
        <h3 className="text-base font-extrabold text-slate-800 mb-6 leading-tight min-h-[2.5rem] flex items-center">
          {item.name}
        </h3>
        
        <a 
          href={item.websiteUrl || '#'} 
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-6 rounded-full border border-brand text-brand font-bold text-xs flex items-center justify-center gap-2 hover:bg-brand hover:text-white transition-all active:scale-95 bg-white/30"
        >
          <ChevronsRight size={16} />
          Kunjungi
        </a>
      </div>
    </motion.div>
  );

  return (
    <section id="portfolio" className="py-24 bg-white px-4 md:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 relative">
          <h2 className="text-4xl font-black text-brand mb-4 uppercase tracking-tight">Our Selected Work</h2>
          <div className="w-24 h-1.5 bg-brand mx-auto rounded-full" />
          
          {showSlider && (
            <div className="hidden md:flex absolute right-0 bottom-0 gap-2">
              <button className="swiper-prev-btn p-2 rounded-full border-2 border-brand/20 text-brand hover:bg-brand hover:text-white transition-all active:scale-90 cursor-pointer">
                <ChevronLeft size={20} />
              </button>
              <button className="swiper-next-btn p-2 rounded-full border-2 border-brand/20 text-brand hover:bg-brand hover:text-white transition-all active:scale-90 cursor-pointer">
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {showSlider ? (
          <div className="pb-12">
            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              spaceBetween={24}
              slidesPerView={1}
              navigation={{
                prevEl: '.swiper-prev-btn',
                nextEl: '.swiper-next-btn',
              }}
              pagination={{ clickable: true, dynamicBullets: true }}
              autoplay={{ delay: 3000, disableOnInteraction: false }}
              breakpoints={{
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
                1280: { slidesPerView: 4 }
              }}
              className="portfolio-swiper !overflow-visible"
            >
              {portfolioItems.map((item, index) => (
                <SwiperSlide key={item.id} className="h-auto">
                  <PortfolioCard item={item} index={index} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {portfolioItems.map((item, index) => (
              <PortfolioCard key={item.id} item={item} index={index} />
            ))}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .portfolio-swiper .swiper-pagination-bullet-active {
          background: #003366 !important;
        }
        .portfolio-swiper .swiper-pagination {
          bottom: 0 !important;
        }
      `}} />
    </section>
  );
}

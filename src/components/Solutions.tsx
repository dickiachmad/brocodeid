import React from 'react';
import { ShoppingCart, Laptop, Users, MessageCircle, Zap, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { collection, onSnapshot, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const iconNameMap: any = {
  "ShoppingCart": <ShoppingCart className="text-orange-500" size={24} />,
  "Laptop": <Laptop className="text-orange-500" size={24} />,
  "Users": <Users className="text-orange-500" size={24} />,
  "Zap": <Zap className="text-orange-500" size={24} />,
};

export default function Solutions() {
  const [items, setItems] = React.useState<any[]>([]);
  const [settings, setSettings] = React.useState<any>({
    heading: "Solusi Transformasi Ke Bisnis Digital",
    highlight: "Dengan Website Profesional",
    waText: "Hubungi Kami"
  });

  React.useEffect(() => {
    const unsubscribeList = onSnapshot(collection(db, 'solutions'), (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (docs.length > 0) {
        setItems(docs);
      } else {
        setItems([
          {
            iconName: "ShoppingCart",
            text: "Solusi Meningkatkan Penjualan Yang Optimal Dengan Website"
          },
          {
            iconName: "Laptop",
            text: "Setiap Website Yang Kami Buat Adalah Hasil Karya Unik Yang Disesuaikan Dengan Kebutuhan Dan Visi Bisnis Anda"
          },
          {
            iconName: "Users",
            text: "Solusi Website Profesional Dengan Harga Terjangkau"
          }
        ]);
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'solutions'));

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'solutions'), (snapshot) => {
      if (snapshot.exists()) {
        setSettings(snapshot.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/solutions'));

    return () => {
      unsubscribeList();
      unsubscribeSettings();
    };
  }, []);

  return (
    <section className="py-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto bg-linear-to-br from-brand via-brand to-brand-cyan rounded-[40px] md:rounded-[60px] p-8 md:p-16 overflow-hidden relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-8">
              {settings.heading} <span className="text-white/80">{settings.highlight}</span>
            </h2>
            
            <div className="space-y-6 mb-10">
              {items.map((item, i) => (
                <div key={item.id || i} className="flex gap-4 items-start">
                  <div className="bg-white p-3 rounded-xl shrink-0 shadow-lg">
                    {iconNameMap[item.iconName] || <CheckCircle className="text-orange-500" size={24} />}
                  </div>
                  <p className="text-white/90 font-medium leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
            
            <button className="bg-transparent border-2 border-white/30 text-white hover:bg-white hover:text-brand px-8 py-3 rounded-full font-bold transition-all flex items-center gap-2 active:scale-95">
              <MessageCircle size={20} />
              {settings.waText}
            </button>
          </div>
          
          <div className="relative hidden lg:flex justify-center items-center">
            {/* Network Illustration Mockup */}
            <div className="w-[400px] h-[400px] border-2 border-white/10 rounded-full flex items-center justify-center relative">
               <div className="w-[250px] h-[250px] border-2 border-white/20 rounded-full flex items-center justify-center">
                  <div className="bg-white/10 backdrop-blur-md w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl">
                     <span className="text-white font-bold text-4xl italic">S</span>
                  </div>
               </div>
               
               {/* Orbits */}
               {[
                 {pos: "top-0 left-1/2 -translate-x-1/2", icon: <ShoppingCart size={16}/>},
                 {pos: "bottom-0 left-1/2 -translate-x-1/2", icon: <Laptop size={16}/>},
                 {pos: "left-0 top-1/2 -translate-y-1/2", icon: <Users size={16}/>},
                 {pos: "right-0 top-1/2 -translate-y-1/2", icon: <MessageCircle size={16}/>}
               ].map((o, i) => (
                 <div key={i} className={`absolute ${o.pos} bg-orange-500 text-white p-3 rounded-xl shadow-lg transform hover:scale-110 transition-transform`}>
                    {o.icon}
                 </div>
               ))}
            </div>
          </div>
        </div>
        
        {/* Background Decorative Blurs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white opacity-5 blur-[100px] rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-brand opacity-20 blur-[100px] rounded-full" />
      </div>
    </section>
  );
}

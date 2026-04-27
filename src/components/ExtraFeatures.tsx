import React from 'react';
import { Layout, Mail, ShieldCheck, Star, Smartphone, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { collection, onSnapshot, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const iconNameMap: any = {
  "Layout": <Layout className="text-white" size={24} />,
  "Mail": <Mail className="text-white" size={24} />,
  "ShieldCheck": <ShieldCheck className="text-white" size={24} />,
  "Star": <Star className="text-white" size={24} />,
  "Smartphone": <Smartphone className="text-white" size={24} />,
};

export default function ExtraFeatures() {
  const [items, setItems] = React.useState<any[]>([]);
  const [settings, setSettings] = React.useState<any>({
    heading: "Fitur Unggulan",
    highlight: "Yang Anda Dapatkan",
    desktopImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800",
    mobileImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=400"
  });

  React.useEffect(() => {
    const unsubscribeList = onSnapshot(collection(db, 'extraFeatures'), (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (docs.length > 0) {
        setItems(docs);
      } else {
        setItems([
          {
            iconName: "Layout",
            title: "Gratis Domain & Hosting",
            desc: "Semua Paket Jasa Pembuatan Website Yang Kami Berikan Sudah Gratis Domain & Hosting"
          },
          {
            iconName: "Mail",
            title: "Gratis Email Bisnis",
            desc: "Setiap Paket Website Mendapatkan Gratis Email Bisnis Custom (marketing@domainanda.com)"
          },
          {
            iconName: "ShieldCheck",
            title: "Gratis Maintenance & Garansi",
            desc: "Jangan Khawatir, Pesan Website Di BroCodeid Mendapatkan Garansi dan Maintenance"
          }
        ]);
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'extraFeatures'));

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'extraFeatures'), (snapshot) => {
      if (snapshot.exists()) {
        setSettings(snapshot.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/extraFeatures'));

    return () => {
      unsubscribeList();
      unsubscribeSettings();
    };
  }, []);

  return (
    <section className="py-24 px-4 md:px-8 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <div className="relative order-2 lg:order-1">
           {/* Mockup Display */}
           <div className="relative z-10 grid grid-cols-12 gap-4">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="col-span-8 rounded-3xl overflow-hidden shadow-2xl border-4 border-gray-100"
              >
                 <img src={settings.desktopImage} alt="Website Desktop" className="w-full" />
              </motion.div>
              <motion.div 
                 initial={{ opacity: 0, scale: 0.8 }}
                 whileInView={{ opacity: 1, scale: 1 }}
                 viewport={{ once: true }}
                 transition={{ delay: 0.2 }}
                 className="col-span-4 rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-100 self-end mb-[-20px]"
              >
                 <img src={settings.mobileImage} alt="Website Mobile" className="w-full" />
              </motion.div>
           </div>
           
           <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-brand/5 rounded-full blur-[80px]" />
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-4 leading-tight">
            {settings.heading} <span className="bg-linear-to-r from-brand to-brand-cyan bg-clip-text text-transparent">{settings.highlight}</span>
          </h2>
          <div className="w-20 h-1.5 bg-brand rounded-full mb-10" />
          
          <div className="space-y-8">
            {items.map((item, i) => (
              <div key={item.id || i} className="flex gap-6 group">
                <div className="bg-linear-to-br from-brand to-brand-cyan w-14 h-14 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-brand/20 group-hover:scale-110 transition-transform">
                  {iconNameMap[item.iconName] || <CheckCircle className="text-white" size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed text-sm md:text-base">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

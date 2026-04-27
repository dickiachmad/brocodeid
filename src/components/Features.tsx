import React from 'react';
import { Layout, Users, Server, Search, Layers, Smartphone, CheckCircle, ListTodo } from 'lucide-react';
import { collection, onSnapshot, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const iconNameMap: any = {
  "Layout": <Layout className="text-white" size={24} />,
  "Users": <Users className="text-white" size={24} />,
  "Server": <Server className="text-white" size={24} />,
  "Search": <Search className="text-white" size={24} />,
  "Layers": <Layers className="text-white" size={24} />,
  "Smartphone": <Smartphone className="text-white" size={24} />,
};

export default function Features() {
  const [advantages, setAdvantages] = React.useState<any[]>([]);
  const [settings, setSettings] = React.useState<any>({
    heading: "Keunggulan Memilih",
    highlight: "Jasa Pembuatan Website",
    suffix: "BroCodeid"
  });

  React.useEffect(() => {
    const unsubscribeList = onSnapshot(collection(db, 'advantages'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (items.length > 0) {
        setAdvantages(items);
      } else {
        // Default data if none in DB
        setAdvantages([
          { iconName: "Layout", title: "Desain Premium", desc: "Desain Website Premium, Sehingga Membenamkan Pengunjung Dalam Perjalanan Visual Tentang Apa Yang Membuat Merek Anda Menonjol" },
          { iconName: "Layers", title: "User Friendly", desc: "Selain Merancang Desain Yang Baik, setiap website yang kami Buat meningkatkan pengalaman pengguna saat berada di website tersebut" },
          { iconName: "Server", title: "Server Terbaik", desc: "Jangan Khawatir Website Anda Tidak Bisa Diakses, Server Yang Kami Gunakan Di dukung Dengan Teknologi Terbaik dan Teknisi Yang Handal" },
          { iconName: "Search", title: "Seo Friendly", desc: "Setiap Website Yang Kami Buat Mengikuti SEO (Search Enggine Optimizer) Sehingga Website Ramah di berbagai Search Enggine (Mesin Pencari)" },
          { iconName: "Layers", title: "500 Pilihan Template", desc: "Mau Buat Website, Bingung Tampilan Website Seperti Apa ? Jangan Khawatir ! Kami Menyediakan Referensi desain website Premium dengan tampilan elegan" },
          { iconName: "Smartphone", title: "Mobile Friendly", desc: "Setiap Website Yang Kami Rancang, sudah di optimasi agar tampilan menyesuaikan dengan tampilan mobile dan Menyesuaikan Perangkat Yang Digunakan" }
        ]);
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'advantages'));

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'advantages'), (snapshot) => {
      if (snapshot.exists()) {
        setSettings(snapshot.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'settings/advantages'));

    return () => {
      unsubscribeList();
      unsubscribeSettings();
    };
  }, []);

  return (
    <section className="py-24 bg-slate-50 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-center text-3xl md:text-4xl font-extrabold text-gray-800 mb-16 leading-snug">
          {settings.heading} <span className="bg-linear-to-r from-brand to-brand-cyan bg-clip-text text-transparent">{settings.highlight}</span> {settings.suffix}
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {advantages.map((f, i) => (
            <div key={i} className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group border border-transparent hover:border-brand/10">
              <div className="bg-linear-to-br from-brand to-brand-cyan w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform">
                {iconNameMap[f.iconName] || <CheckCircle className="text-white" size={24} />}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{f.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

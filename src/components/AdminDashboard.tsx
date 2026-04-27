import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Search, 
  Bell, 
  Menu,
  TrendingUp,
  MoreVertical,
  Plus,
  ChevronRight,
  Filter,
  Globe,
  Phone,
  Image as ImageIcon,
  MapPin,
  ExternalLink,
  Trash2,
  CheckCircle,
  MousePointer2,
  ListTodo,
  Quote,
  Server,
  Layers,
  Smartphone,
  Mail,
  ShieldCheck,
  Star,
  Layout,
  Zap,
  ShoppingCart,
  Laptop
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, User } from 'firebase/auth';
import { compressImage } from '../lib/imageUtils';

const data = [
  { name: 'Mon', leads: 40, revenue: 2400 },
  { name: 'Tue', leads: 30, revenue: 1398 },
  { name: 'Wed', leads: 20, revenue: 9800 },
  { name: 'Thu', leads: 27, revenue: 3908 },
  { name: 'Fri', leads: 18, revenue: 4800 },
  { name: 'Sat', leads: 23, revenue: 3800 },
  { name: 'Sun', leads: 34, revenue: 4300 },
];

const stats = [
  { label: 'Total Projects', value: '254', icon: <Briefcase size={20} />, color: 'bg-brand', trend: '+12%' },
  { label: 'Active Leads', value: '42', icon: <MessageSquare size={20} />, color: 'bg-orange-500', trend: '+5%' },
  { label: 'Total Revenue', value: 'Rp 1.2M', icon: <TrendingUp size={20} />, color: 'bg-green-500', trend: '+18%' },
  { label: 'Website Visitors', value: '12.5k', icon: <Users size={20} />, color: 'bg-purple-500', trend: '+24%' },
];

const recentLeads = [
  { id: 1, name: 'Budi Santoso', company: 'IndoFood Corp', type: 'E-commerce', status: 'New', date: '2024-03-24' },
  { id: 2, name: 'Ani Wijaya', company: 'Beauty Glow', type: 'Landing Page', status: 'In Progress', date: '2024-03-23' },
  { id: 3, name: 'Dedi Kurniawan', company: 'Mega Trans', type: 'Company Profile', status: 'Completed', date: '2024-03-22' },
  { id: 4, name: 'Siti Aminah', company: 'Kopi Kenangan', type: 'Custom Web', status: 'Draft', date: '2024-03-21' },
];

const projects = [
  { id: 1, name: 'E-commerce Website', client: 'Budi Santoso', budget: 'Rp 15M', progress: 75, status: 'Active' },
  { id: 2, name: 'Company Profile', client: 'Dedi Kurniawan', budget: 'Rp 5M', progress: 100, status: 'Completed' },
  { id: 3, name: 'Landing Page', client: 'Ani Wijaya', budget: 'Rp 3M', progress: 30, status: 'Active' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState('Dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);

  const [leadsList, setLeadsList] = React.useState([
    { id: 1, name: "Budi Santoso", email: "budi@example.com", phone: "+62 812-3456-7890", service: "Website Perusahaan", status: "New", date: "2024-04-25" },
    { id: 2, name: "Siti Aminah", email: "siti@gmail.com", phone: "+62 877-1122-3344", service: "E-Commerce", status: "Contacted", date: "2024-04-24" },
    { id: 3, name: "Rizky Pratama", email: "rizky@corp.id", phone: "+62 821-9988-7766", service: "Landing Page", status: "Converted", date: "2024-04-23" },
    { id: 4, name: "Dewi Lestari", email: "dewi@lestaridigital.id", phone: "+62 856-4433-2211", service: "Custom App", status: "New", date: "2024-04-22" },
  ]);
  const [clientsList, setClientsList] = React.useState([
    { id: 1, name: "PT. Maju Mundur", contact: "Andi", projects: 3, totalSpend: "Rp 45.000.000", status: "Active" },
    { id: 2, name: "Global Tech Solutions", contact: "Sarah", projects: 1, totalSpend: "Rp 12.500.000", status: "Active" },
    { id: 3, name: "Warung Berkah", contact: "Pak Haji", projects: 2, totalSpend: "Rp 8.000.000", status: "Completed" },
  ]);
  const [selectedClientForHistory, setSelectedClientForHistory] = React.useState<any>(null);
  const [isPortfolioModalOpen, setIsPortfolioModalOpen] = React.useState(false);
  const [editingPortfolio, setEditingPortfolio] = React.useState<any>(null);
  const [tempImagePreview, setTempImagePreview] = React.useState<string | null>(null);

  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loginError, setLoginError] = React.useState('');

  // Auth Protection
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError('');
    try {
      if (!username || !password) {
        setLoginError('Harap isi username dan password.');
        return;
      }
      
      // Convert username to a virtual email format for Firebase Auth
      // If it looks like an email (contains @), use it directly.
      // Otherwise, map 'admin' to the specific admin account for convenience,
      // or append the company domain.
      const virtualEmail = username.includes('@') 
        ? username 
        : (username === 'admin' ? 'pmbstmikkomputama@gmail.com' : `${username}@brocodeid.com`);
      
      await signInWithEmailAndPassword(auth, virtualEmail, password);
    } catch (error: any) {
      if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        setLoginError('Username atau password salah.');
      } else {
        setLoginError('Terjadi kesalahan saat login.');
      }
      console.error(error);
    }
  };

  // State for Portfolio
  const [portfolioList, setPortfolioList] = React.useState<any[]>([]);

  // State for Website Content
  const [contactInfo, setContactInfo] = React.useState<any>({
    whatsapp: "",
    email: "",
    instagram: "",
    facebook: "",
  });

  const [heroContent, setHeroContent] = React.useState<any>({
    preTitle: "",
    prefix: "",
    highlight: "",
    suffix: "",
    values: []
  });

  const [visualSettings, setVisualSettings] = React.useState<any>({
    heroImage: "",
    warrantyTitle: "",
    warrantyDesc: "",
    supportTitle: "",
    supportRating: "",
    floatingPrimary: "",
    floatingSecondary: ""
  });

  const [floatingButton, setFloatingButton] = React.useState<any>({
    text: "Hubungi Tim Kami",
    avatarUrl: "https://i.pravatar.cc/100?img=33",
    whatsappNumber: "6282224402025"
  });
  const [floatingAvatarPreview, setFloatingAvatarPreview] = React.useState<string | null>(null);

  const [generalSettings, setGeneralSettings] = React.useState<any>({
    siteTitle: "BroCodeid - Jasa Pembuatan Website Profesional",
    favicon: null,
  });

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          // Favicon should be small, so we use 64x64
          const compressed = await compressImage(base64String, 64, 64, 0.9);
          setGeneralSettings({ ...generalSettings, favicon: compressed });
        } catch (err) {
          setGeneralSettings({ ...generalSettings, favicon: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const [navbarSettings, setNavbarSettings] = React.useState<any>({
    logoText: "BroCodeid",
    logoIcon: "B",
    logoImage: null,
    ctaText: "Konsultasi",
    ctaLink: "#"
  });

  const [heroButtons, setHeroButtons] = React.useState<any>({
    primaryText: "Konsultasi Gratis",
    primaryLink: "#",
    secondaryText: "Portofolio Kami",
    secondaryLink: "#"
  });

  const [statsConfig, setStatsConfig] = React.useState<any>({
    prefix: "Lebih Dari",
    value: "2000 +",
    description: "Website Dari Berbagai Industri Telah Diselesaikan"
  });

  const [testimonialsSettings, setTestimonialsSettings] = React.useState<any>({
    heading: "Kata Mereka",
    highlight: "Tentang BroCodeid"
  });

  const [testimonialsList, setTestimonialsList] = React.useState<any[]>([]);
  const [isTestimonialModalOpen, setIsTestimonialModalOpen] = React.useState(false);
  const [editingTestimonial, setEditingTestimonial] = React.useState<any>(null);
  const [testimonialAvatarPreview, setTestimonialAvatarPreview] = React.useState<string | null>(null);

  const [advantagesSettings, setAdvantagesSettings] = React.useState<any>({
    heading: "Keunggulan Memilih",
    highlight: "Jasa Pembuatan Website",
    suffix: "BroCodeid"
  });
  const [advantagesList, setAdvantagesList] = React.useState<any[]>([]);
  const [isAdvantageModalOpen, setIsAdvantageModalOpen] = React.useState(false);
  const [editingAdvantage, setEditingAdvantage] = React.useState<any>(null);

  const [extraFeaturesSettings, setExtraFeaturesSettings] = React.useState<any>({
    heading: "Fitur Unggulan",
    highlight: "Yang Anda Dapatkan",
    desktopImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800",
    mobileImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=400"
  });
  const [extraFeaturesList, setExtraFeaturesList] = React.useState<any[]>([]);
  const [isExtraFeatureModalOpen, setIsExtraFeatureModalOpen] = React.useState(false);
  const [editingExtraFeature, setEditingExtraFeature] = React.useState<any>(null);

  const [solutionsSettings, setSolutionsSettings] = React.useState<any>({
    heading: "Solusi Transformasi Ke Bisnis Digital",
    highlight: "Dengan Website Profesional",
    waText: "Hubungi Kami"
  });
  const [solutionsList, setSolutionsList] = React.useState<any[]>([]);
  const [isSolutionModalOpen, setIsSolutionModalOpen] = React.useState(false);
  const [editingSolution, setEditingSolution] = React.useState<any>(null);

  // Fetch data from Firebase
  React.useEffect(() => {
    setLoading(true);
    
    // Subscribe to Portfolio
    const unsubscribePortfolio = onSnapshot(collection(db, 'portfolio'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPortfolioList(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'portfolio'));

    // Subscribe to Settings
    const unsubscribeSettings = onSnapshot(collection(db, 'settings'), (snapshot) => {
      snapshot.docs.forEach(doc => {
        if (doc.id === 'general') setGeneralSettings(doc.data());
        if (doc.id === 'contact') setContactInfo(doc.data());
        if (doc.id === 'hero') setHeroContent(doc.data());
        if (doc.id === 'visuals') setVisualSettings(doc.data());
        if (doc.id === 'floatingButton') setFloatingButton(doc.data());
        if (doc.id === 'navbar') setNavbarSettings(doc.data());
        if (doc.id === 'heroButtons') setHeroButtons(doc.data());
        if (doc.id === 'stats') setStatsConfig(doc.data());
        if (doc.id === 'testimonials') setTestimonialsSettings(doc.data());
        if (doc.id === 'advantages') setAdvantagesSettings(doc.data());
        if (doc.id === 'solutions') setSolutionsSettings(doc.data());
        if (doc.id === 'extraFeatures') setExtraFeaturesSettings(doc.data());
      });
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'settings'));

    // Subscribe to Testimonials
    const unsubscribeTestimonials = onSnapshot(collection(db, 'testimonials'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTestimonialsList(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'testimonials'));

    // Subscribe to Advantages
    const unsubscribeAdvantages = onSnapshot(collection(db, 'advantages'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAdvantagesList(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'advantages'));

    // Subscribe to Extra Features
    const unsubscribeExtraFeatures = onSnapshot(collection(db, 'extraFeatures'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExtraFeaturesList(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'extraFeatures'));

    // Subscribe to Solutions
    const unsubscribeSolutions = onSnapshot(collection(db, 'solutions'), (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSolutionsList(items);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'solutions'));

    return () => {
      unsubscribePortfolio();
      unsubscribeSettings();
      unsubscribeTestimonials();
      unsubscribeAdvantages();
      unsubscribeExtraFeatures();
      unsubscribeSolutions();
     };
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="w-full max-w-md bg-white rounded-[32px] p-10 shadow-2xl shadow-brand/5 border border-slate-100">
           <div className="flex justify-center mb-10">
              <div className="w-16 h-16 bg-brand rounded-2xl flex items-center justify-center shadow-lg shadow-brand/20">
                <Globe className="text-white" size={32} />
              </div>
           </div>
           <h2 className="text-2xl font-black text-slate-800 text-center mb-2">Admin Panel Login</h2>
           <p className="text-slate-500 mb-10 font-medium leading-relaxed text-center text-sm">Silakan masuk menggunakan akun administrator resmi BroCodeid.</p>
           
           <form onSubmit={handleLogin} className="space-y-5">
             <div>
               <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Username</label>
               <input 
                 type="text" 
                 value={username}
                 onChange={(e) => setUsername(e.target.value)}
                 required
                 className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold placeholder:text-slate-300"
                 placeholder="admin"
               />
             </div>
             <div>
               <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
               <input 
                 type="password" 
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 required
                 className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold placeholder:text-slate-300"
                 placeholder="••••••••"
               />
             </div>

             {loginError && (
               <p className="text-red-500 text-xs font-bold text-center mt-2">{loginError}</p>
             )}

             <button 
               type="submit"
               className="w-full bg-brand hover:bg-brand-dark text-white py-4 rounded-2xl font-extrabold shadow-xl shadow-brand/10 active:scale-95 transition-all flex items-center justify-center gap-3 mt-4"
             >
               <Globe size={20} /> Masuk Dashboard
             </button>
             
             <button 
               type="button"
               onClick={() => navigate('/')}
               className="w-full mt-4 text-slate-400 font-bold text-xs hover:text-slate-600 transition-colors"
             >
               Kembali ke Website
             </button>
           </form>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
      </div>
    );
  }

  const renderTestimonials = () => (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Manajemen Testimoni</h2>
          <p className="text-slate-500 mt-1">Kelola apa yang klien katakan tentang BroCodeid.</p>
        </div>
      </div>

      <div className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-extrabold text-slate-800">Daftar Testimoni</h3>
          <button 
            onClick={() => { setEditingTestimonial(null); setIsTestimonialModalOpen(true); }}
            className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand/20 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Tambah Testimoni
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {testimonialsList.length === 0 ? (
            <div className="col-span-2 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[32px] p-20 text-center">
              <p className="text-slate-400 font-bold">Belum ada testimoni. Klik "Tambah Testimoni" untuk memulai.</p>
            </div>
          ) : testimonialsList.map((t) => (
            <div key={t.id} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative group">
              <div className="flex items-center gap-4 mb-6">
                 <img src={t.clientAvatar} alt={t.clientName} className="w-12 h-12 rounded-full object-cover" />
                 <div>
                    <div className="flex items-center gap-2">
                       <p className="font-bold text-slate-800">{t.clientName}</p>
                       {t.isVerified && <CheckCircle size={14} className="text-brand-cyan" />}
                    </div>
                    <div className="flex gap-0.5 mt-1">
                       {[...Array(t.rating || 5)].map((_, i) => (
                         <span key={i} className="text-orange-400 text-[10px]">★</span>
                       ))}
                    </div>
                 </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
              <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => { setEditingTestimonial(t); setIsTestimonialModalOpen(true); }} className="p-2 hover:bg-slate-50 text-slate-400 hover:text-brand rounded-lg transition-colors">
                    <Settings size={18} />
                 </button>
                 <button onClick={() => handleDeleteTestimonial(t.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                    <Trash2 size={18} />
                 </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Pengaturan Judul Bagian</h3>
        <form onSubmit={handleSaveTestimonialsSettings} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
             <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Judul Utama</label>
               <input 
                 value={testimonialsSettings.heading} 
                 onChange={(e) => setTestimonialsSettings({...testimonialsSettings, heading: e.target.value})}
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
               />
             </div>
             <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Teks Highlight (Cyan)</label>
               <input 
                 value={testimonialsSettings.highlight} 
                 onChange={(e) => setTestimonialsSettings({...testimonialsSettings, highlight: e.target.value})}
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
               />
             </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="bg-brand text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-brand/20">Simpan Pengaturan</button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderAdvantages = () => {
    const iconNameMap: any = {
      "Layout": <LayoutDashboard size={20} />,
      "Users": <Users size={20} />,
      "Server": <Server size={20} />,
      "Search": <Search size={20} />,
      "Layers": <Layers size={20} />,
      "Smartphone": <Smartphone size={20} />,
    };

    return (
      <div className="max-w-6xl mx-auto pb-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Manajemen Keunggulan</h2>
            <p className="text-slate-500 mt-1">Kelola proposisi nilai dan alasan mengapa klien memilih kami.</p>
          </div>
        </div>

        {/* 1. Item List */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-800">Daftar Keunggulan</h3>
              <p className="text-slate-500 text-sm mt-1">Kelola poin-poin keunggulan yang ditampilkan di halaman utama.</p>
            </div>
            <button 
              onClick={() => { setEditingAdvantage(null); setIsAdvantageModalOpen(true); }}
              className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Tambah Keunggulan
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {advantagesList.length === 0 ? (
              <div className="col-span-3 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[32px] p-20 text-center">
                <p className="text-slate-400 font-bold">Belum ada data keunggulan. Klik "Tambah Keunggulan" untuk memulai.</p>
              </div>
            ) : advantagesList.map((adv) => (
              <div key={adv.id} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative group hover:shadow-xl transition-all">
                <div className="bg-linear-to-br from-brand to-brand-cyan w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg">
                  {iconNameMap[adv.iconName] || <CheckCircle size={20} />}
                </div>
                <h3 className="text-lg font-extrabold text-slate-800 mb-2">{adv.title}</h3>
                <p className="text-slate-500 text-xs leading-relaxed mb-6 font-medium">{adv.desc}</p>
                
                <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingAdvantage(adv); setIsAdvantageModalOpen(true); }} className="p-2 hover:bg-slate-50 text-slate-400 hover:text-brand rounded-lg transition-colors">
                    <Settings size={18} />
                  </button>
                  <button onClick={() => handleDeleteAdvantage(adv.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Heading Settings */}
        <div className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Pengaturan Judul Bagian</h3>
          <form onSubmit={handleSaveAdvantagesSettings} className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Prefix (Awalan)</label>
                 <input 
                   value={advantagesSettings.heading} 
                   onChange={(e) => setAdvantagesSettings({...advantagesSettings, heading: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Highlight (Cyan)</label>
                 <input 
                   value={advantagesSettings.highlight} 
                   onChange={(e) => setAdvantagesSettings({...advantagesSettings, highlight: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Suffix (Akhiran)</label>
                 <input 
                   value={advantagesSettings.suffix} 
                   onChange={(e) => setAdvantagesSettings({...advantagesSettings, suffix: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="bg-brand text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-brand/20">Simpan Pengaturan</button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const AdvantageModal = () => {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-left">
        <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => setIsAdvantageModalOpen(false)} />
        <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-extrabold text-slate-800">{editingAdvantage ? 'Edit Item Keunggulan' : 'Tambah Keunggulan Baru'}</h3>
            <button onClick={() => setIsAdvantageModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
              <Plus size={20} className="rotate-45" />
            </button>
          </div>
          
          <form className="space-y-4" onSubmit={handleSaveAdvantage}>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Judul Keunggulan</label>
              <input name="title" type="text" defaultValue={editingAdvantage?.title} required placeholder="Contoh: Desain Premium" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold" />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Deskripsi Singkat</label>
               <textarea 
                 name="desc" 
                 defaultValue={editingAdvantage?.desc} 
                 required 
                 placeholder="Jelaskan keunggulan ini..." 
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-medium h-24 resize-none"
               />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Pilih Ikon</label>
               <select 
                 name="iconName" 
                 defaultValue={editingAdvantage?.iconName || "Layout"}
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
               >
                 <option value="Layout">Web / Desain</option>
                 <option value="Users">Sosial / Pengguna</option>
                 <option value="Server">Hosting / Server</option>
                 <option value="Search">Pencarian / SEO</option>
                 <option value="Layers">Multi-Layer / Template</option>
                 <option value="Smartphone">Smartphone / Mobile</option>
               </select>
            </div>
            <div className="pt-4">
              <button type="submit" className="w-full bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 active:scale-[0.98] transition-all">
                {editingAdvantage ? 'Perbarui Keunggulan' : 'Simpan Keunggulan'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const ExtraFeatureModal = () => {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-left">
        <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => setIsExtraFeatureModalOpen(false)} />
        <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-extrabold text-slate-800">{editingExtraFeature ? 'Edit Item Fitur' : 'Tambah Item Fitur Baru'}</h3>
            <button onClick={() => setIsExtraFeatureModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
              <Plus size={20} className="rotate-45" />
            </button>
          </div>
          
          <form className="space-y-4" onSubmit={handleSaveExtraFeature}>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Judul Fitur</label>
              <input name="title" type="text" defaultValue={editingExtraFeature?.title} required placeholder="Contoh: Gratis Domain & Hosting" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold" />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Deskripsi Singkat</label>
               <textarea 
                 name="desc" 
                 defaultValue={editingExtraFeature?.desc} 
                 required 
                 placeholder="Jelaskan fitur ini..." 
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-medium h-24 resize-none"
               />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Pilih Ikon</label>
               <select 
                 name="iconName" 
                 defaultValue={editingExtraFeature?.iconName || "Layout"}
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
               >
                 <option value="Layout">Web / Layout</option>
                 <option value="Mail">Email Bisnis</option>
                 <option value="ShieldCheck">Keamanan / Maintenance</option>
                 <option value="Star">Premium / Bintang</option>
                 <option value="Smartphone">Mobile / Smartphone</option>
               </select>
            </div>
            <div className="pt-4">
              <button type="submit" className="w-full bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 active:scale-[0.98] transition-all">
                {editingExtraFeature ? 'Perbarui Fitur' : 'Simpan Fitur'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const SolutionModal = () => {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-left">
        <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => setIsSolutionModalOpen(false)} />
        <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-extrabold text-slate-800">{editingSolution ? 'Edit Poin Solusi' : 'Tambah Poin Solusi Baru'}</h3>
            <button onClick={() => setIsSolutionModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
              <Plus size={20} className="rotate-45" />
            </button>
          </div>
          
          <form className="space-y-4" onSubmit={handleSaveSolution}>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Teks Poin Solusi</label>
              <textarea 
                name="text" 
                defaultValue={editingSolution?.text} 
                required 
                placeholder="Contoh: Solusi Meningkatkan Penjualan..." 
                className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold h-24 resize-none"
              />
            </div>
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Pilih Ikon</label>
               <select 
                 name="iconName" 
                 defaultValue={editingSolution?.iconName || "ShoppingCart"}
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
               >
                 <option value="ShoppingCart">Keranjang Belanja</option>
                 <option value="Laptop">Laptop / Digital</option>
                 <option value="Users">Pengguna / Sosial</option>
                 <option value="Zap">Zap / Cepat</option>
               </select>
            </div>
            <div className="pt-4">
              <button type="submit" className="w-full bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 active:scale-[0.98] transition-all">
                {editingSolution ? 'Perbarui Poin' : 'Simpan Poin'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderSolutions = () => {
    const iconNameMap: any = {
      "ShoppingCart": <ShoppingCart size={20} />,
      "Laptop": <Laptop size={20} />,
      "Users": <Users size={20} />,
      "Zap": <Zap size={20} />,
    };

    return (
      <div className="max-w-6xl mx-auto pb-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Manajemen Solusi Bisnis</h2>
            <p className="text-slate-500 mt-1">Kelola poin-poin transformasi bisnis digital.</p>
          </div>
        </div>

        {/* 1. Item List */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-800">Daftar Poin Solusi</h3>
              <p className="text-slate-500 text-sm mt-1">Kelola teks transformasi yang ditampilkan di bagian Solusi Bisnis.</p>
            </div>
            <button 
              onClick={() => { setEditingSolution(null); setIsSolutionModalOpen(true); }}
              className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Tambah Poin Solusi
            </button>
          </div>

          <div className="space-y-4">
            {solutionsList.length === 0 ? (
              <div className="bg-slate-50 border-2 border-dashed border-slate-100 rounded-[32px] p-20 text-center">
                <p className="text-slate-400 font-bold">Belum ada data poin solusi. Klik "Tambah Poin Solusi" untuk memulai.</p>
              </div>
            ) : solutionsList.map((s) => (
              <div key={s.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
                <div className="bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center text-orange-500 shrink-0 border border-slate-100">
                  {iconNameMap[s.iconName] || <Plus size={20} />}
                </div>
                <div className="flex-1">
                  <p className="text-slate-700 font-bold leading-relaxed">{s.text}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingSolution(s); setIsSolutionModalOpen(true); }} className="p-2 hover:bg-slate-50 text-slate-400 hover:text-brand rounded-lg transition-colors">
                    <Settings size={18} />
                  </button>
                  <button onClick={() => handleDeleteSolution(s.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Heading Settings */}
        <div className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Pengaturan Judul & Tombol</h3>
          <form onSubmit={handleSaveSolutionsSettings} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Judul (Heading)</label>
                 <input 
                   value={solutionsSettings.heading} 
                   onChange={(e) => setSolutionsSettings({...solutionsSettings, heading: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Highlight (Cyan)</label>
                 <input 
                   value={solutionsSettings.highlight} 
                   onChange={(e) => setSolutionsSettings({...solutionsSettings, highlight: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
            </div>
            
            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Teks Tombol WhatsApp</label>
               <input 
                 value={solutionsSettings.waText} 
                 onChange={(e) => setSolutionsSettings({...solutionsSettings, waText: e.target.value})}
                 className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
               />
            </div>

            <div className="flex justify-end">
              <button type="submit" className="bg-brand text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-brand/20">Simpan Pengaturan</button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderExtraFeatures = () => {
    const iconNameMap: any = {
      "Layout": <Layout size={20} />,
      "Mail": <Mail size={20} />,
      "ShieldCheck": <ShieldCheck size={20} />,
      "Star": <Star size={20} />,
      "Smartphone": <Smartphone size={20} />,
    };

    return (
      <div className="max-w-6xl mx-auto pb-20">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">Manajemen Fitur Unggulan</h2>
            <p className="text-slate-500 mt-1">Kelola poin-poin fitur dan konten visual pada bagian fitur unggulan.</p>
          </div>
        </div>

        {/* 1. Feature Items List (The "Text" user was looking for) */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-800">Daftar Item Fitur</h3>
              <p className="text-slate-500 text-sm mt-1">Kelola teks seperti 'Gratis Domain', 'Gratis Email', dll.</p>
            </div>
            <button 
              onClick={() => { setEditingExtraFeature(null); setIsExtraFeatureModalOpen(true); }}
              className="bg-brand text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-brand/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> Tambah Item Fitur
            </button>
          </div>

          <div className="space-y-4">
            {extraFeaturesList.length === 0 ? (
              <div className="bg-slate-50 border-2 border-dashed border-slate-100 rounded-[32px] p-20 text-center">
                <p className="text-slate-400 font-bold">Belum ada item fitur. Klik "Tambah Item Fitur" untuk memulai.</p>
              </div>
            ) : extraFeaturesList.map((f) => (
              <div key={f.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
                <div className="bg-linear-to-br from-brand to-brand-cyan w-14 h-14 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-brand/20">
                  {iconNameMap[f.iconName] || <Plus size={20} />}
                </div>
                <div className="flex-1">
                  <h3 className="font-extrabold text-slate-800">{f.title}</h3>
                  <p className="text-slate-500 text-xs font-medium mt-1">{f.desc}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingExtraFeature(f); setIsExtraFeatureModalOpen(true); }} className="p-2 hover:bg-slate-50 text-slate-400 hover:text-brand rounded-lg transition-colors">
                    <Settings size={18} />
                  </button>
                  <button onClick={() => handleDeleteExtraFeature(f.id)} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Section Heading & Mockup Images */}
        <div className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Pengaturan Judul & Gambar Mockup</h3>
          <form onSubmit={handleSaveExtraFeaturesSettings} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Judul Bagian 1</label>
                 <input 
                   value={extraFeaturesSettings.heading} 
                   onChange={(e) => setExtraFeaturesSettings({...extraFeaturesSettings, heading: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Teks Highlight (Cyan)</label>
                 <input 
                   value={extraFeaturesSettings.highlight} 
                   onChange={(e) => setExtraFeaturesSettings({...extraFeaturesSettings, highlight: e.target.value})}
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 />
               </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-4">
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Mockup Desktop</label>
                 <div className="aspect-video rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden relative group">
                    <img src={extraFeaturesSettings.desktopImage} className="w-full h-full object-cover" alt="Desktop preview" />
                    <div className="absolute inset-0 bg-brand-dark/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <input type="file" id="desktop-extra-upload" className="hidden" accept="image/*" onChange={(e) => handleExtraImageUpload(e, 'desktop')} />
                       <label htmlFor="desktop-extra-upload" className="bg-white text-brand px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Ganti Gambar</label>
                    </div>
                 </div>
               </div>
               <div className="space-y-4">
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Mockup Mobile</label>
                 <div className="aspect-[3/4] max-w-[200px] mx-auto rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden relative group">
                    <img src={extraFeaturesSettings.mobileImage} className="w-full h-full object-cover" alt="Mobile preview" />
                    <div className="absolute inset-0 bg-brand-dark/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <input type="file" id="mobile-extra-upload" className="hidden" accept="image/*" onChange={(e) => handleExtraImageUpload(e, 'mobile')} />
                       <label htmlFor="mobile-extra-upload" className="bg-white text-brand px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">Ganti Gambar</label>
                    </div>
                 </div>
               </div>
            </div>

            <div className="flex justify-end pr-4">
              <button type="submit" className="bg-linear-to-r from-brand to-brand-cyan text-white px-8 py-3 rounded-2xl font-black shadow-xl shadow-brand/20 hover:scale-105 active:scale-95 transition-all">
                Simpan Pengaturan Bagian
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderLeads = () => (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Inbound Leads</h2>
          <p className="text-slate-500 mt-1">Manage potential clients who contacted you through the website.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-slate-50 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold border border-slate-100 flex items-center gap-2">
            <Filter size={14} /> Filter
          </button>
          <button className="bg-linear-to-r from-brand to-brand-cyan text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-brand/20 flex items-center gap-2">
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-50">
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Name & Service</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Contact Info</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-8 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {leadsList.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-800">{lead.name}</p>
                    <p className="text-xs text-brand font-medium">{lead.service}</p>
                  </td>
                  <td className="px-8 py-6 text-sm">
                    <p className="text-slate-600">{lead.email}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{lead.phone}</p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-center">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        lead.status === 'New' ? 'bg-brand/10 text-brand' :
                        lead.status === 'Contacted' ? 'bg-orange-100 text-orange-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {lead.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2 text-xs font-bold">
                      <button className="text-brand hover:underline">Update</button>
                      <button className="text-slate-400 hover:text-red-500">Archive</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderClients = () => (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Client Management</h2>
          <p className="text-slate-500 mt-1">Database of all your official clients and project billing history.</p>
        </div>
        <button className="bg-brand/10 text-brand px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-brand/20 transition-all">
          <Plus size={18} /> Add Client
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {clientsList.map((client) => (
          <div key={client.id} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-linear-to-br group-hover:from-brand group-hover:to-brand-cyan group-hover:text-white group-hover:border-transparent transition-all">
                <Users size={28} />
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                client.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {client.status}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-slate-800 mb-1">{client.name}</h3>
            <p className="text-sm text-slate-500 font-medium mb-6">PIC: {client.contact}</p>
            
            <div className="space-y-4 pt-6 border-t border-slate-50">
               <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Total Projects</p>
                    <p className="text-lg font-black text-slate-800">{client.projects}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase text-right">Revenue</p>
                    <p className="text-md font-bold text-brand">{client.totalSpend}</p>
                  </div>
               </div>
               <button 
                 onClick={() => setSelectedClientForHistory(client)}
                 className="w-full bg-slate-50 group-hover:bg-brand group-hover:text-white text-slate-600 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
               >
                 View History <ChevronRight size={16} />
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ClientHistoryModal = () => {
    if (!selectedClientForHistory) return null;
    
    // Mock history data based on client spend/projects
    const history = [
      { id: 101, project: "E-Commerce Website", date: "Jan 12, 2024", amount: "Rp 15.000.000", status: "Paid" },
      { id: 102, project: "Company Profile Redesign", date: "Feb 20, 2024", amount: "Rp 8.500.000", status: "Paid" },
      { id: 103, project: "Monthly Maintenance", date: "Mar 05, 2024", amount: "Rp 2.000.000", status: "Pending" },
    ].slice(0, selectedClientForHistory.projects);

    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <div className="fixed inset-0 bg-brand-dark/60 backdrop-blur-md" onClick={() => setSelectedClientForHistory(null)} />
        <div className="bg-white w-full max-w-2xl rounded-[40px] p-10 shadow-2xl relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-300">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-linear-to-br from-brand to-brand-cyan text-white rounded-2xl flex items-center justify-center">
                  <Users size={24} />
               </div>
               <div>
                  <h3 className="text-xl font-black text-slate-800">{selectedClientForHistory.name}</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Project History & Billing</p>
               </div>
            </div>
            <button onClick={() => setSelectedClientForHistory(null)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
              <Plus size={24} className="rotate-45" />
            </button>
          </div>

          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-5 rounded-3xl bg-slate-50 border border-slate-100 hover:border-brand/20 transition-colors">
                <div>
                  <p className="font-extrabold text-slate-800">{item.project}</p>
                  <p className="text-[10px] font-bold text-slate-400">{item.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-800">{item.amount}</p>
                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${item.status === 'Paid' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-slate-100 flex justify-between items-center">
             <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Total Lifetime Spend</p>
                <p className="text-2xl font-black text-slate-800">{selectedClientForHistory.totalSpend}</p>
             </div>
             <button className="bg-brand text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-xl active:scale-95 transition-all">
                Download Invoice
             </button>
          </div>
        </div>
      </div>
    );
  };

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { icon: <Briefcase size={20} />, label: 'Projects' },
    { icon: <ImageIcon size={20} />, label: 'Portfolio' },
    { icon: <Globe size={20} />, label: 'Website Content' },
    { icon: <MessageSquare size={20} />, label: 'Leads' },
    { icon: <Users size={20} />, label: 'Clients' },
    { icon: <Quote size={20} />, label: 'Testimonials' },
    { icon: <CheckCircle size={20} />, label: 'Keunggulan Utama' },
    { icon: <Zap size={20} />, label: 'Solusi Bisnis' },
    { icon: <Plus size={20} />, label: 'Fitur Unggulan' },
    { icon: <Settings size={20} />, label: 'Settings' },
  ];

  const handleSignOut = () => {
    navigate('/');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    if (confirm('Are you sure you want to delete this work?')) {
      try {
        await deleteDoc(doc(db, 'portfolio', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `portfolio/${id}`);
      }
    }
  };

  const handleSavePortfolio = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingPortfolio ? editingPortfolio.id : doc(collection(db, 'portfolio')).id;
    
    let imageData = editingPortfolio?.image || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800';
    if (tempImagePreview) {
      try {
        imageData = await compressImage(tempImagePreview, 1920, 1440, 0.9);
      } catch (err) {
        console.error("Compression error:", err);
        imageData = tempImagePreview;
      }
    }

    const newData = {
      name: formData.get('name') as string,
      location: formData.get('location') as string,
      websiteUrl: formData.get('websiteUrl') as string,
      image: imageData,
      url: '#'
    };

    try {
      await setDoc(doc(db, 'portfolio', id), newData);
      setIsPortfolioModalOpen(false);
      setEditingPortfolio(null);
      setTempImagePreview(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `portfolio/${id}`);
    }
  };

  const handleSaveContactInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'contact'), contactInfo);
      alert('Contact information saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/contact');
    }
  };

  const handleSaveHeroContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'hero'), heroContent);
      alert('Hero content updated successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/hero');
    }
  };

  const handleSaveVisualSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'visuals'), visualSettings);
      alert('Visual settings saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/visuals');
    }
  };

  const handleSaveFloatingButton = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalAvatarUrl = floatingButton.avatarUrl;
    
    if (floatingAvatarPreview) {
      try {
        finalAvatarUrl = await compressImage(floatingAvatarPreview, 1024, 1024, 0.9);
      } catch (err) {
        console.error("Compression error:", err);
        finalAvatarUrl = floatingAvatarPreview;
      }
    }

    const updatedData = {
      ...floatingButton,
      avatarUrl: finalAvatarUrl
    };

    try {
      await setDoc(doc(db, 'settings', 'floatingButton'), updatedData);
      setFloatingButton(updatedData);
      setFloatingAvatarPreview(null);
      alert('Floating button settings saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/floatingButton');
    }
  };

  const handleFloatingAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFloatingAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGeneralSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'general'), generalSettings);
      alert('General settings saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/general');
    }
  };

  const handleSaveNavbarSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'navbar'), navbarSettings);
      alert('Navbar settings saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/navbar');
    }
  };

  const handleSaveHeroButtons = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'heroButtons'), heroButtons);
      alert('Hero buttons settings saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/heroButtons');
    }
  };

  const handleSaveStatsConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'stats'), statsConfig);
      alert('Statistics configuration saved successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/stats');
    }
  };

  const handleSaveTestimonialsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'testimonials'), testimonialsSettings);
      alert('Testimonials section settings saved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/testimonials');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (confirm('Delete this testimonial?')) {
      try {
        await deleteDoc(doc(db, 'testimonials', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
      }
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingTestimonial ? editingTestimonial.id : doc(collection(db, 'testimonials')).id;

    let avatarData = editingTestimonial?.clientAvatar || `https://i.pravatar.cc/100?img=${Math.floor(Math.random() * 50)}`;
    if (testimonialAvatarPreview) {
      try {
        avatarData = await compressImage(testimonialAvatarPreview, 512, 512, 0.9);
      } catch (err) {
        console.error("Compression error:", err);
        avatarData = testimonialAvatarPreview;
      }
    }

    const newData = {
      text: formData.get('text') as string,
      clientName: formData.get('clientName') as string,
      clientAvatar: avatarData,
      rating: Number(formData.get('rating')),
      isVerified: formData.get('isVerified') === 'on'
    };

    try {
      await setDoc(doc(db, 'testimonials', id), newData);
      setIsTestimonialModalOpen(false);
      setEditingTestimonial(null);
      setTestimonialAvatarPreview(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
    }
  };

  const handleSaveAdvantagesSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'advantages'), advantagesSettings);
      alert('Advantages section settings saved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/advantages');
    }
  };

  const handleDeleteAdvantage = async (id: string) => {
    if (confirm('Delete this advantage?')) {
      try {
        await deleteDoc(doc(db, 'advantages', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `advantages/${id}`);
      }
    }
  };

  const handleSaveAdvantage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingAdvantage ? editingAdvantage.id : doc(collection(db, 'advantages')).id;

    const newData = {
      title: formData.get('title') as string,
      desc: formData.get('desc') as string,
      iconName: formData.get('iconName') as string
    };

    try {
      await setDoc(doc(db, 'advantages', id), newData);
      setIsAdvantageModalOpen(false);
      setEditingAdvantage(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `advantages/${id}`);
    }
  };

  const handleSaveExtraFeaturesSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'extraFeatures'), extraFeaturesSettings);
      alert('Section settings saved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/extraFeatures');
    }
  };

  const handleDeleteExtraFeature = async (id: string) => {
    if (confirm('Delete this feature?')) {
      try {
        await deleteDoc(doc(db, 'extraFeatures', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `extraFeatures/${id}`);
      }
    }
  };

  const handleSaveSolutionsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'solutions'), solutionsSettings);
      alert('Section settings saved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/solutions');
    }
  };

  const handleDeleteSolution = async (id: string) => {
    if (confirm('Delete this point?')) {
      try {
        await deleteDoc(doc(db, 'solutions', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `solutions/${id}`);
      }
    }
  };

  const handleSaveSolution = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingSolution ? editingSolution.id : doc(collection(db, 'solutions')).id;

    const newData = {
      text: formData.get('text') as string,
      iconName: formData.get('iconName') as string
    };

    try {
      await setDoc(doc(db, 'solutions', id), newData);
      setIsSolutionModalOpen(false);
      setEditingSolution(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `solutions/${id}`);
    }
  };

  const handleSaveExtraFeature = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = editingExtraFeature ? editingExtraFeature.id : doc(collection(db, 'extraFeatures')).id;

    const newData = {
      title: formData.get('title') as string,
      desc: formData.get('desc') as string,
      iconName: formData.get('iconName') as string
    };

    try {
      await setDoc(doc(db, 'extraFeatures', id), newData);
      setIsExtraFeatureModalOpen(false);
      setEditingExtraFeature(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `extraFeatures/${id}`);
    }
  };

  const handleExtraImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'desktop' | 'mobile') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          const compressed = await compressImage(base64String, type === 'desktop' ? 1200 : 600, type === 'desktop' ? 800 : 1000, 0.8);
          if (type === 'desktop') {
            setExtraFeaturesSettings({ ...extraFeaturesSettings, desktopImage: compressed });
          } else {
            setExtraFeaturesSettings({ ...extraFeaturesSettings, mobileImage: compressed });
          }
        } catch (err) {
          console.error("Compression error:", err);
          if (type === 'desktop') {
            setExtraFeaturesSettings({ ...extraFeaturesSettings, desktopImage: base64String });
          } else {
            setExtraFeaturesSettings({ ...extraFeaturesSettings, mobileImage: base64String });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          const compressed = await compressImage(base64String, 200, 200, 0.9);
          setNavbarSettings({ ...navbarSettings, logoImage: compressed });
        } catch (err) {
          console.error("Logo compression error:", err);
          setNavbarSettings({ ...navbarSettings, logoImage: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          const compressed = await compressImage(base64String, 1920, 1280, 0.9);
          setVisualSettings({ ...visualSettings, heroImage: compressed });
        } catch (err) {
          console.error("Compression error:", err);
          setVisualSettings({ ...visualSettings, heroImage: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const PortfolioModal = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-left">
      <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => { setIsPortfolioModalOpen(false); setTempImagePreview(null); }} />
      <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-extrabold text-slate-800">{editingPortfolio ? 'Edit Portfolio' : 'Add New Work'}</h3>
          <button onClick={() => { setIsPortfolioModalOpen(false); setTempImagePreview(null); }} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
            <Plus size={20} className="rotate-45" />
          </button>
        </div>
        
        <form className="space-y-4" onSubmit={handleSavePortfolio}>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Project Name</label>
            <input name="name" type="text" defaultValue={editingPortfolio?.name} required placeholder="e.g. PT Maju Bersama" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Location</label>
              <input name="location" type="text" defaultValue={editingPortfolio?.location} required placeholder="e.g. Surabaya" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Website URL</label>
              <input name="websiteUrl" type="url" defaultValue={editingPortfolio?.websiteUrl} required placeholder="https://..." className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Project Image</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                {(tempImagePreview || editingPortfolio?.image) ? (
                  <img src={(tempImagePreview || editingPortfolio?.image) || null} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="text-slate-300" size={24} />
                )}
              </div>
              <div className="flex-grow">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload}
                  className="hidden" 
                  id="portfolio-image-upload"
                />
                <label 
                  htmlFor="portfolio-image-upload"
                  className="inline-block px-4 py-2 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  Choose File
                </label>
                <p className="text-[10px] text-slate-400 mt-2">Recommended size: 800x600px. Max size: 2MB.</p>
              </div>
            </div>
          </div>
          <div className="pt-4">
            <button type="submit" className="w-full bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 active:scale-[0.98] transition-all">
              {editingPortfolio ? 'Update Portfolio' : 'Save Portfolio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderPortfolio = () => (
    <div className="max-w-6xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Portfolio Management</h2>
          <p className="text-slate-500 mt-1">Showcase your best work to potential clients.</p>
        </div>
        <button 
          onClick={() => {
            setEditingPortfolio(null);
            setIsPortfolioModalOpen(true);
          }}
          className="bg-brand text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-brand/20 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={20} /> Add New Work
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolioList.map((item) => (
          <div key={item.id} className="group bg-white rounded-[40px] p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all">
            <div className="relative aspect-[4/3] rounded-[28px] overflow-hidden mb-6 shadow-inner bg-slate-50">
              <img src={item.image || null} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute top-4 right-4 flex gap-2">
                 <button 
                   onClick={() => {
                     setEditingPortfolio(item);
                     setIsPortfolioModalOpen(true);
                   }}
                   className="p-2 bg-white/90 backdrop-blur-md rounded-xl text-slate-600 shadow-lg hover:bg-white transition-colors"
                 >
                   <Settings size={16} />
                 </button>
                 <button 
                   onClick={() => handleDeletePortfolio(item.id)}
                   className="p-2 bg-red-500/90 backdrop-blur-md rounded-xl text-white shadow-lg hover:bg-red-600 transition-colors"
                 >
                   <Trash2 size={16} />
                 </button>
              </div>
            </div>
            
            <h3 className="text-lg font-black text-slate-800 mb-1 truncate">{item.name}</h3>
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-6">
              <MapPin size={10} />
              {item.location}
            </div>

            <div className="flex gap-2">
               <button className="flex-grow bg-slate-50 text-slate-600 py-3 rounded-2xl font-bold text-xs hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                 Preview <ExternalLink size={14} />
               </button>
               <button className="px-4 bg-blue-50 text-blue-600 py-3 rounded-2xl font-bold text-xs hover:bg-blue-100 transition-colors">
                 Stats
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderWebsiteContent = () => (
    <div className="max-w-4xl mx-auto pb-20 text-left">
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-2xl font-extrabold text-slate-800">Website Content Management</h2>
        <p className="text-slate-500 mt-1">Control and update your landing page content in real-time.</p>
      </div>

      <div className="space-y-8">
        {/* Floating Button Management */}
        <form onSubmit={handleSaveFloatingButton} className="bg-brand-dark p-8 rounded-[32px] shadow-2xl border border-white/5 text-white relative overflow-hidden">
           <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-white/10 p-2.5 rounded-2xl text-brand-cyan shadow-inner">
                   <MessageSquare size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black leading-none">Floating Action Button</h3>
                  <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">WhatsApp Direct Connect</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Button Label</label>
                    <input 
                      type="text" 
                      value={floatingButton.text} 
                      onChange={(e) => setFloatingButton({ ...floatingButton, text: e.target.value })}
                      className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50 text-sm font-bold placeholder:text-white/20" 
                      placeholder="Hubungi Tim Kami"
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">WhatsApp Number</label>
                    <input 
                      type="text" 
                      value={floatingButton.whatsappNumber} 
                      onChange={(e) => setFloatingButton({ ...floatingButton, whatsappNumber: e.target.value })}
                      className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50 text-sm font-bold placeholder:text-white/20" 
                      placeholder="628222..."
                    />
                 </div>
                 <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Consultant Avatar</label>
                    <div className="flex gap-4 items-center">
                       <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/20 shrink-0 shadow-lg">
                          <img src={floatingAvatarPreview || floatingButton.avatarUrl || null} alt="Avatar" className="w-full h-full object-cover" />
                       </div>
                       <div className="flex-grow">
                          <input 
                            type="file" 
                            accept="image/*" 
                            id="floating-avatar-upload" 
                            className="hidden" 
                            onChange={handleFloatingAvatarUpload} 
                          />
                          <label 
                            htmlFor="floating-avatar-upload"
                            className="inline-block px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-[10px] font-black rounded-xl cursor-pointer transition-all border border-white/10"
                          >
                            Upload Photo
                          </label>
                          <p className="text-[9px] text-white/40 mt-1.5 font-medium">Recommended: Square photo, 200x200px</p>
                       </div>
                       <div className="flex-grow">
                          <input 
                            type="text" 
                            value={floatingButton.avatarUrl} 
                            onChange={(e) => setFloatingButton({ ...floatingButton, avatarUrl: e.target.value })}
                            className="w-full px-5 py-2.5 bg-white/5 border border-white/10 rounded-2xl focus:ring-2 focus:ring-blue-500/50 text-[10px] font-medium placeholder:text-white/20" 
                            placeholder="Or paste image URL here..."
                          />
                       </div>
                    </div>
                 </div>
              </div>

              <div className="flex justify-end pt-8">
                 <button type="submit" className="bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white px-10 py-4 rounded-2xl text-sm font-black shadow-xl shadow-brand/30 active:scale-95 transition-all">Save Floating Settings</button>
              </div>
           </div>
           
           <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-brand/10 rounded-full blur-[80px]" />
           <div className="absolute -left-20 -top-20 w-64 h-64 bg-purple-600/10 rounded-full blur-[80px]" />
        </form>

        {/* Top Bar Management */}
        <form onSubmit={handleSaveNavbarSettings} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
           <div className="flex items-center gap-3 mb-8">
            <div className="bg-slate-100 p-2.5 rounded-2xl text-slate-600 shadow-inner">
               <Globe size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 leading-none">Navbar & Branding</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Main theme branding</p>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Logo Image</label>
                <div className="relative group w-12 h-12">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center">
                    {navbarSettings.logoImage ? (
                      <img src={navbarSettings.logoImage} className="w-full h-full object-contain" alt="Logo" />
                    ) : (
                      <ImageIcon size={20} className="text-slate-300" />
                    )}
                  </div>
                  <label htmlFor="logo-upload" className="absolute inset-0 cursor-pointer flex items-center justify-center bg-brand/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                    <Plus size={16} className="text-brand" />
                  </label>
                  <input id="logo-upload" type="file" accept="image/*" onChange={handleLogoImageUpload} className="hidden" />
                </div>
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Logo Text</label>
                <input 
                  type="text" 
                  value={navbarSettings.logoText} 
                  onChange={(e) => setNavbarSettings({ ...navbarSettings, logoText: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-sm font-bold text-slate-700" 
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Logo Icon (Fallback)</label>
                <input 
                  type="text" 
                  maxLength={1}
                  value={navbarSettings.logoIcon} 
                  onChange={(e) => setNavbarSettings({ ...navbarSettings, logoIcon: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-sm font-black text-center text-brand" 
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Navbar CTA Text</label>
                <input 
                  type="text" 
                  value={navbarSettings.ctaText} 
                  onChange={(e) => setNavbarSettings({ ...navbarSettings, ctaText: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-sm font-bold text-slate-700" 
                />
             </div>
          </div>
          <div className="flex justify-end pt-8">
             <button type="submit" className="bg-brand text-white px-8 py-3 rounded-2xl text-xs font-black shadow-xl active:scale-95 transition-all">Save Navbar Settings</button>
          </div>
        </form>

        <form onSubmit={handleSaveContactInfo} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
           <div className="flex items-center gap-3 mb-8">
            <div className="bg-slate-100 p-2.5 rounded-2xl text-slate-600 shadow-inner">
               <Globe size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 leading-none">Top Bar & Contacts</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Global header information</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">WhatsApp Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="text" 
                    value={contactInfo.whatsapp} 
                    onChange={(e) => setContactInfo({ ...contactInfo, whatsapp: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-sm font-bold text-slate-700" 
                  />
                </div>
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Professional Email</label>
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="email" 
                    value={contactInfo.email} 
                    onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-sm font-bold text-slate-700" 
                  />
                </div>
             </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-slate-50">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Social Media Presence</label>
            <div className="grid md:grid-cols-3 gap-4">
               {[
                 { label: 'Instagram', key: 'instagram' },
                 { label: 'WhatsApp', key: 'whatsapp' },
                 { label: 'Facebook', key: 'facebook' }
               ].map((social) => (
                 <div key={social.label} className="group flex items-center gap-3 p-1.5 pr-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-blue-500 shadow-sm">
                      <ExternalLink size={16} />
                    </div>
                    <div className="flex-grow">
                       <p className="text-[10px] font-bold text-slate-400 uppercase">{social.label}</p>
                       <input 
                         type="text" 
                         value={contactInfo[social.key]} 
                         onChange={(e) => setContactInfo({ ...contactInfo, [social.key]: e.target.value })}
                         className="w-full bg-transparent border-none p-0 text-xs font-bold focus:ring-0" 
                       />
                    </div>
                 </div>
               ))}
            </div>
          </div>
          <div className="flex justify-end pt-8">
             <button type="submit" className="bg-brand text-white px-8 py-3 rounded-2xl text-xs font-black shadow-xl active:scale-95 transition-all">Save Contact Info</button>
          </div>
        </form>

        {/* Hero Section Management */}
        <form onSubmit={handleSaveHeroContent} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-100 p-2.5 rounded-2xl text-blue-600 shadow-inner">
               <MousePointer2 size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 leading-none">Hero Section</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Main Landing Page Attraction</p>
            </div>
          </div>
          
          <div className="space-y-8">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Pre-title / Subtitle</label>
              <input 
                type="text" 
                value={heroContent.preTitle} 
                onChange={(e) => setHeroContent({ ...heroContent, preTitle: e.target.value })}
                className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-sm font-bold text-slate-700" 
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Hero Prefix</label>
                <input 
                  type="text" 
                  value={heroContent.prefix} 
                  onChange={(e) => setHeroContent({ ...heroContent, prefix: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-lg font-black text-slate-800" 
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Colored Text</label>
                <input 
                  type="text" 
                  value={heroContent.highlight} 
                  onChange={(e) => setHeroContent({ ...heroContent, highlight: e.target.value })}
                  className="w-full px-6 py-4 bg-blue-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-200 text-lg font-black text-blue-600 italic" 
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Hero Suffix</label>
                <input 
                  type="text" 
                  value={heroContent.suffix} 
                  onChange={(e) => setHeroContent({ ...heroContent, suffix: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 text-lg font-black text-slate-800" 
                />
              </div>
            </div>

            <div>
               <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                 Value Propositions
                 <button 
                  type="button"
                  onClick={() => setHeroContent({ ...heroContent, values: [...heroContent.values, "New Value Prop"] })}
                  className="text-blue-600 hover:scale-110 transition-transform"
                 >
                  <Plus size={16}/>
                 </button>
               </label>
               <div className="grid sm:grid-cols-2 gap-3">
                  {heroContent.values.map((feat, i) => (
                    <div key={i} className="flex gap-2 items-center bg-slate-50 p-2 pr-4 rounded-2xl group border border-slate-50 hover:border-slate-100 transition-all">
                       <div className="bg-white p-2 rounded-xl text-green-500 shadow-sm shrink-0">
                          <CheckCircle size={14} />
                       </div>
                       <input 
                         type="text" 
                         value={feat} 
                         onChange={(e) => {
                           const newValues = [...heroContent.values];
                           newValues[i] = e.target.value;
                           setHeroContent({ ...heroContent, values: newValues });
                         }}
                         className="flex-grow bg-transparent border-none p-0 text-xs font-bold focus:ring-0 text-slate-600" 
                       />
                       <button 
                         type="button"
                         onClick={() => setHeroContent({ ...heroContent, values: heroContent.values.filter((_, idx) => idx !== i) })}
                         className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-opacity"
                       >
                         <Trash2 size={14}/>
                       </button>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-brand-dark p-8 rounded-3xl text-white relative overflow-hidden group">
               <div className="relative z-10">
                  <h4 className="font-black text-lg mb-2">CTA Buttons Configuration</h4>
                  <div className="grid md:grid-cols-2 gap-6 mt-6">
                    <div className="space-y-4">
                       <p className="text-[10px] font-black uppercase text-blue-400">Primary Button</p>
                       <div className="space-y-2">
                          <input 
                            type="text" 
                            value={heroButtons.primaryText} 
                            onChange={(e) => setHeroButtons({ ...heroButtons, primaryText: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold focus:ring-1 focus:ring-blue-500" 
                            placeholder="Button Text"
                          />
                          <input 
                            type="text" 
                            value={heroButtons.primaryLink} 
                            onChange={(e) => setHeroButtons({ ...heroButtons, primaryLink: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[10px] font-medium focus:ring-1 focus:ring-blue-500" 
                            placeholder="Link URL"
                          />
                       </div>
                    </div>
                    <div className="space-y-4">
                       <p className="text-[10px] font-black uppercase text-slate-400">Secondary Button</p>
                       <div className="space-y-2">
                          <input 
                            type="text" 
                            value={heroButtons.secondaryText} 
                            onChange={(e) => setHeroButtons({ ...heroButtons, secondaryText: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold focus:ring-1 focus:ring-blue-500" 
                            placeholder="Button Text"
                          />
                          <input 
                            type="text" 
                            value={heroButtons.secondaryLink} 
                            onChange={(e) => setHeroButtons({ ...heroButtons, secondaryLink: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[10px] font-medium focus:ring-1 focus:ring-blue-500" 
                            placeholder="Link URL"
                          />
                       </div>
                    </div>
                  </div>
                  <div className="flex justify-end mt-8">
                     <button 
                        type="button" 
                        onClick={handleSaveHeroButtons}
                        className="bg-brand px-8 py-3 rounded-2xl font-black text-xs shadow-lg shadow-brand/30 hover:bg-brand-dark transition-colors"
                     >
                        Save CTA Settings
                     </button>
                  </div>
               </div>
               <div className="absolute -right-4 -bottom-4 bg-white/5 p-12 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors" />
            </div>

            <div className="flex justify-end pt-4">
               <button type="submit" className="bg-linear-to-r from-brand to-brand-cyan text-white px-10 py-4 rounded-2xl text-sm font-black shadow-xl shadow-brand/20 active:scale-95 transition-all">Update Hero Section</button>
            </div>
          </div>
        </form>

        {/* Hero Visuals & Badges */}
        <form onSubmit={handleSaveVisualSettings} className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-purple-100 p-2.5 rounded-2xl text-purple-600 shadow-inner">
               <ImageIcon size={20} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 leading-none">Hero Visuals & Badges</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Image and floating cards configuration</p>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Main Hero Image</label>
              <div className="flex items-center gap-6">
                <div className="w-32 aspect-square rounded-3xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0">
                  <img src={visualSettings.heroImage || null} alt="hero preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow">
                   <input type="file" accept="image/*" id="hero-image-upload" className="hidden" onChange={handleHeroImageUpload} />
                   <label htmlFor="hero-image-upload" className="inline-block px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all mb-2 cursor-pointer">
                     <ImageIcon size={14} className="inline mr-2"/> Change Hero Image
                   </label>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Recommended: High quality portrait / transparent PNG</p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Warranty Card */}
              <div className="p-6 bg-slate-50 rounded-[28px] border border-slate-100">
                 <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                       <CheckCircle size={16} />
                    </div>
                    <p className="text-sm font-black text-slate-800">Warranty Card</p>
                 </div>
                 <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Badge Title</label>
                      <input 
                        type="text" 
                        value={visualSettings.warrantyTitle} 
                        onChange={(e) => setVisualSettings({ ...visualSettings, warrantyTitle: e.target.value })}
                        className="w-full bg-white border-none p-2.5 text-xs font-bold rounded-xl focus:ring-2 focus:ring-blue-100" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Badge Description</label>
                      <input 
                        type="text" 
                        value={visualSettings.warrantyDesc} 
                        onChange={(e) => setVisualSettings({ ...visualSettings, warrantyDesc: e.target.value })}
                        className="w-full bg-white border-none p-2.5 text-xs font-bold rounded-xl focus:ring-2 focus:ring-blue-100" 
                      />
                    </div>
                 </div>
              </div>

              {/* Customer Support Card */}
              <div className="p-6 bg-slate-50 rounded-[28px] border border-slate-100">
                 <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                       <Users size={16} />
                    </div>
                    <p className="text-sm font-black text-slate-800">Support Card</p>
                 </div>
                 <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Badge Title</label>
                      <input 
                        type="text" 
                        value={visualSettings.supportTitle} 
                        onChange={(e) => setVisualSettings({ ...visualSettings, supportTitle: e.target.value })}
                        className="w-full bg-white border-none p-2.5 text-xs font-bold rounded-xl focus:ring-2 focus:ring-blue-100" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Rating Value</label>
                      <input 
                        type="text" 
                        value={visualSettings.supportRating} 
                        onChange={(e) => setVisualSettings({ ...visualSettings, supportRating: e.target.value })}
                        className="w-full bg-white border-none p-2.5 text-xs font-bold rounded-xl focus:ring-2 focus:ring-blue-100" 
                      />
                    </div>
                 </div>
              </div>
            </div>

            {/* Bottom Right Floating Badge */}
            <div className="p-6 bg-linear-to-br from-brand to-brand-cyan rounded-[28px] shadow-xl text-white">
               <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                     <LayoutDashboard size={14} />
                  </div>
                  <p className="text-sm font-black italic">Floating Accent Badge</p>
               </div>
               <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-blue-200 uppercase tracking-wider mb-1">Primary Text</label>
                    <input 
                      type="text" 
                      value={visualSettings.floatingPrimary} 
                      onChange={(e) => setVisualSettings({ ...visualSettings, floatingPrimary: e.target.value })}
                      className="w-full bg-white/10 border-none p-2.5 text-xs font-black rounded-xl focus:ring-2 focus:ring-white/20 placeholder:text-white/40" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-blue-200 uppercase tracking-wider mb-1">Secondary Text</label>
                    <input 
                      type="text" 
                      value={visualSettings.floatingSecondary} 
                      onChange={(e) => setVisualSettings({ ...visualSettings, floatingSecondary: e.target.value })}
                      className="w-full bg-white/10 border-none p-2.5 text-[10px] font-bold rounded-xl focus:ring-2 focus:ring-white/20 placeholder:text-white/40" 
                    />
                  </div>
               </div>
            </div>

            <div className="flex justify-end pt-4">
               <button type="submit" className="bg-brand text-white px-10 py-4 rounded-2xl text-sm font-black shadow-xl active:scale-95 transition-all">Save Visual Settings</button>
            </div>
          </div>
        </form>

        {/* Testimonials Management Section */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
           <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-3">
               <div className="bg-orange-100 p-2.5 rounded-2xl text-orange-600 shadow-inner">
                  <Quote size={20} />
               </div>
               <div>
                 <h3 className="text-lg font-black text-slate-800 leading-none">Testimonials & Reviews</h3>
                 <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Manage client feedback</p>
               </div>
             </div>
             <button 
               onClick={() => {
                 setEditingTestimonial(null);
                 setTestimonialAvatarPreview(null);
                 setIsTestimonialModalOpen(true);
               }}
               className="bg-brand text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-brand/10 flex items-center gap-2 hover:scale-105 transition-all"
             >
               <Plus size={14} /> Add Testimonial
             </button>
           </div>

           <form onSubmit={handleSaveTestimonialsSettings} className="mb-8 p-6 bg-slate-50 rounded-3xl border border-slate-100">
              <div className="grid md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Heading</label>
                    <input 
                      type="text" 
                      value={testimonialsSettings.heading} 
                      onChange={(e) => setTestimonialsSettings({ ...testimonialsSettings, heading: e.target.value })}
                      className="w-full bg-white border-none rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-blue-100" 
                    />
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Highlight Color Text</label>
                    <input 
                      type="text" 
                      value={testimonialsSettings.highlight} 
                      onChange={(e) => setTestimonialsSettings({ ...testimonialsSettings, highlight: e.target.value })}
                      className="w-full bg-blue-50 border-none rounded-xl px-4 py-3 text-sm font-black text-blue-600 focus:ring-2 focus:ring-blue-200" 
                    />
                 </div>
              </div>
              <div className="flex justify-end mt-4">
                 <button type="submit" className="text-xs font-black text-slate-600 hover:text-slate-800">Update Section Title</button>
              </div>
           </form>

           <div className="space-y-4">
              {testimonialsList.map((t) => (
                <div key={t.id} className="group p-4 rounded-3xl bg-slate-50 border border-slate-50 hover:border-slate-100 hover:bg-white transition-all flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                         <img src={t.clientAvatar || null} alt={t.clientName} className="w-full h-full object-cover" />
                      </div>
                      <div>
                         <div className="flex items-center gap-2">
                           <h4 className="font-bold text-slate-800 text-sm">{t.clientName}</h4>
                           {t.isVerified && <CheckCircle size={12} className="text-blue-500" />}
                         </div>
                         <p className="text-xs text-slate-500 line-clamp-1 italic">"{t.text}"</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setEditingTestimonial(t);
                          setTestimonialAvatarPreview(null);
                          setIsTestimonialModalOpen(true);
                        }}
                        className="p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all"
                      >
                         <Settings size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteTestimonial(t.id)}
                        className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all"
                      >
                         <Trash2 size={18} />
                      </button>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* Dynamic Statistics Card Management */}
        <form onSubmit={handleSaveStatsConfig} className="bg-linear-to-br from-brand to-brand-cyan p-8 rounded-[32px] shadow-2xl relative overflow-hidden text-white group">
           <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                 <div className="bg-white/10 p-2.5 rounded-2xl">
                    <TrendingUp size={20} />
                 </div>
                 <div>
                    <h3 className="text-lg font-black leading-none italic">Platform Statistics Card</h3>
                    <p className="text-[10px] font-bold text-blue-200 mt-1 uppercase tracking-widest">Main credibility indicator</p>
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="grid md:grid-cols-2 gap-4">
                    <div>
                       <label className="block text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1.5">Prefix</label>
                       <input 
                         type="text" 
                         value={statsConfig.prefix} 
                         onChange={(e) => setStatsConfig({ ...statsConfig, prefix: e.target.value })}
                         className="w-full bg-white/10 border-none rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-white/20" 
                         placeholder="Lebih Dari"
                       />
                    </div>
                    <div>
                       <label className="block text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1.5">Value</label>
                       <input 
                         type="text" 
                         value={statsConfig.value} 
                         onChange={(e) => setStatsConfig({ ...statsConfig, value: e.target.value })}
                         className="w-full bg-white/20 border-none rounded-xl px-4 py-3 text-2xl font-black focus:ring-2 focus:ring-white/30" 
                         placeholder="2000 +"
                       />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-1.5">Description</label>
                    <textarea 
                      value={statsConfig.description} 
                      onChange={(e) => setStatsConfig({ ...statsConfig, description: e.target.value })}
                      className="w-full bg-white/10 border-none rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-white/20 resize-none h-20" 
                      placeholder="Website Dari Berbagai Industri..."
                    />
                 </div>
              </div>

              <div className="flex justify-end pt-8">
                 <button type="submit" className="bg-white text-blue-600 px-10 py-4 rounded-2xl text-sm font-black shadow-xl active:scale-95 transition-all">Save Statistics Card</button>
              </div>
           </div>
           
           <div className="absolute -right-10 -bottom-10 w-48 h-48 border-[20px] border-white/10 rounded-full group-hover:scale-110 transition-transform duration-700" />
        </form>

      </div>
    </div>
  );

  const AddProjectModal = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
      <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-extrabold text-slate-800">Add New Project</h3>
          <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
            <Plus size={20} className="rotate-45" />
          </button>
        </div>
        
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsAddModalOpen(false); }}>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Project Name</label>
            <input type="text" placeholder="e.g. Corporate Website" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Client Name</label>
            <input type="text" placeholder="e.g. John Doe" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Budget</label>
              <input type="text" placeholder="Rp 0" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Deadline</label>
              <input type="date" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
            </div>
          </div>
          <div className="pt-4">
            <button type="submit" className="w-full bg-linear-to-r from-brand to-brand-cyan hover:bg-brand-dark text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 active:scale-[0.98] transition-all">
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Welcome Back, Admin!</h1>
          <p className="text-slate-500 mt-1">Here's what happening with your projects today.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-brand hover:bg-brand-dark text-white px-5 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-brand/20 active:scale-95"
        >
          <Plus size={18} />
          Add New Project
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-2xl text-white shadow-lg`}>
                {stat.icon}
              </div>
              <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-extrabold text-slate-800">Leads Performance</h3>
              <p className="text-sm text-slate-500">Overview of project leads this week</p>
            </div>
            <select className="bg-slate-50 border-none rounded-lg text-sm font-bold text-slate-600 px-4 py-2">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="leads" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorLeads)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* List */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
           <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-extrabold text-slate-800">Recent Leads</h3>
            <button className="text-blue-600 text-sm font-bold hover:underline" onClick={() => setActiveTab('Leads')}>View All</button>
          </div>
          <div className="space-y-6">
            {recentLeads.map((lead) => (
              <div key={lead.id} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs text-brand">
                    {lead.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{lead.name}</p>
                    <p className="text-xs text-slate-400 font-medium">{lead.company}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                     lead.status === 'New' ? 'text-blue-600 bg-blue-50' : 
                     lead.status === 'Completed' ? 'text-green-600 bg-green-50' :
                     'text-orange-600 bg-orange-50'
                   }`}>
                     {lead.status}
                   </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  const renderProjects = () => (
    <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-extrabold text-slate-800">Projects Manage</h2>
        <div className="flex gap-2">
           <button className="p-2 bg-slate-50 rounded-lg text-slate-500"><Filter size={20}/></button>
           <button 
             onClick={() => setIsAddModalOpen(true)}
             className="bg-brand text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-brand/20 active:scale-95"
           >
             <Plus size={16}/> New
           </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-400 text-xs uppercase tracking-wider font-bold">
              <th className="pb-4 px-4 font-bold uppercase">Project Name</th>
              <th className="pb-4 px-4 font-bold uppercase">Client</th>
              <th className="pb-4 px-4 font-bold uppercase">Status</th>
              <th className="pb-4 px-4 font-bold uppercase">Budget</th>
              <th className="pb-4 px-4 font-bold uppercase">Progress</th>
              <th className="pb-4 px-4 font-bold uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="py-4 px-4 font-bold text-slate-800">{p.name}</td>
                <td className="py-4 px-4 text-slate-600">{p.client}</td>
                <td className="py-4 px-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${p.status === 'Active' ? 'bg-brand/10 text-brand' : 'bg-green-50 text-green-600'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="py-4 px-4 font-bold text-slate-800">{p.budget}</td>
                <td className="py-4 px-4">
                   <div className="w-full bg-slate-100 rounded-full h-1.5 max-w-[100px]">
                      <div className="bg-brand h-1.5 rounded-full" style={{width: `${p.progress}%`}} />
                   </div>
                   <span className="text-[10px] text-slate-400 font-bold mt-1 inline-block">{p.progress}%</span>
                </td>
                <td className="py-4 px-4">
                   <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><MoreVertical size={16}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10">
        <h2 className="text-2xl font-extrabold text-slate-800">Pengaturan Situs & Akun</h2>
        <p className="text-slate-500 mt-1">Kelola informasi situs dan preferensi akun Anda.</p>
      </div>

      <div className="space-y-8">
        {/* Site Settings Section */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-brand/10 rounded-lg text-brand">
              <Globe size={20} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Pengaturan Umum Situs</h3>
          </div>
          
          <form onSubmit={handleSaveGeneralSettings} className="space-y-6">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="shrink-0">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Favicon (Tab Icon)</label>
                <div className="relative group w-16 h-16">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center p-2">
                    {generalSettings.favicon ? (
                      <img src={generalSettings.favicon} className="w-full h-full object-contain" alt="Favicon" />
                    ) : (
                      <Globe size={24} className="text-slate-300" />
                    )}
                  </div>
                  <label htmlFor="favicon-upload" className="absolute inset-0 cursor-pointer flex items-center justify-center bg-brand/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl backdrop-blur-[2px]">
                    <Plus size={20} className="text-brand" />
                  </label>
                  <input id="favicon-upload" type="file" accept="image/*" onChange={handleFaviconUpload} className="hidden" />
                </div>
                <p className="mt-2 text-[10px] text-slate-400 text-center">Rek: 64x64px</p>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Site Title (Judul Tab Browser)</label>
                  <input 
                    type="text" 
                    value={generalSettings.siteTitle} 
                    onChange={(e) => setGeneralSettings({ ...generalSettings, siteTitle: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand/20 text-sm font-bold" 
                    placeholder="Contoh: BroCodeid - Jasa Pembuatan Website Terbaik"
                  />
                  <p className="mt-1.5 text-[10px] text-slate-400">Judul ini akan muncul pada tab browser dan hasil pencarian.</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-50 mt-4">
              <button type="submit" className="bg-brand hover:bg-brand-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-brand/20">
                Simpan Pengaturan Umum
              </button>
            </div>
          </form>
        </div>

        {/* Profile Section */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Profile Information</h3>
          <div className="flex flex-col md:flex-row gap-8 items-start mb-8 pb-8 border-b border-slate-50">
            <div className="relative">
              <div className="w-24 h-24 rounded-3xl bg-brand/10 overflow-hidden ring-4 ring-brand/5">
                <img src="https://i.pravatar.cc/100?img=32" alt="admin avatar" className="w-full h-full object-cover" />
              </div>
              <button className="absolute -bottom-2 -right-2 bg-white p-2 rounded-xl shadow-lg border border-slate-100 text-brand hover:scale-110 transition-transform">
                <Plus size={16} />
              </button>
            </div>
            <div className="flex-grow space-y-4 w-full">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input type="text" defaultValue="Admin Profile" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input type="email" defaultValue="brocodeid99@gmail.com" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Bio / Description</label>
                <textarea className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 text-sm font-medium h-24 resize-none" defaultValue="Super Admin at BroCodeid. Managing professional web development projects."></textarea>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <button className="bg-brand hover:bg-brand-dark text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-brand/20">
              Save Changes
            </button>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Notifications</h3>
          <div className="space-y-6">
            {[
              { title: "Email Notifications", desc: "Receive email updates about your project leads.", active: true },
              { title: "New Lead Alerts", desc: "Get notified immediately when a new lead arrives.", active: true },
              { title: "Weekly Reports", desc: "A summary of your performance delivered weekly.", active: false },
            ].map((n, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50">
                <div>
                  <p className="text-sm font-bold text-slate-800">{n.title}</p>
                  <p className="text-xs text-slate-500">{n.desc}</p>
                </div>
                <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${n.active ? 'bg-brand' : 'bg-slate-300'}`}>
                   <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${n.active ? 'right-1' : 'left-1'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const SidebarContent = () => (
    <>
      <div className="p-6 flex items-center gap-3">
        <div className="bg-brand p-2 rounded-lg shrink-0">
          <span className="text-white font-bold italic">B</span>
        </div>
        {(sidebarOpen || mobileMenuOpen) && <span className="font-bold text-slate-800 italic">BroCodeid</span>}
      </div>

      <nav className="flex-grow px-4 py-4 space-y-2">
        {menuItems.map((item, i) => (
          <button 
            key={i} 
            onClick={() => {
              setActiveTab(item.label);
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeTab === item.label ? 'bg-brand/10 text-brand font-bold' : 'text-slate-500 hover:bg-slate-50 font-semibold'}`}
          >
            <span className="shrink-0">{item.icon}</span>
            {(sidebarOpen || mobileMenuOpen) && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all font-semibold"
        >
          <LogOut size={20} className="shrink-0" />
          {(sidebarOpen || mobileMenuOpen) && <span>Sign Out</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[60] md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-white z-[70] transform transition-transform duration-300 md:hidden flex flex-col ${mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>

      {/* Desktop Sidebar */}
      <aside className={`bg-white border-r border-slate-200 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} hidden md:flex flex-col`}>
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-grow overflow-y-auto">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 py-4 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                if (window.innerWidth < 768) {
                  setMobileMenuOpen(true);
                } else {
                  setSidebarOpen(!sidebarOpen);
                }
              }} 
              className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"
            >
              <Menu size={20} />
            </button>
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm w-80 shadow-inner"
              />
            </div>
          </div>


          <div className="flex items-center gap-6">
            <div className="relative">
              <Bell className="text-slate-400 cursor-pointer" size={20} />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-800 leading-none">Admin Profile</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-brand/10 overflow-hidden ring-2 ring-brand/5">
                <img src="https://i.pravatar.cc/100?img=32" alt="admin" />
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8">
           {activeTab === 'Dashboard' && renderDashboard()}
           {activeTab === 'Projects' && renderProjects()}
           {activeTab === 'Portfolio' && renderPortfolio()}
           {activeTab === 'Website Content' && renderWebsiteContent()}
           {activeTab === 'Leads' && renderLeads()}
           {activeTab === 'Clients' && renderClients()}
           {activeTab === 'Testimonials' && renderTestimonials()}
           {activeTab === 'Keunggulan Utama' && renderAdvantages()}
           {activeTab === 'Solusi Bisnis' && renderSolutions()}
           {activeTab === 'Fitur Unggulan' && renderExtraFeatures()}
           {activeTab === 'Settings' && renderSettings()}
        </div>
      </main>
      
      {/* Modals */}
      {isAddModalOpen && <AddProjectModal />}
      {isPortfolioModalOpen && <PortfolioModal />}
      {selectedClientForHistory && <ClientHistoryModal />}
      {isAdvantageModalOpen && <AdvantageModal />}
      {isSolutionModalOpen && <SolutionModal />}
      {isExtraFeatureModalOpen && <ExtraFeatureModal />}

      {isTestimonialModalOpen && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 text-left">
           <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => { setIsTestimonialModalOpen(false); setTestimonialAvatarPreview(null); }} />
           <div className="bg-white w-full max-w-lg rounded-[32px] p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200">
             <div className="flex items-center justify-between mb-6">
               <h3 className="text-xl font-extrabold text-slate-800">{editingTestimonial ? 'Edit Testimonial' : 'New Feedback'}</h3>
               <button onClick={() => { setIsTestimonialModalOpen(false); setTestimonialAvatarPreview(null); }} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
                 <Plus size={20} className="rotate-45" />
               </button>
             </div>
             
             <form className="space-y-4" onSubmit={handleSaveTestimonial}>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Client Name</label>
                 <input name="clientName" type="text" defaultValue={editingTestimonial?.clientName} required placeholder="e.g. Budi Santoso" className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold" />
               </div>
               <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Review Content</label>
                  <textarea 
                    name="text" 
                    defaultValue={editingTestimonial?.text} 
                    required 
                    placeholder="Apa kata klien..." 
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-medium h-32 resize-none"
                  />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Rating Value</label>
                 <select 
                   name="rating" 
                   defaultValue={editingTestimonial?.rating || 5} 
                   className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-brand-cyan/20 text-sm font-bold"
                 >
                   {[5, 4, 3, 2, 1].map(n => (
                     <option key={n} value={n}>{n} Bintang</option>
                   ))}
                 </select>
               </div>
               <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-2">
                     <CheckCircle size={16} className="text-brand-cyan" />
                     <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Show Verified Badge</span>
                  </div>
                  <input name="isVerified" type="checkbox" defaultChecked={editingTestimonial?.isVerified} className="w-5 h-5 rounded-lg border-slate-300 text-brand focus:ring-brand-cyan" />
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Client Avatar</label>
                 <div className="flex items-center gap-4">
                   <div className="w-16 h-16 rounded-full bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                     {(testimonialAvatarPreview || editingTestimonial?.clientAvatar) ? (
                       <img src={(testimonialAvatarPreview || editingTestimonial?.clientAvatar) || null} alt="avatar" className="w-full h-full object-cover" />
                     ) : (
                       <ImageIcon className="text-slate-300" size={20} />
                     )}
                   </div>
                   <div className="flex-grow">
                     <input 
                       type="file" 
                       accept="image/*" 
                       onChange={(e) => {
                         const file = e.target.files?.[0];
                         if (file) {
                           const reader = new FileReader();
                           reader.onloadend = () => setTestimonialAvatarPreview(reader.result as string);
                           reader.readAsDataURL(file);
                         }
                       }}
                       className="hidden" 
                       id="testimonial-avatar"
                     />
                     <label 
                       htmlFor="testimonial-avatar"
                       className="inline-block px-4 py-2 bg-slate-50 text-slate-600 text-xs font-bold rounded-xl cursor-pointer hover:bg-slate-100 transition-colors"
                     >
                       Change Photo
                     </label>
                   </div>
                 </div>
               </div>
               <div className="pt-4">
                 <button type="submit" className="w-full bg-linear-to-r from-brand to-brand-cyan hover:from-brand-dark hover:to-brand text-white py-4 rounded-2xl font-extrabold shadow-lg shadow-brand/20 active:scale-[0.98] transition-all">
                    {editingTestimonial ? 'Update Testimonial' : 'Add Testimonial'}
                 </button>
               </div>
             </form>
           </div>
         </div>
      )}
    </div>
  );
}


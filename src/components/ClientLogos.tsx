export default function ClientLogos() {
  const clients = [
    "TEBAEXPRESS", "Selenia+", "V-KOOL", "MAKHARYA CARGO", "Solar Gard", "EBEMDUR", "PT. DAINASINT",
    "SPIN", "GLOWERH", "Wyl", "ACCIA INNOFICO", "Zaman GROUP", "ADARA", "CAHAYA MULTI PRODUKSI",
    "VITRU", "WIL", "SPS", "CV. MULIA KUBAH", "BRMO", "MADELYN", "PT. INDOBAJA PRIMAMURNI",
    "ASIA", "Olein Brothers", "LUCRETIA", "ELFATA", "FilTech", "ALMAGINA CARGO"
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <h2 className="text-center text-xl md:text-2xl font-bold text-gray-800 mb-12">
          Telah Dipercaya <span className="bg-linear-to-r from-brand to-brand-cyan bg-clip-text text-transparent">2000+ Perusahaan</span> di Indonesia
        </h2>
        
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-50 grayscale hover:grayscale-0 transition-all">
          {clients.map((client, i) => (
            <div key={i} className="font-extrabold text-sm md:text-base text-slate-400 select-none hover:text-slate-600 transition-colors">
              {client}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

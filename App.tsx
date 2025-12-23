
import React, { useState, useEffect } from 'react';
import { PredictionType, PredictionResult, CareerForm, ResignForm, MarriageForm, AlterEgoForm, LookalikeForm, HogwartsForm, CustomTopic, User, CustomForm, FileData } from './types';
import { getPrediction } from './services/geminiService';
import { PredictCard } from './components/PredictCard';
import { 
  Briefcase, 
  Sparkles, 
  ChevronRight, 
  Loader2,
  Heart,
  Camera,
  Fingerprint,
  Plus,
  LogIn,
  LogOut,
  Trash2,
  User as UserIcon,
  ShieldCheck,
  X,
  MessageSquare,
  FileText,
  Share2,
  Link2,
  Globe,
  Users,
  Lock,
  Image as ImageIcon,
  ScanSearch,
  Wand2,
  Calendar
} from 'lucide-react';

const MBTI_TYPES = [
  'Tidak Tahu',
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP'
];

const BIRTH_YEARS = Array.from({ length: 50 }, (_, i) => (new Date().getFullYear() - 15 - i).toString());

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [showCreateTopic, setShowCreateTopic] = useState(false);
  const [customTopics, setCustomTopics] = useState<CustomTopic[]>([]);
  
  const [activeType, setActiveType] = useState<PredictionType | null>(null);
  const [selectedCustomTopic, setSelectedCustomTopic] = useState<CustomTopic | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);

  // Initial Data & URL Parsing for Sharing
  useEffect(() => {
    const savedTopics = localStorage.getItem('nongkrong_custom_topics');
    let topics: CustomTopic[] = savedTopics ? JSON.parse(savedTopics) : [];
    
    const params = new URLSearchParams(window.location.search);
    const sharedName = params.get('topic_name');
    const sharedPrompt = params.get('topic_prompt');
    const sharedCreator = params.get('topic_by') || 'Guest';

    if (sharedName && sharedPrompt) {
      const exists = topics.find(t => t.systemInstruction === sharedPrompt);
      if (!exists) {
        const importedTopic: CustomTopic = {
          id: 'shared-' + Math.random().toString(36).substr(2, 9),
          creatorId: 'shared',
          name: sharedName,
          description: `Dibagikan oleh ${sharedCreator}`,
          systemInstruction: sharedPrompt,
          icon: 'Link2'
        };
        topics = [importedTopic, ...topics];
        localStorage.setItem('nongkrong_custom_topics', JSON.stringify(topics));
        setSelectedCustomTopic(importedTopic);
        setActiveType(PredictionType.CUSTOM);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
    
    setCustomTopics(topics);
    const savedUser = localStorage.getItem('nongkrong_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    localStorage.setItem('nongkrong_custom_topics', JSON.stringify(customTopics));
  }, [customTopics]);

  // Forms State
  const [careerForm, setCareerForm] = useState<CareerForm>({ name: '', currentRole: '' });
  const [marriageForm, setMarriageForm] = useState<MarriageForm>({ name: '', birthYear: '2000', status: 'Jomblo' });
  const [alterEgoForm, setAlterEgoForm] = useState<AlterEgoForm>({ name: '', mbti: 'Tidak Tahu' });
  const [hogwartsForm, setHogwartsForm] = useState<HogwartsForm>({ name: '', mbti: 'Tidak Tahu' });
  const [lookalikeForm, setLookalikeForm] = useState<LookalikeForm>({ name: '' });
  const [customForm, setCustomForm] = useState<CustomForm>({ name: '' });
  
  const [newTopicForm, setNewTopicForm] = useState({ name: '', systemInstruction: '' });
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });

  const handlePrediction = async (type: PredictionType, data: any, topic?: CustomTopic) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPrediction(type, data, topic);
      setResult(res);
    } catch (err) {
      console.error(err);
      setError("Gagal menghubungi Oracle AI. Coba lagi nanti!");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'career' | 'marriage' | 'alter' | 'lookalike' | 'hogwarts' | 'custom') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      const mimeType = file.type;
      const fileName = file.name;
      reader.onload = (event) => {
        const base64String = (event.target?.result as string).split(',')[1];
        const fileData: FileData = { data: base64String, mimeType, fileName };
        if (target === 'career') setCareerForm(prev => ({ ...prev, fileData }));
        else if (target === 'marriage') setMarriageForm(prev => ({ ...prev, photoData: fileData }));
        else if (target === 'alter') setAlterEgoForm(prev => ({ ...prev, photoData: fileData }));
        else if (target === 'hogwarts') setHogwartsForm(prev => ({ ...prev, photoData: fileData }));
        else if (target === 'lookalike') setLookalikeForm(prev => ({ ...prev, photoData: fileData }));
        else setCustomForm(prev => ({ ...prev, photoData: fileData }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeFile = (target: 'career' | 'marriage' | 'alter' | 'lookalike' | 'hogwarts' | 'custom') => {
    if (target === 'career') setCareerForm(prev => ({ ...prev, fileData: undefined }));
    else if (target === 'marriage') setMarriageForm(prev => ({ ...prev, photoData: undefined }));
    else if (target === 'alter') setAlterEgoForm(prev => ({ ...prev, photoData: undefined }));
    else if (target === 'hogwarts') setHogwartsForm(prev => ({ ...prev, photoData: undefined }));
    else if (target === 'lookalike') setLookalikeForm(prev => ({ ...prev, photoData: undefined }));
    else setCustomForm(prev => ({ ...prev, photoData: undefined }));
  };

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (loginForm.username === 'admin' && loginForm.password === 'admin') {
      const newUser: User = { id: 'admin-1', username: 'Administrator', role: 'admin' };
      setUser(newUser);
      localStorage.setItem('nongkrong_user', JSON.stringify(newUser));
      setShowLogin(false);
      setLoginForm({ username: '', password: '' });
    } else {
      setLoginError("Akses Ditolak. Username atau Password salah.");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('nongkrong_user');
  };

  const createTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.role !== 'admin') return;
    const newTopic: CustomTopic = {
      id: Math.random().toString(36).substr(2, 9),
      creatorId: user.id,
      name: newTopicForm.name,
      description: `Buatan ${user.username}`,
      systemInstruction: newTopicForm.systemInstruction,
      icon: 'Sparkles'
    };
    setCustomTopics([newTopic, ...customTopics]);
    setShowCreateTopic(false);
    setNewTopicForm({ name: '', systemInstruction: '' });
  };

  const deleteTopic = (id: string) => {
    setCustomTopics(customTopics.filter(t => t.id !== id));
  };

  const shareTopic = (topic: CustomTopic) => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set('topic_name', topic.name);
    params.set('topic_prompt', topic.systemInstruction);
    params.set('topic_by', user?.username || 'Admin');
    const shareUrl = `${baseUrl}?${params.toString()}`;
    navigator.clipboard.writeText(shareUrl);
    setShareSuccess(topic.id);
    setTimeout(() => setShareSuccess(null), 3000);
  };

  const renderFilePreview = (file: FileData | undefined, target: 'career' | 'marriage' | 'alter' | 'lookalike' | 'hogwarts' | 'custom') => {
    if (!file) return null;
    const isImage = file.mimeType.startsWith('image/');
    return (
      <div className="mt-4 p-4 glass rounded-2xl border border-emerald-500/30 bg-emerald-500/5 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 overflow-hidden">
            {isImage ? (
              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-white/10">
                <img src={`data:${file.mimeType};base64,${file.data}`} alt="Preview" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-lg bg-violet-500/20 flex items-center justify-center text-violet-400 flex-shrink-0">
                <FileText size={24} />
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-emerald-400 truncate max-w-[150px]">{file.fileName || 'File Terupload'}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-tight">{isImage ? 'Gambar Terdeteksi' : 'Dokumen PDF Terdeteksi'}</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => removeFile(target)}
            className="p-2 hover:bg-red-500/20 text-red-400 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    );
  };

  if (result) {
    return (
      <div className="container mx-auto px-4 py-12 min-h-screen flex flex-col items-center justify-center">
        <PredictCard result={result} onReset={() => { setResult(null); setActiveType(null); setSelectedCustomTopic(null); setError(null); }} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl min-h-screen">
      <nav className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <Sparkles className="text-violet-500 w-8 h-8" />
          <span className="text-xl font-extrabold tracking-tight">Nongkrong Oracle</span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5">
                <ShieldCheck size={16} className="text-amber-400" />
                <span className="text-sm font-medium">{user.username}</span>
              </div>
              <button onClick={logout} className="p-2 hover:bg-white/10 rounded-full text-slate-400 transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button onClick={() => setShowLogin(true)} className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-6 py-2 rounded-full text-sm font-bold transition-all border border-white/5">
              <Lock size={16} className="text-amber-400" /> Admin Access
            </button>
          )}
        </div>
      </nav>

      <div className="text-center mb-16 space-y-4">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight neon-text uppercase italic">
          Nongkrong <span className="text-violet-500">Oracle</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-lg mx-auto">
          Prediksi masa depan bareng teman-teman. Pilih topik yang ada atau akses portal admin untuk kustomisasi.
        </p>
      </div>

      {!activeType ? (
        <div className="space-y-12">
          {/* Main Topics */}
          <section>
            <div className="flex items-center gap-2 mb-6">
              <Globe className="text-violet-400" size={20} />
              <h2 className="text-xl font-bold">Topik Utama</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <button onClick={() => setActiveType(PredictionType.CAREER_2026)} className="glass p-8 rounded-3xl text-left hover:border-violet-500/50 transition-all group relative overflow-hidden flex flex-col h-72">
                <div className="p-3 bg-violet-600/20 rounded-xl w-fit mb-6 text-violet-400 group-hover:scale-110 transition-transform"><Briefcase size={28} /></div>
                <h3 className="text-2xl font-bold mb-2">Karir 2026</h3>
                <p className="text-slate-400 text-sm mb-4 flex-grow">Prediksi pekerjaanmu di masa depan lewat analisis CV.</p>
                <div className="flex items-center text-violet-400 font-bold">Mulai Prediksi <ChevronRight size={18} className="ml-1" /></div>
              </button>

              <button onClick={() => setActiveType(PredictionType.ALTER_EGO)} className="glass p-8 rounded-3xl text-left hover:border-amber-500/50 transition-all group relative overflow-hidden flex flex-col h-72">
                <div className="p-3 bg-amber-600/20 rounded-xl w-fit mb-6 text-amber-400 group-hover:scale-110 transition-transform"><Fingerprint size={28} /></div>
                <h3 className="text-2xl font-bold mb-2">Alter Ego</h3>
                <p className="text-slate-400 text-sm mb-4 flex-grow">Siapa jati diri rahasiamu sebenarnya? Prediksi lewat MBTI.</p>
                <div className="flex items-center text-amber-400 font-bold">Ungkap Sekarang <ChevronRight size={18} className="ml-1" /></div>
              </button>

              <button onClick={() => setActiveType(PredictionType.HOGWARTS)} className="glass p-8 rounded-3xl text-left hover:border-amber-500/50 transition-all group relative overflow-hidden flex flex-col h-72">
                <div className="p-3 bg-amber-600/20 rounded-xl w-fit mb-6 text-amber-400 group-hover:scale-110 transition-transform"><Wand2 size={28} /></div>
                <h3 className="text-2xl font-bold mb-2">Hogwarts Sorting</h3>
                <p className="text-slate-400 text-sm mb-4 flex-grow">Masuk asrama mana kamu? Analisis dari MBTI & wajah.</p>
                <div className="flex items-center text-amber-400 font-bold">Cek Asrama <ChevronRight size={18} className="ml-1" /></div>
              </button>

              <button onClick={() => setActiveType(PredictionType.LOOKALIKE)} className="glass p-8 rounded-3xl text-left hover:border-emerald-500/50 transition-all group relative overflow-hidden flex flex-col h-72">
                <div className="p-3 bg-emerald-600/20 rounded-xl w-fit mb-6 text-emerald-400 group-hover:scale-110 transition-transform"><ScanSearch size={28} /></div>
                <h3 className="text-2xl font-bold mb-2">Mirip Artis?</h3>
                <p className="text-slate-400 text-sm mb-4 flex-grow">Wajahmu mirip siapa? Cek artis kembaranmu & lihat fotonya.</p>
                <div className="flex items-center text-emerald-400 font-bold">Cek Kembaran <ChevronRight size={18} className="ml-1" /></div>
              </button>

              <button onClick={() => setActiveType(PredictionType.MARRIAGE_CHECK)} className="glass p-8 rounded-3xl text-left hover:border-rose-500/50 transition-all group relative overflow-hidden flex flex-col h-72">
                <div className="p-3 bg-rose-600/20 rounded-xl w-fit mb-6 text-rose-400 group-hover:scale-110 transition-transform"><Heart size={28} /></div>
                <h3 className="text-2xl font-bold mb-2">Kapan Nikah?</h3>
                <p className="text-slate-400 text-sm mb-4 flex-grow">Prediksi usia pernikahan dari vibrasi tahun lahir & foto.</p>
                <div className="flex items-center text-rose-400 font-bold">Cek Hasil <ChevronRight size={18} className="ml-1" /></div>
              </button>
            </div>
          </section>

          {/* User Topics Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users className="text-emerald-400" size={20} />
                <h2 className="text-xl font-bold">Oracle Kustom</h2>
              </div>
              {user?.role === 'admin' && (
                <button onClick={() => setShowCreateTopic(true)} className="flex items-center gap-2 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
                  <Plus size={18} /> Buat Oracle
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {customTopics.length > 0 ? (
                customTopics.map(topic => (
                  <div key={topic.id} className="relative group h-64">
                    <button onClick={() => { setActiveType(PredictionType.CUSTOM); setSelectedCustomTopic(topic); }} className="glass p-8 rounded-3xl text-left hover:border-emerald-500/50 transition-all group w-full flex flex-col h-full border-white/5">
                      <div className="p-3 bg-emerald-600/20 rounded-xl w-fit mb-6 text-emerald-400 group-hover:scale-110 transition-transform">
                        {topic.icon === 'Link2' ? <Link2 size={28} /> : <Sparkles size={28} />}
                      </div>
                      <h3 className="text-2xl font-bold mb-2">{topic.name}</h3>
                      <p className="text-slate-400 text-sm mb-4 flex-grow truncate">{topic.description}</p>
                      <div className="flex items-center text-emerald-400 font-bold italic text-sm">Gunakan Oracle Ini</div>
                    </button>
                    
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <button 
                        onClick={(e) => { e.stopPropagation(); shareTopic(topic); }} 
                        className={`p-2 rounded-full transition-all border ${shareSuccess === topic.id ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-slate-800/80 border-white/10 text-slate-400 hover:text-white'}`}
                        title="Bagikan Tautan"
                      >
                        <Share2 size={16} />
                      </button>
                      {user?.role === 'admin' && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); deleteTopic(topic.id); }} 
                          className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-full transition-all"
                          title="Hapus"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                    {shareSuccess === topic.id && (
                      <div className="absolute top-14 right-4 bg-emerald-500 text-white text-[10px] px-2 py-1 rounded-md animate-in fade-in slide-in-from-top-1">
                        Link Tersalin!
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="col-span-full py-12 text-center glass rounded-3xl border-dashed border-2 border-white/5">
                  <p className="text-slate-500 mb-2">Belum ada oracle kustom yang tersedia.</p>
                  {user?.role === 'admin' ? (
                    <button onClick={() => setShowCreateTopic(true)} className="text-emerald-400 font-bold hover:underline">Buat Oracle Pertama</button>
                  ) : (
                    <p className="text-xs text-slate-600 italic">Hanya Admin yang bisa menambah topik baru.</p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="glass p-8 rounded-3xl max-w-2xl mx-auto border border-white/5 shadow-2xl animate-in zoom-in-95 duration-300">
          <button onClick={() => { setActiveType(null); setSelectedCustomTopic(null); setError(null); }} className="mb-8 text-sm text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors">← Kembali ke Menu</button>
          
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">{selectedCustomTopic ? selectedCustomTopic.name : activeType === PredictionType.LOOKALIKE ? 'Siapa Kembaranmu?' : activeType === PredictionType.HOGWARTS ? 'Sorting Hat Hogwarts' : activeType === PredictionType.MARRIAGE_CHECK ? 'Prediksi Nikah' : activeType}</h2>
            <p className="text-slate-400">{selectedCustomTopic ? selectedCustomTopic.description : "Data kamu akan dianalisis secara mendalam oleh AI."}</p>
          </div>

          <form onSubmit={(e) => { 
            e.preventDefault(); 
            if (activeType === PredictionType.CAREER_2026) handlePrediction(activeType, careerForm);
            else if (activeType === PredictionType.ALTER_EGO) handlePrediction(activeType, alterEgoForm);
            else if (activeType === PredictionType.LOOKALIKE) handlePrediction(activeType, lookalikeForm);
            else if (activeType === PredictionType.HOGWARTS) handlePrediction(activeType, hogwartsForm);
            else if (activeType === PredictionType.MARRIAGE_CHECK) handlePrediction(activeType, marriageForm);
            else if (activeType === PredictionType.CUSTOM && selectedCustomTopic) handlePrediction(activeType, customForm, selectedCustomTopic);
          }} className="space-y-6">
            
            <div className="space-y-4">
              <div className="group">
                <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wider">Identitas</label>
                <input 
                  required 
                  type="text" 
                  placeholder="Siapa namamu?" 
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-violet-500 outline-none transition-all" 
                  value={activeType === PredictionType.CUSTOM ? customForm.name : activeType === PredictionType.CAREER_2026 ? careerForm.name : activeType === PredictionType.ALTER_EGO ? alterEgoForm.name : activeType === PredictionType.LOOKALIKE ? lookalikeForm.name : activeType === PredictionType.HOGWARTS ? hogwartsForm.name : marriageForm.name} 
                  onChange={e => {
                    if (activeType === PredictionType.CUSTOM) setCustomForm({...customForm, name: e.target.value});
                    else if (activeType === PredictionType.CAREER_2026) setCareerForm({...careerForm, name: e.target.value});
                    else if (activeType === PredictionType.ALTER_EGO) setAlterEgoForm({...alterEgoForm, name: e.target.value});
                    else if (activeType === PredictionType.LOOKALIKE) setLookalikeForm({...lookalikeForm, name: e.target.value});
                    else if (activeType === PredictionType.HOGWARTS) setHogwartsForm({...hogwartsForm, name: e.target.value});
                    else setMarriageForm({...marriageForm, name: e.target.value});
                  }}
                />
              </div>
              
              {activeType === PredictionType.CAREER_2026 && (
                <>
                  <div className="group">
                    <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wider">Profesi</label>
                    <input required type="text" placeholder="Jabatan Saat Ini" className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-violet-500 outline-none transition-all" value={careerForm.currentRole} onChange={e => setCareerForm({...careerForm, currentRole: e.target.value})}/>
                  </div>
                </>
              )}

              {activeType === PredictionType.MARRIAGE_CHECK && (
                <div className="group">
                  <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wider">Tahun Lahir</label>
                  <div className="relative">
                    <select 
                      required
                      className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-rose-500 transition-all appearance-none cursor-pointer" 
                      value={marriageForm.birthYear} 
                      onChange={e => setMarriageForm({...marriageForm, birthYear: e.target.value})}
                    >
                      {BIRTH_YEARS.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
                      <Calendar size={18} />
                    </div>
                  </div>
                </div>
              )}

              {(activeType === PredictionType.ALTER_EGO || activeType === PredictionType.HOGWARTS) && (
                <div className="group">
                  <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wider">MBTI Kamu</label>
                  <select 
                    className="w-full bg-slate-900 border border-white/10 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all" 
                    value={activeType === PredictionType.ALTER_EGO ? alterEgoForm.mbti : hogwartsForm.mbti} 
                    onChange={e => activeType === PredictionType.ALTER_EGO ? setAlterEgoForm({...alterEgoForm, mbti: e.target.value}) : setHogwartsForm({...hogwartsForm, mbti: e.target.value})}
                  >
                    {MBTI_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 ml-1 uppercase tracking-wider">
                  {activeType === PredictionType.CAREER_2026 ? 'Unggah CV (Wajib)' : 'Unggah Foto Wajah (Wajib)'}
                </label>
                <div className={`relative border-2 border-dashed rounded-3xl p-8 text-center transition-all ${
                  (careerForm.fileData || marriageForm.photoData || alterEgoForm.photoData || lookalikeForm.photoData || hogwartsForm.photoData || customForm.photoData) 
                  ? 'border-emerald-500/50 bg-emerald-500/5' 
                  : 'border-white/10 hover:border-violet-500/50 bg-white/5 hover:bg-white/[0.07]'
                }`}>
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    accept=".jpg,.jpeg,.png,.pdf" 
                    onChange={e => handleFileUpload(e, activeType === PredictionType.CUSTOM ? 'custom' : activeType === PredictionType.CAREER_2026 ? 'career' : activeType === PredictionType.ALTER_EGO ? 'alter' : activeType === PredictionType.LOOKALIKE ? 'lookalike' : activeType === PredictionType.HOGWARTS ? 'hogwarts' : 'marriage')}
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className={`p-4 rounded-2xl ${ (careerForm.fileData || marriageForm.photoData || alterEgoForm.photoData || lookalikeForm.photoData || hogwartsForm.photoData || customForm.photoData) ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                      {activeType === PredictionType.CAREER_2026 ? <FileText size={32} /> : activeType === PredictionType.LOOKALIKE ? <ScanSearch size={32} /> : activeType === PredictionType.HOGWARTS ? <Wand2 size={32} /> : <Camera size={32} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">
                        Klik atau seret file ke sini
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {activeType === PredictionType.CAREER_2026 ? "Gunakan PDF atau Gambar CV yang jelas." : "Gunakan foto wajah yang jelas."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* File Preview Display */}
                {activeType === PredictionType.CAREER_2026 && renderFilePreview(careerForm.fileData, 'career')}
                {activeType === PredictionType.MARRIAGE_CHECK && renderFilePreview(marriageForm.photoData, 'marriage')}
                {activeType === PredictionType.ALTER_EGO && renderFilePreview(alterEgoForm.photoData, 'alter')}
                {activeType === PredictionType.LOOKALIKE && renderFilePreview(lookalikeForm.photoData, 'lookalike')}
                {activeType === PredictionType.HOGWARTS && renderFilePreview(hogwartsForm.photoData, 'hogwarts')}
                {activeType === PredictionType.CUSTOM && renderFilePreview(customForm.photoData, 'custom')}
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-violet-500/20 disabled:opacity-50 active:scale-95">
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
              {loading ? "Menganalisis Takdir..." : "Buka Portal Oracle"}
            </button>
          </form>
          {error && <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-2xl text-center animate-in shake duration-300">{error}</div>}
        </div>
      )}

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass p-8 rounded-[2rem] w-full max-w-md relative animate-in zoom-in-95 duration-200 shadow-2xl border-white/10">
            <button onClick={() => setShowLogin(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"><X /></button>
            <div className="text-center mb-8">
              <div className="bg-amber-500/20 p-4 rounded-2xl w-fit mx-auto mb-4 text-amber-400"><Lock size={32} /></div>
              <h2 className="text-3xl font-bold">Admin Portal</h2>
              <p className="text-slate-500 text-sm mt-2">Masuk untuk mengelola Oracle kustom.</p>
            </div>
            <form onSubmit={login} className="space-y-4">
              <input required type="text" placeholder="Admin Username" className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all" value={loginForm.username} onChange={e => setLoginForm({...loginForm, username: e.target.value})}/>
              <input required type="password" placeholder="Admin Password" className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})}/>
              {loginError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl animate-in fade-in">{loginError}</div>}
              <button className="w-full bg-amber-600 hover:bg-amber-500 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-amber-500/20 active:scale-95">Verifikasi Akses</button>
            </form>
          </div>
        </div>
      )}

      {/* Create Topic Modal */}
      {showCreateTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass p-8 rounded-[2rem] w-full max-w-lg relative animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh] shadow-2xl border-white/10">
            <button onClick={() => setShowCreateTopic(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"><X /></button>
            <div className="mb-8 text-center">
              <div className="bg-emerald-500/20 p-4 rounded-2xl w-fit mx-auto mb-4 text-emerald-400"><Plus size={32} /></div>
              <h2 className="text-3xl font-bold text-white">Oracle Builder</h2>
              <p className="text-slate-500 text-sm mt-2">Rancang mesin prediksi pribadimu dalam hitungan detik.</p>
            </div>
            <form onSubmit={createTopic} className="space-y-6">
              <div className="space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest ml-1">
                    <MessageSquare size={14} className="text-emerald-400" />
                    Judul Prediksi
                  </label>
                  <input required type="text" placeholder="Contoh: Prediksi Malam Minggu" className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-slate-700" value={newTopicForm.name} onChange={e => setNewTopicForm({...newTopicForm, name: e.target.value})} />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest ml-1">
                    <Sparkles size={14} className="text-emerald-400" />
                    Instruksi AI (Prompt)
                  </label>
                  <textarea required rows={8} placeholder="Tentukan kepribadian AI (misal: sarkas, bijak, gaul) di awal prompt untuk hasil prediksi yang lebih khas!" className="w-full bg-slate-950/50 border border-white/10 rounded-2xl p-4 text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-slate-700 resize-none" value={newTopicForm.systemInstruction} onChange={e => setNewTopicForm({...newTopicForm, systemInstruction: e.target.value})} />
                </div>
              </div>
              <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-5 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-95">Simpan & Bagikan Prediksi</button>
            </form>
          </div>
        </div>
      )}

      <footer className="mt-20 py-12 border-t border-white/5 text-center">
        <div className="flex justify-center items-center gap-2 mb-4 opacity-50">
          <Sparkles size={16} />
          <span className="text-xs font-bold uppercase tracking-[0.2em]">Social Gathering Engine</span>
        </div>
        <p className="text-slate-600 text-sm">Nongkrong Oracle &copy; 2025 • Restricted Admin Portal</p>
      </footer>
    </div>
  );
};

export default App;

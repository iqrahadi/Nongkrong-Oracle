
import React, { useState } from 'react';
import { PredictionResult, PredictionType } from '../types';
import { Sparkles, Laugh, ShieldAlert, Share2, Copy, Check, MessageCircle, Type as TypeIcon, AlignLeft, User as UserIcon, Scan, ExternalLink, Shield, Zap, GraduationCap, Skull, Wand2, Loader2, Search, ImageIcon } from 'lucide-react';

interface Props {
  result: PredictionResult;
  onReset: () => void;
}

const HouseIcon = ({ house }: { house?: string }) => {
  switch (house) {
    case 'Gryffindor': return <Shield className="text-red-500" size={64} />;
    case 'Slytherin': return <Skull className="text-emerald-500" size={64} />;
    case 'Ravenclaw': return <Zap className="text-blue-500" size={64} />;
    case 'Hufflepuff': return <GraduationCap className="text-amber-400" size={64} />;
    default: return <Wand2 className="text-slate-500" size={64} />;
  }
};

const getThemeGradient = (result: PredictionResult) => {
  if (result.predictionType === PredictionType.HOGWARTS) {
    switch (result.house) {
      case 'Gryffindor': return 'from-red-600 to-amber-600';
      case 'Slytherin': return 'from-emerald-700 to-slate-800';
      case 'Ravenclaw': return 'from-blue-600 to-indigo-700';
      case 'Hufflepuff': return 'from-amber-400 to-slate-800';
    }
  }
  if (result.predictionType === PredictionType.CAREER_2026) return 'from-violet-500 to-indigo-600';
  if (result.predictionType === PredictionType.MARRIAGE_CHECK) return 'from-rose-500 to-pink-600';
  if (result.predictionType === PredictionType.LOOKALIKE) return 'from-emerald-500 to-teal-600';
  return 'from-violet-400 to-fuchsia-400';
};

const getAnalysisLabel = (type: PredictionType) => {
  switch (type) {
    case PredictionType.CAREER_2026: return 'Analisis Potensi Karir';
    case PredictionType.HOGWARTS: return 'Analisis Karakter Magis';
    case PredictionType.LOOKALIKE: return 'Analisis Biometrik Wajah';
    case PredictionType.MARRIAGE_CHECK: return 'Analisis Aura Romansa';
    case PredictionType.ALTER_EGO: return 'Analisis Jati Diri';
    default: return 'Analisis Oracle';
  }
};

export const PredictCard: React.FC<Props> = ({ result, onReset }) => {
  const [activeTab, setActiveTab] = useState<'serius' | 'bercanda'>('bercanda');
  const [lengthMode, setLengthMode] = useState<'pendek' | 'panjang'>('pendek');
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const getActiveContent = () => {
    const key = `${activeTab}_${lengthMode}` as keyof PredictionResult;
    return result[key as keyof PredictionResult] || "Konten tidak ditemukan.";
  };

  const getShareText = () => {
    const content = getActiveContent();
    const prefix = result.verdict ? `VONIS: ${result.verdict}\n` : "Prediksi Masa Depan: ";
    return `${prefix}"${content}"\n\nCek nasibmu di Nongkrong Oracle! ✨`;
  };

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(getShareText())}`, '_blank');
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(getShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {}
  };

  const isHogwarts = result.predictionType === PredictionType.HOGWARTS;
  const isLookalike = result.predictionType === PredictionType.LOOKALIKE;
  const isCareer = result.predictionType === PredictionType.CAREER_2026;

  // Clean the facialAnalysis text in case AI leaked prefixes like "Analisis Potensi Karir:"
  const displayAnalysis = result.facialAnalysis?.replace(/^(Analisis|Vonis|Hasil|Prediksi)[^:]*:\s*/i, '');

  return (
    <div className="w-full max-w-2xl mx-auto glass p-6 md:p-8 rounded-[2.5rem] animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className={`absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br ${getThemeGradient(result)} opacity-10 blur-[100px] rounded-full`}></div>
      
      <div className="text-center mb-10 relative z-10">
        <h2 className={`text-4xl md:text-6xl font-black italic uppercase tracking-tighter neon-text bg-gradient-to-r ${getThemeGradient(result)} bg-clip-text text-transparent mb-4 leading-none`}>
          {result.verdict ? `VONIS: ${result.verdict}` : "PREDIKSI ORACLE"}
        </h2>
        <div className="flex items-center justify-center gap-2">
          <div className="h-px w-8 bg-slate-700"></div>
          <p className="text-slate-500 text-[9px] font-bold tracking-[0.4em] uppercase">Analisis Eksklusif Nongkrong Oracle</p>
          <div className="h-px w-8 bg-slate-700"></div>
        </div>
      </div>

      {/* Specialty Visuals */}
      {isHogwarts && result.house && (
        <div className="mb-10 flex flex-col items-center gap-4 animate-in zoom-in-90 duration-500">
          <div className="p-8 bg-white/5 rounded-full border border-white/10 shadow-2xl relative group">
             <div className={`absolute inset-0 bg-gradient-to-br ${getThemeGradient(result)} opacity-20 rounded-full blur-2xl`}></div>
             <HouseIcon house={result.house} />
          </div>
          <p className={`text-3xl font-black tracking-[0.2em] uppercase ${getThemeGradient(result).split(' ')[1].replace('to-', 'text-')}`}>
            {result.house}
          </p>
        </div>
      )}

      {isLookalike && (
        <div className="mb-10 flex flex-col items-center gap-6 animate-in fade-in duration-500">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full">
             <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden border-2 border-white/10 shadow-xl bg-slate-900">
                    {result.userImageBase64 ? (
                      <img src={`data:image/jpeg;base64,${result.userImageBase64}`} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><UserIcon size={40} className="text-slate-600" /></div>
                    )}
                    <div className="absolute top-0 left-0 bg-emerald-600 text-[8px] font-bold px-2 py-1 uppercase rounded-br-lg text-white">Wajah Anda</div>
                </div>
             </div>

             <div className="flex flex-col items-center gap-2">
                <div className="bg-emerald-600/20 p-3 rounded-full text-emerald-400 border border-emerald-500/30 animate-pulse">
                  <Scan size={24} />
                </div>
                <div className="h-8 w-px bg-gradient-to-b from-emerald-500/50 to-transparent"></div>
             </div>

             <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl bg-slate-900 flex flex-col">
                    {!imgError && result.celebrityImageUrl ? (
                       <img 
                        src={result.celebrityImageUrl} 
                        alt={result.celebrityName} 
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover" 
                       />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                        <ImageIcon size={32} className="text-slate-700 mb-1" />
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter leading-tight">Foto Gagal Dimuat</p>
                      </div>
                    )}
                    <div className="absolute top-0 right-0 bg-emerald-600 text-[8px] font-bold px-2 py-1 uppercase rounded-br-lg text-white">Artis Terkait</div>
                    <div className="absolute bottom-0 inset-x-0 bg-black/80 backdrop-blur-sm py-2 px-2 text-center border-t border-white/5">
                      <p className="text-[10px] font-black text-white truncate uppercase tracking-wider">{result.celebrityName || "Mencari..."}</p>
                    </div>
                </div>
             </div>
          </div>
          
          <div className="w-full max-w-sm flex flex-col gap-3">
             <a 
                href={`https://www.google.com/search?q=${encodeURIComponent(result.celebrityName || '')}&tbm=isch`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase rounded-xl transition-all shadow-lg shadow-emerald-600/20"
              >
                <ExternalLink size={14} /> Lihat Lebih Banyak Foto di Google
              </a>
          </div>
        </div>
      )}

      {/* User Photo for Career/Other */}
      {result.userImageBase64 && !isLookalike && !isHogwarts && (
        <div className="mb-10 flex flex-col items-center gap-3 animate-in fade-in duration-500">
            <div className="relative w-32 h-32 rounded-[2rem] overflow-hidden border-4 border-white/5 shadow-2xl">
                <img src={`data:image/jpeg;base64,${result.userImageBase64}`} alt="User" className="w-full h-full object-cover" />
                <div className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent`}></div>
            </div>
            {isCareer && <p className="text-[10px] text-violet-400 uppercase font-black tracking-[0.2em] animate-pulse">Scanning Potential...</p>}
        </div>
      )}

      {/* Analysis Section - strictly context sensitive */}
      <div className="w-full max-w-lg mx-auto space-y-3 mb-8 relative z-10">
        {displayAnalysis && displayAnalysis !== "null" && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center shadow-inner group hover:bg-white/10 transition-all border-dashed">
            <p className="text-[9px] font-black text-slate-500 group-hover:text-violet-400 uppercase tracking-[0.3em] mb-3 transition-colors">
              {getAnalysisLabel(result.predictionType)}
            </p>
            <p className="text-sm text-slate-200 font-medium leading-relaxed italic">
              "{displayAnalysis}"
            </p>
          </div>
        )}
      </div>

      {/* Result Toggle */}
      <div className="flex gap-2 p-1.5 bg-slate-950/50 rounded-2xl mb-6 border border-white/5 shadow-inner">
        <button onClick={() => setActiveTab('bercanda')} className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider ${activeTab === 'bercanda' ? 'bg-fuchsia-600 text-white shadow-xl shadow-fuchsia-600/20' : 'text-slate-500 hover:text-slate-300'}`}>
          <Laugh size={16} /> Gaya Santai
        </button>
        <button onClick={() => setActiveTab('serius')} className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider ${activeTab === 'serius' ? 'bg-violet-600 text-white shadow-xl shadow-violet-600/20' : 'text-slate-500 hover:text-slate-300'}`}>
          <Sparkles size={16} /> Gaya Serius
        </button>
      </div>

      <div className="flex justify-center gap-4 mb-8">
        <div className="inline-flex p-1 bg-white/5 rounded-full border border-white/5 shadow-inner">
          <button onClick={() => setLengthMode('pendek')} className={`px-5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${lengthMode === 'pendek' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-600'}`}>Singkat</button>
          <button onClick={() => setLengthMode('panjang')} className={`px-5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${lengthMode === 'panjang' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-600'}`}>Mendalam</button>
        </div>
      </div>

      {/* Main Content Box */}
      <div className="min-h-[160px] flex items-center justify-center p-8 bg-slate-900/40 rounded-[2rem] border border-white/5 relative group">
        <div className={`absolute inset-0 bg-gradient-to-br ${getThemeGradient(result)} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-1000`}></div>
        <p className="text-xl md:text-2xl leading-relaxed text-slate-100 italic text-center font-medium whitespace-pre-wrap relative z-10">
          "{getActiveContent()}"
        </p>
      </div>

      {/* Footer Buttons */}
      <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4">
        <button onClick={shareToWhatsApp} className="flex items-center justify-center gap-2 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl transition-all text-[11px] font-black uppercase tracking-wider shadow-lg shadow-emerald-500/10 active:scale-95">
          <MessageCircle size={18} /> WhatsApp
        </button>
        <button onClick={copyToClipboard} className="flex items-center justify-center gap-2 py-4 bg-white/5 hover:bg-white/10 text-slate-300 rounded-2xl transition-all text-[11px] font-black uppercase tracking-wider border border-white/5 active:scale-95">
          {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
          {copied ? "Copied" : "Salin Teks"}
        </button>
        <button onClick={onReset} className="col-span-2 md:col-span-1 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all active:scale-95">
          Home
        </button>
      </div>
    </div>
  );
};

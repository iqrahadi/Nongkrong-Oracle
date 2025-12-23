
import { GoogleGenAI, Type } from "@google/genai";
import { PredictionResult, PredictionType, CustomTopic } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPrediction = async (
  type: PredictionType, 
  data: any,
  customTopic?: CustomTopic
): Promise<PredictionResult> => {
  const model = 'gemini-3-flash-preview';

  let systemInstruction = "";
  let contents: any = [];
  let useSearch = false;

  const baseInstructions = `
    You MUST provide 4 versions of the output:
    - 'serius_pendek': One concise sentence.
    - 'serius_panjang': A detailed analysis.
    - 'bercanda_pendek': A roast/meme-like version.
    - 'bercanda_panjang': A hilarious detailed scenario.
    - 'verdict': A short (1-3 words) final result or name.
    - 'facialAnalysis': A one-sentence descriptive analysis.
    
    STRICT RULE: DO NOT include prefixes like "Analisis Potensi Karir:", "Hasil:", or "Vonis:" inside the field values. Just the content.
    Language: Indonesian.
  `;

  if (type === PredictionType.CAREER_2026) {
    systemInstruction = `You are a Brutally Honest Senior Career Strategist & Roast Master. 
    STRICT RULE: Analyze the user's current role and ESPECIALLY the uploaded CV/document with high precision.
    The prediction for 2026 MUST be deeply contextual to the specific experiences, typo, or layout found in their CV.
    
    For 'bercanda_pendek' and 'bercanda_panjang': Give them a savage ROAST based on their CV content (e.g., "Pengalaman 5 tahun tapi masih pakai font Comic Sans?", or roasting their specific generic job descriptions). Be funny but sharp.
    
    For 'serius_panjang': Provide a professional roadmap for 2026 based on their actual trajectory found in the document.
    
    In 'facialAnalysis', provide a sharp professional assessment of their "Market Value" based on the CV analysis.
    DO NOT mention celebrities, lookalikes, or magic.
    ${baseInstructions}`;
    
    const parts: any[] = [{ text: `Analisis Roadmap Karir 2026. 
    Nama: ${data.name}. 
    Jabatan Saat Ini: ${data.currentRole}. 
    SUMBER UTAMA: Gunakan dokumen terlampir (CV) untuk membedah karir mereka. Berikan roasting yang pedas di tab bercanda berdasarkan isi CV mereka.` }];
    
    if (data.fileData) {
      parts.push({ inlineData: { data: data.fileData.data, mimeType: data.fileData.mimeType } });
    }
    
    contents = { parts };
  } else if (type === PredictionType.HOGWARTS) {
    systemInstruction = `Anda adalah Topi Seleksi (Sorting Hat) yang bijaksana dan sedikit misterius dari Hogwarts. 
    STRICT RULE: Gunakan gaya bahasa yang sangat kental dengan dunia sihir Harry Potter. 
    Fokuslah pada sifat-sifat fundamental: Gryffindor (keberanian, tekad), Slytherin (ambisi, kecerdikan), Ravenclaw (kecerdasan, kreativitas), dan Hufflepuff (kesetiaan, kerja keras).
    Dalam 'facialAnalysis', gunakan istilah seperti 'Legilimency' atau 'membaca isi pikiran' untuk mendeskripsikan aura magis pengguna (misal: "Aku melihat sisa-sisa ramuan kecerdasan dalam binar matamu").
    'serius_panjang' harus menjelaskan mengapa mereka cocok di asrama tersebut berdasarkan MBTI dan fitur wajah mereka, sertakan elemen Hogwarts seperti ruang rekreasi atau mata pelajaran sihir favorit.
    'bercanda_panjang' harus berisi skenario lucu di Hogwarts (misal: "Kau pasti akan dihukum oleh Snape karena mencoba menyihir kuali menjadi popcorn").
    'verdict' HARUS berupa nama asrama.
    JANGAN menyebut karir dunia nyata atau kemiripan artis.
    ${baseInstructions}`;
    const parts: any[] = [{ text: `Sortir asrama Hogwarts untuk siswa baru ini. Nama: ${data.name}, MBTI: ${data.mbti}. Lihatlah ke dalam pikiran dan jiwa mereka untuk menentukan tempat mereka di Hogwarts.` }];
    if (data.photoData) parts.push({ inlineData: { data: data.photoData.data, mimeType: data.photoData.mimeType } });
    contents = { parts };
  } else if (type === PredictionType.LOOKALIKE) {
    useSearch = true;
    systemInstruction = `You are a World-Class Biometric Facial Match Expert. 
    STRICT RULE: ONLY find an ACTUAL celebrity lookalike. 
    STRICT RULE FOR IMAGES: You MUST search for a DIRECT IMAGE URL (ending in .jpg, .png, or .jpeg). 
    PRIORITIZE links from "wikimedia.org" or public domain sites because they allow hotlinking. 
    AVOID links from social media (Instagram, etc.) or news sites that block images.
    In 'facialAnalysis', describe ONLY the biometrical similarities (e.g., "Struktur rahang dan tatapan mata yang sangat identik dengan sang artis").
    DO NOT mention careers or magic.
    ${baseInstructions}`;
    const parts: any[] = [{ text: `Cari kembaran artis paling akurat melalui analisis biometrik wajah. Cari URL foto asli artis tersebut yang BISA DI AKSES LANGSUNG (Direct Image Link). Utamakan dari Wikimedia Commons. Nama: ${data.name}` }];
    if (data.photoData) parts.push({ inlineData: { data: data.photoData.data, mimeType: data.photoData.mimeType } });
    contents = { parts };
  } else if (type === PredictionType.MARRIAGE_CHECK) {
    systemInstruction = `Oracle Jodoh. STRICT RULE: Only predict love and marriage life. 
    STRICT RULE FOR VERDICT: The verdict MUST ONLY be the PREDICTED AGE when they will get married in the future (e.g., "Usia 28 Tahun" or "Menikah di Usia 31"). 
    DO NOT return their current age. Predict a realistic or funny future age based on their vibe.
    In 'facialAnalysis', describe their romantic aura and charm (e.g., "Aura yang sangat 'family-oriented' tapi butuh sedikit keberanian untuk menyapa jodoh").
    DO NOT mention career or Hogwarts.
    ${baseInstructions}`;
    const parts: any[] = [{ text: `Kapan nikah? Nama: ${data.name}, Tahun Lahir: ${data.birthYear}. Berdasarkan wajah and data ini, hitung umur dia sekarang, lalu berikan PREDIKSI di umur berapa dia akan menikah nanti. Ingat: Berikan PREDIKSI umur masa depan di field verdict.` }];
    if (data.photoData) parts.push({ inlineData: { data: data.photoData.data, mimeType: data.photoData.mimeType } });
    contents = { parts };
  } else if (type === PredictionType.ALTER_EGO) {
    systemInstruction = `Persona Revealer. STRICT RULE: Internal personality only. 
    In 'facialAnalysis', describe the 'soul' essence (e.g., "Jiwa petualang yang tersembunyi di balik penampilan tenang").
    ${baseInstructions}`;
    const parts: any[] = [{ text: `Alter Ego saya? Nama: ${data.name}, MBTI: ${data.mbti}` }];
    if (data.photoData) parts.push({ inlineData: { data: data.photoData.data, mimeType: data.photoData.mimeType } });
    contents = { parts };
  } else if (type === PredictionType.CUSTOM && customTopic) {
    systemInstruction = `${customTopic.systemInstruction} 
    STRICT RULE: Stick ONLY to this topic. 
    In 'facialAnalysis', provide a topic-relevant observation.
    ${baseInstructions}`;
    const parts: any[] = [{ text: `Nama: ${data.name}` }];
    if (data.photoData) parts.push({ inlineData: { data: data.photoData.data, mimeType: data.photoData.mimeType } });
    contents = { parts };
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          serius_pendek: { type: Type.STRING },
          serius_panjang: { type: Type.STRING },
          bercanda_pendek: { type: Type.STRING },
          bercanda_panjang: { type: Type.STRING },
          verdict: { type: Type.STRING },
          celebrityName: { type: Type.STRING },
          celebrityImageUrl: { type: Type.STRING },
          facialAnalysis: { type: Type.STRING },
          house: { type: Type.STRING, enum: ['Gryffindor', 'Slytherin', 'Ravenclaw', 'Hufflepuff'] },
        },
        required: ["serius_pendek", "serius_panjang", "bercanda_pendek", "bercanda_panjang", "verdict", "facialAnalysis"],
      },
      tools: useSearch ? [{ googleSearch: {} }] : undefined,
    },
  });

  let result: any;
  try {
    result = JSON.parse(response.text.trim());
    result.predictionType = type;
    
    // Safety check to remove any AI-injected prefixes from facialAnalysis
    if (result.facialAnalysis) {
      result.facialAnalysis = result.facialAnalysis.replace(/^(Analisis|Vonis|Hasil|Prediksi)[^:]*:\s*/i, '');
    }

    if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
      result.groundingUrls = response.candidates[0].groundingMetadata.groundingChunks
        .filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({ title: chunk.web.title, uri: chunk.web.uri }));
    }
  } catch (e) {
    console.error("Parse Error", e);
    return {
      predictionType: type,
      serius_pendek: "Takdir sedang memproses...",
      serius_panjang: "Oracle butuh waktu untuk bermeditasi.",
      bercanda_pendek: "Server kaget liat nasibmu.",
      bercanda_panjang: "AI kami milih pensiun dini setelah liat profil kamu.",
      verdict: "Unknown",
      facialAnalysis: "Data tidak terbaca."
    };
  }

  if (data.photoData || (data.fileData && data.fileData.mimeType.startsWith('image/'))) {
    result.userImageBase64 = data.photoData?.data || data.fileData?.data;
  }

  return result;
};

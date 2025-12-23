
export enum PredictionType {
  CAREER_2026 = 'CAREER_2026',
  RESIGN_CHECK = 'RESIGN_CHECK',
  MARRIAGE_CHECK = 'MARRIAGE_CHECK',
  ALTER_EGO = 'ALTER_EGO',
  LOOKALIKE = 'LOOKALIKE',
  HOGWARTS = 'HOGWARTS',
  CUSTOM = 'CUSTOM'
}

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface CustomTopic {
  id: string;
  creatorId: string;
  name: string;
  description: string;
  systemInstruction: string;
  icon: string; // Lucide icon name string
}

export interface FileData {
  data: string;
  mimeType: string;
  fileName?: string;
}

export interface PredictionResult {
  predictionType: PredictionType; // Added to distinguish context in UI
  serius_pendek: string;
  serius_panjang: string;
  bercanda_pendek: string;
  bercanda_panjang: string;
  verdict?: string;
  celebrityName?: string;
  celebrityBase64?: string;
  celebrityImageUrl?: string; // New field for real-world image URLs
  userImageBase64?: string; 
  facialAnalysis?: string; 
  house?: 'Gryffindor' | 'Slytherin' | 'Ravenclaw' | 'Hufflepuff';
  groundingUrls?: { title: string; uri: string }[];
}

export interface CareerForm {
  name: string;
  currentRole: string;
  fileData?: FileData;
}

export interface ResignForm {
  currentSalary: string;
  mentalHealth: number;
  bossLevel: string;
  reason: string;
}

export interface MarriageForm {
  name: string;
  birthYear: string;
  status: string;
  photoData?: FileData;
}

export interface AlterEgoForm {
  name: string;
  mbti: string;
  photoData?: FileData;
}

export interface HogwartsForm {
  name: string;
  mbti: string;
  photoData?: FileData;
}

export interface LookalikeForm {
  name: string;
  photoData?: FileData;
}

export interface CustomForm {
  name: string;
  photoData?: FileData;
}

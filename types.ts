
export enum View {
  CHAT = 'chat',
  IMAGE = 'image',
  VIDEO = 'video',
  GALLERY = 'gallery',
  ABOUT = 'about'
}

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export interface Creation {
  id: string;
  type: 'image' | 'video';
  url: string;
  prompt: string;
  timestamp: number;
}

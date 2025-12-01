export interface User {
    fullName: string | null;
    email: string;
  }
  
  export interface Category {
    id: string;
    name: string;
  }
  
  export interface Post {
    id: string;
    title: string;
    content: string;
    imageUrl: string | null;
    createdAt: string;
    user: User;           // Yazarı 
    category: Category | null; // Kategorisi 
  }

  export interface Message {
    id: string;
    name: string;
    subject: string;
    email: string | null;
    phoneNumber: string;
    messageContent: string;
    isRead: boolean;
    createdAt: string;
  }
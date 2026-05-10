export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  type: 'digital' | 'physical';
  category: string;
  biblicalPassage?: string;
  introduction?: string;
  topics?: string[];
  fullContent?: string;
  hidden?: boolean;
}

export interface ContactInfo {
  name: string;
  phone: string;
  email: string;
  cnpj: string;
  whatsapp?: string;
}

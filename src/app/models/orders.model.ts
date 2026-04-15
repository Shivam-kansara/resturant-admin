export interface Orders {
  id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  totalPrice: number;
  status: string;
  items?: {
    name: string;
    price: number;
    qty: number;
    imageUrl: string;
  }[];
}
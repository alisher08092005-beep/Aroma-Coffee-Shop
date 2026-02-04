
export enum Category {
  HotCoffee = 'Hot Coffee',
  ColdCoffee = 'Cold Coffee',
  Tea = 'Tea',
  Pastries = 'Pastries',
  Desserts = 'Desserts'
}

export type CoffeeSize = 'Small' | 'Medium' | 'Large';
export type MilkType = 'Whole' | 'Oat' | 'Almond' | 'Soy' | 'None';
export type SugarLevel = 'None' | 'Low' | 'Medium' | 'High';

export interface Customization {
  size: CoffeeSize;
  milk: MilkType;
  sugar: SugarLevel;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  stock: number;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  customization?: Customization;
}

export enum OrderStatus {
  Pending = 'Pending',
  Preparing = 'Preparing',
  Ready = 'Ready',
  Completed = 'Completed',
  Cancelled = 'Cancelled'
}

export type OrderType = 'Pickup' | 'Delivery';

export interface Order {
  id: string;
  userId?: string; // Link to user
  customerName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  orderType: OrderType;
  deliveryAddress?: string;
  deliveryFee?: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  loyaltyPoints: number;
  favorites: string[]; // Array of MenuItem IDs
}

export interface Reservation {
  id: string;
  name: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  notes?: string;
  status: 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  minThreshold: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  image: string;
  category: 'Tips' | 'News' | 'Culture';
}

export type ViewMode = 'Storefront' | 'Admin' | 'Profile' | 'Gallery' | 'History';

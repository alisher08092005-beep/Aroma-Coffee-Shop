import { Category, MenuItem, InventoryItem, BlogPost } from './types';

export const INITIAL_MENU: MenuItem[] = [
  // HOT COFFEE
  {
    id: '1',
    name: 'Espresso Romano',
    description: 'Classic single shot espresso with a hint of lemon zest for a vibrant awakening.',
    price: 3.50,
    category: Category.HotCoffee,
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=800&auto=format&fit=crop',
    stock: 50
  },
  {
    id: '2',
    name: 'Vanilla Oat Latte',
    description: 'Silky smooth oat milk paired with premium Madagascar vanilla beans.',
    price: 5.75,
    category: Category.HotCoffee,
    image: 'https://images.unsplash.com/photo-1593444202241-24da704e405a?q=80&w=800&auto=format&fit=crop',
    stock: 30
  },
  {
    id: '10',
    name: 'Cappuccino Classico',
    description: 'Perfectly balanced espresso with equal parts steamed milk and airy foam.',
    price: 4.50,
    category: Category.HotCoffee,
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=800&auto=format&fit=crop',
    stock: 40
  },
  {
    id: '11',
    name: 'Flat White',
    description: 'Velvety micro-foam poured over a double ristretto shot.',
    price: 4.80,
    category: Category.HotCoffee,
    image: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?q=80&w=800&auto=format&fit=crop',
    stock: 35
  },

  // COLD COFFEE
  {
    id: '5',
    name: 'Cold Brew Reserve',
    description: '24-hour steeped single-origin Ethiopian beans with chocolatey notes.',
    price: 5.25,
    category: Category.ColdCoffee,
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=800&auto=format&fit=crop',
    stock: 40
  },
  {
    id: '7',
    name: 'Iced Caramel Cloud',
    description: 'Whipped espresso with sea salt caramel and fluffy cold foam.',
    price: 6.25,
    category: Category.ColdCoffee,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=800&auto=format&fit=crop',
    stock: 15
  },
  {
    id: '12',
    name: 'Nitro Cold Brew',
    description: 'Velvety cold brew infused with nitrogen for a creamy, stout-like finish.',
    price: 5.95,
    category: Category.ColdCoffee,
    image: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?q=80&w=800&auto=format&fit=crop',
    stock: 20
  },

  // TEA
  {
    id: '3',
    name: 'Matcha Ritual',
    description: 'Ceremonial grade matcha whisked to perfection for steady energy.',
    price: 6.00,
    category: Category.Tea,
    image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?q=80&w=800&auto=format&fit=crop',
    stock: 20
  },
  {
    id: '6',
    name: 'Earl Grey Lavender',
    description: 'Fragrant black tea with oil of bergamot and dried lavender buds.',
    price: 4.25,
    category: Category.Tea,
    image: 'https://images.unsplash.com/photo-1544787210-2211dca21667?q=80&w=800&auto=format&fit=crop',
    stock: 25
  },
  {
    id: '13',
    name: 'Hibiscus Berry Iced Tea',
    description: 'Refreshing herbal blend with wild berries and a citrus twist.',
    price: 4.95,
    category: Category.Tea,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=800&auto=format&fit=crop',
    stock: 30
  },

  // PASTRIES
  {
    id: '4',
    name: 'Almond Croissant',
    description: 'Twice-baked butter croissant filled with rich almond frangipane.',
    price: 4.50,
    category: Category.Pastries,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop',
    stock: 12
  },
  {
    id: '14',
    name: 'Pain au Chocolat',
    description: 'Flaky sourdough pastry with two batons of dark French chocolate.',
    price: 4.25,
    category: Category.Pastries,
    image: 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?q=80&w=800&auto=format&fit=crop',
    stock: 15
  },
  {
    id: '9',
    name: 'Lemon Blueberry Scone',
    description: 'Fresh wild blueberries with a zesty lemon glaze infusion.',
    price: 3.75,
    category: Category.Pastries,
    image: 'https://images.unsplash.com/photo-1506459225024-1428097a7e18?q=80&w=800&auto=format&fit=crop',
    stock: 20
  },
  {
    id: '15',
    name: 'Cinnamon Swirl',
    description: 'Warm pastry layers spiraled with Ceylon cinnamon and brown sugar.',
    price: 4.00,
    category: Category.Pastries,
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?q=80&w=800&auto=format&fit=crop',
    stock: 18
  },

  // DESSERTS & CAKES
  {
    id: '8',
    name: 'Dark Chocolate Tart',
    description: 'Velvety 70% dark chocolate ganache in a buttery shortbread crust.',
    price: 7.50,
    category: Category.Desserts,
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?q=80&w=800&auto=format&fit=crop',
    stock: 8
  },
  {
    id: '16',
    name: 'Classic Tiramisu',
    description: 'Layers of espresso-soaked ladyfingers and creamy mascarpone.',
    price: 8.50,
    category: Category.Desserts,
    image: 'https://images.unsplash.com/photo-1542326237-94b1c5a538d4?q=80&w=800&auto=format&fit=crop',
    stock: 6
  },
  {
    id: '17',
    name: 'New York Cheesecake',
    description: 'Dense and creamy cheesecake with a graham cracker base and berry compote.',
    price: 7.95,
    category: Category.Desserts,
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=800&auto=format&fit=crop',
    stock: 10
  },
  {
    id: '18',
    name: 'Red Velvet Slice',
    description: 'Luxurious red cocoa sponge with smooth cream cheese frosting.',
    price: 7.25,
    category: Category.Desserts,
    image: 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?q=80&w=800&auto=format&fit=crop',
    stock: 12
  }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'i1', name: 'Coffee Beans (House Blend)', quantity: 25, unit: 'kg', minThreshold: 5 },
  { id: 'i2', name: 'Oat Milk', quantity: 12, unit: 'L', minThreshold: 10 },
  { id: 'i3', name: 'Whole Milk', quantity: 45, unit: 'L', minThreshold: 15 },
  { id: 'i4', name: 'Vanilla Syrup', quantity: 5, unit: 'bottles', minThreshold: 2 },
  { id: 'i5', name: 'Paper Cups (12oz)', quantity: 500, unit: 'pcs', minThreshold: 100 },
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    title: 'Mastering the V60 Pour Over',
    excerpt: 'Discover the secrets to a perfectly balanced cup using the classic V60 method. It’s all in the bloom.',
    author: 'Elena Rossi',
    date: 'Oct 24, 2024',
    image: 'https://images.unsplash.com/photo-1544145945-f904253d0c7b?q=80&w=800&auto=format&fit=crop',
    category: 'Tips',
    content: ''
  },
  {
    id: 'b2',
    title: 'The Rise of Regenerative Coffee Farming',
    excerpt: 'How we are partnering with farmers in Ethiopia to restore soil health and produce better beans.',
    author: 'Marco Silva',
    date: 'Oct 20, 2024',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop',
    category: 'News',
    content: ''
  }
];

export const SALES_CHART_DATA = [
  { name: 'Mon', sales: 400 },
  { name: 'Tue', sales: 300 },
  { name: 'Wed', sales: 500 },
  { name: 'Thu', sales: 280 },
  { name: 'Fri', sales: 590 },
  { name: 'Sat', sales: 800 },
  { name: 'Sun', sales: 750 },
];
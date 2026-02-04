
import React, { useState, useMemo, useRef } from 'react';
import { MenuItem, Category, Order, OrderItem, OrderStatus, Reservation, Customization, CoffeeSize, User, OrderType } from '../types';
import { getBaristaRecommendation } from '../services/geminiService';
import { INITIAL_BLOG_POSTS } from '../constants';

interface StorefrontProps {
  menu: MenuItem[];
  orders: Order[];
  currentUser: User | null;
  cart: OrderItem[];
  setCart: React.Dispatch<React.SetStateAction<OrderItem[]>>;
  favorites: string[];
  onPlaceOrder: (order: Order) => void;
  onMakeReservation: (res: Reservation) => void;
  isResModalOpen: boolean;
  setIsResModalOpen: (open: boolean) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  onToggleFavorite: (itemId: string) => void;
}

const ImageWithFallback: React.FC<{ src: string, alt: string, className?: string }> = ({ src, alt, className = "" }) => {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  return (
    <div className={`relative overflow-hidden bg-[#f3f0ec] flex items-center justify-center ${className}`}>
      {loading && !error && (
        <div className="absolute inset-0 animate-pulse bg-[#f3f0ec] z-10 flex items-center justify-center">
          <div className="w-10 h-10 border-[3px] border-[#d4a373]/10 border-t-[#d4a373] rounded-full animate-spin"></div>
        </div>
      )}
      {!error ? (
        <img
          src={src}
          alt={alt}
          className={`w-full h-full object-cover transition-opacity duration-700 ease-in-out ${loading ? 'opacity-0' : 'opacity-100'}`}
          onLoad={() => setLoading(false)}
          onError={() => { setError(true); setLoading(false); }}
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-[#d4a373] p-6 text-center bg-[#fcfaf7] w-full h-full">
          <span className="text-4xl mb-3 opacity-60">☕</span>
          <span className="text-[9px] font-black uppercase tracking-[0.2em] opacity-40">{alt}</span>
        </div>
      )}
    </div>
  );
};

const DELIVERY_FEE = 4.99;

const Storefront: React.FC<StorefrontProps> = ({ 
  menu, 
  currentUser,
  cart,
  setCart,
  favorites,
  onPlaceOrder, 
  onMakeReservation,
  isResModalOpen,
  setIsResModalOpen,
  isCartOpen, 
  setIsCartOpen,
  onToggleFavorite
}) => {
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'Cart' | 'Confirmation'>('Cart');
  const [orderType, setOrderType] = useState<OrderType>('Pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [isProcessingOrder, setIsProcessingOrder] = useState(false);
  const [addressError, setAddressError] = useState(false);
  
  const [aiPreference, setAiPreference] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [selectedGalleryImg, setSelectedGalleryImg] = useState<string | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [reservationSubmitted, setReservationSubmitted] = useState(false);

  const [itemToCustomize, setItemToCustomize] = useState<MenuItem | null>(null);
  const [currentCustomization, setCurrentCustomization] = useState<Customization>({
    size: 'Medium',
    milk: 'Whole',
    sugar: 'Medium'
  });

  const menuRef = useRef<HTMLDivElement>(null);

  const filteredMenu = useMemo(() => {
    return menu.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [menu, activeCategory, searchQuery]);

  const handleAiRecommendation = async () => {
    if (!aiPreference) return;
    setIsAiLoading(true);
    const detailedMenuString = menu.map(item => `- ${item.name}: ${item.description} (Category: ${item.category})`).join('\n');
    const recommendation = await getBaristaRecommendation(aiPreference, detailedMenuString);
    setAiResponse(recommendation);
    setIsAiLoading(false);
  };

  const handleReservationSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const newRes: Reservation = {
      id: Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      email: fd.get('email') as string,
      date: fd.get('date') as string,
      time: fd.get('time') as string,
      guests: Number(fd.get('guests')),
      status: 'Pending'
    };
    onMakeReservation(newRes);
    setReservationSubmitted(true);
    setTimeout(() => { 
      setIsResModalOpen(false); 
      setReservationSubmitted(false); 
    }, 2500);
  };

  const openItemDetails = (item: MenuItem, preferDelivery: boolean = false) => {
    if (preferDelivery) setOrderType('Delivery');
    setItemToCustomize(item);
    setCurrentCustomization({ size: 'Medium', milk: 'Whole', sugar: 'Medium' });
  };

  const addToCart = (item: MenuItem, customization?: Customization) => {
    const isDrink = item.category !== Category.Pastries && item.category !== Category.Desserts;
    const finalCustomization = isDrink ? customization : undefined;
    const priceAdjustment = finalCustomization?.size === 'Large' ? 1.00 : finalCustomization?.size === 'Small' ? -0.50 : 0;
    
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id && JSON.stringify(i.customization) === JSON.stringify(finalCustomization));
      if (existing) return prev.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        menuItemId: item.id,
        name: item.name,
        price: item.price + priceAdjustment,
        quantity: 1,
        customization: finalCustomization
      }];
    });
    setItemToCustomize(null);
    setIsCartOpen(true);
    setCheckoutStep('Cart');
  };

  const cartSubtotal = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
  const cartTotal = cart.length > 0 ? cartSubtotal + (orderType === 'Delivery' ? DELIVERY_FEE : 0) : 0;

  const handlePlaceOrder = () => {
    if (orderType === 'Delivery' && !deliveryAddress.trim()) {
      setAddressError(true);
      setTimeout(() => setAddressError(false), 1000);
      return;
    }
    setIsProcessingOrder(true);
    const finalTotal = cartTotal;
    const finalItems = [...cart];
    const finalOrderType = orderType;
    const finalAddress = deliveryAddress;

    setTimeout(() => {
      const newOrder: Order = {
        id: `AB-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: currentUser?.name || 'Guest',
        items: finalItems,
        total: finalTotal,
        status: OrderStatus.Pending,
        createdAt: new Date().toISOString(),
        orderType: finalOrderType,
        deliveryAddress: finalOrderType === 'Delivery' ? finalAddress : undefined,
        deliveryFee: finalOrderType === 'Delivery' ? DELIVERY_FEE : undefined
      };
      onPlaceOrder(newOrder);
      setLastPlacedOrder(newOrder);
      setCart([]);
      setCheckoutStep('Confirmation');
      setIsProcessingOrder(false);
      setDeliveryAddress('');
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 space-y-24 scroll-smooth pb-20">
      {/* HERO SECTION */}
      <section id="home" className="relative h-[85vh] rounded-[3.5rem] overflow-hidden flex items-center justify-center text-center shadow-2xl mt-4">
        <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200" className="absolute inset-0 w-full h-full object-cover brightness-[0.4]" alt="Hero" />
        <div className="relative z-10 px-6 max-w-4xl">
          <span className="inline-block bg-[#d4a373] text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-6">Established 2024</span>
          <h1 className="text-6xl md:text-8xl text-white font-serif mb-6 leading-tight animate-fade-in">Beyond Just <br/> <span className="text-[#d4a373]">A Coffee</span> House.</h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })} className="bg-[#d4a373] text-white px-10 py-5 rounded-full font-bold transition-all duration-300 shadow-xl text-lg min-w-[220px] hover:scale-105 active:scale-95 hover:shadow-2xl">Explore Our Menu</button>
            <button onClick={() => setIsResModalOpen(true)} className="bg-transparent border-2 border-white text-white px-10 py-5 rounded-full font-bold transition-all duration-300 shadow-xl text-lg min-w-[220px] hover:bg-white hover:text-[#5d4037] hover:scale-105 active:scale-95">Reserve a Table</button>
          </div>
        </div>
      </section>

      {/* AI BARISTA */}
      <section className="bg-white p-12 rounded-[3.5rem] border border-[#e8dfd5] shadow-xl relative overflow-hidden group">
        <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className="text-7xl group-hover:scale-110 transition-transform duration-500">☕✨</div>
          <div className="flex-1 space-y-6 text-left">
            <div>
              <h2 className="text-4xl font-serif text-[#5d4037]">Confused? No worries!</h2>
              <p className="text-[#8d7c6e] mt-2 font-medium">Talk with our AI barista for the perfect recommendation.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <input value={aiPreference} onChange={e => setAiPreference(e.target.value)} placeholder="What are you in the mood for?" className="flex-1 px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none focus:ring-2 focus:ring-[#d4a373] transition-all" />
              <button onClick={handleAiRecommendation} disabled={isAiLoading || !aiPreference} className="px-10 py-4 bg-[#5d4037] text-white rounded-2xl font-bold transition-all duration-300 disabled:opacity-50 hover:bg-[#4a322c] hover:scale-105 active:scale-95 shadow-lg">
                {isAiLoading ? 'Brewing Wisdom...' : 'Recommend'}
              </button>
            </div>
            {aiResponse && <div className="p-8 bg-[#fcfaf7] rounded-[2rem] border-l-4 border-[#d4a373] italic shadow-sm animate-fade-in">{aiResponse}</div>}
          </div>
        </div>
      </section>

      {/* MENU SECTION */}
      <section id="menu" ref={menuRef} className="pt-24 border-t border-[#e8dfd5]">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 mb-16">
          <div className="space-y-4 text-left">
            <h2 className="text-5xl font-serif text-[#5d4037]">The Full Collection</h2>
            <p className="text-[#8d7c6e] text-lg max-w-md">Our master-blended menu featuring only the finest ethically-sourced ingredients.</p>
          </div>
          <div className="w-full lg:w-auto flex flex-col items-stretch lg:items-end gap-8">
            <input type="text" placeholder="Find your brew..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full lg:w-96 px-8 py-5 rounded-[2rem] border border-[#e8dfd5] bg-white outline-none focus:ring-4 focus:ring-[#d4a373]/10 transition-all" />
            <div className="flex flex-wrap gap-3">
              {['All', ...Object.values(Category)].map(cat => (
                <button 
                  key={cat} 
                  onClick={() => setActiveCategory(cat as any)} 
                  className={`px-7 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border transition-all duration-300 hover:scale-105 active:scale-95 ${
                    activeCategory === cat ? 'bg-[#5d4037] text-white shadow-lg' : 'bg-white text-[#8d7c6e] hover:border-[#5d4037] hover:text-[#5d4037]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredMenu.map(item => (
            <div 
              key={item.id} 
              className="bg-white rounded-[3rem] overflow-hidden border border-[#e8dfd5] group hover:shadow-2xl hover:border-[#d4a373]/30 transition-all duration-500 cursor-pointer flex flex-col hover:-translate-y-2" 
              onClick={() => openItemDetails(item)}
            >
              <div className="relative h-72 overflow-hidden bg-[#fcfaf7]">
                <ImageWithFallback src={item.image} alt={item.name} className="w-full h-full group-hover:scale-110 duration-700 transition-transform" />
                <button 
                  onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                  className={`absolute top-6 right-6 p-3 rounded-full backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-90 ${
                    favorites.includes(item.id) ? 'bg-[#d4a373] text-white shadow-lg scale-110' : 'bg-white/70 text-[#5d4037] hover:bg-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill={favorites.includes(item.id) ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" strokeWidth="2"/></svg>
                </button>
              </div>
              <div className="p-10 flex flex-col flex-1 text-left">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-serif text-[#5d4037] group-hover:text-[#d4a373] transition-colors">{item.name}</h3>
                  <div className="text-[#5d4037] font-bold text-lg">${item.price.toFixed(2)}</div>
                </div>
                <p className="text-[#8d7c6e] text-sm mb-10 line-clamp-2 flex-1">{item.description}</p>
                <div className="flex gap-4 items-center">
                  <button onClick={(e) => { e.stopPropagation(); openItemDetails(item, true); }} className="flex-1 py-4 bg-[#5d4037] text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-md transition-all duration-300 hover:scale-105 active:scale-95 hover:bg-[#4a322c]">Delivery</button>
                  <div className="w-12 h-12 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] flex items-center justify-center group-hover:bg-[#d4a373] group-hover:text-white transition-all duration-500">☕</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ATMOSPHERE GALLERY PREVIEW */}
      <section className="pt-24 border-t border-[#e8dfd5]">
        <div className="text-center space-y-4 mb-16">
          <span className="text-[#d4a373] font-black uppercase tracking-[0.3em] text-[10px]">Candid Moments</span>
          <h2 className="text-5xl font-serif text-[#5d4037]">Atmospheric Visuals</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?q=80&w=800', 
            'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800', 
            'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=800', 
            'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800'
          ].map((url, i) => (
            <div key={i} className="aspect-square rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 group cursor-pointer hover:-translate-y-2" onClick={() => setSelectedGalleryImg(url)}>
              <img src={url} className="w-full h-full object-cover group-hover:scale-110 duration-700 transition-transform" alt="Gallery" />
            </div>
          ))}
        </div>
      </section>

      {/* AROMA JOURNAL (BLOG) PREVIEW */}
      <section id="blog" className="pt-24 border-t border-[#e8dfd5]">
        <h2 className="text-5xl font-serif text-center text-[#5d4037] mb-16">Aroma Journal</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {INITIAL_BLOG_POSTS.map(post => (
            <div key={post.id} className="bg-white rounded-[3.5rem] overflow-hidden border border-[#e8dfd5] flex flex-col md:flex-row group hover:shadow-xl transition-all duration-500 cursor-pointer">
              <div className="md:w-2/5 h-64 md:h-auto overflow-hidden">
                <img src={post.image} className="w-full h-full object-cover group-hover:scale-105 duration-700" alt={post.title} />
              </div>
              <div className="p-10 md:w-3/5 space-y-4 flex flex-col text-left">
                <span className="text-[10px] font-black uppercase text-[#d4a373] tracking-widest">{post.category}</span>
                <h3 className="text-2xl font-serif text-[#5d4037] leading-snug group-hover:text-[#d4a373] transition-colors">{post.title}</h3>
                <p className="text-[#8d7c6e] text-sm line-clamp-3 leading-relaxed flex-1">{post.excerpt}</p>
                <button className="text-[10px] font-black uppercase tracking-widest text-[#5d4037] hover:text-[#d4a373] transition-all duration-300 text-left hover:translate-x-2">Read Story →</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LOCATION & CONTACT */}
      <section id="contact" className="pt-24 border-t border-[#e8dfd5]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-12 text-left">
            <h2 className="text-5xl font-serif text-[#5d4037]">Visit the House</h2>
            <div className="grid grid-cols-2 gap-12">
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#5d4037]">Location</h4>
                <p className="text-[#8d7c6e] text-sm leading-relaxed">123 Espresso Lane<br/>Coffee City, CA 90210</p>
              </div>
              <div className="space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#5d4037]">Working Hours</h4>
                <p className="text-[#8d7c6e] text-sm font-bold leading-relaxed">Mon-Fri: 7am - 8pm<br/>Sat-Sun: 8am - 9pm</p>
              </div>
            </div>
            <div className="h-[400px] rounded-[3.5rem] overflow-hidden shadow-2xl border-4 border-white relative group transition-all duration-500 hover:shadow-[#d4a373]/20">
              <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.1!2d-122.41!3d37.77!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085!2sSan%20Francisco!5e0!3m2!1sen!2susa!4v1" className="w-full h-full grayscale-[0.3] transition-all duration-700 group-hover:grayscale-0" style={{ border: 0 }} loading="lazy" title="Location"></iframe>
            </div>
          </div>
          <div className="bg-white p-12 md:p-16 rounded-[4rem] border border-[#e8dfd5] shadow-2xl text-left transition-all duration-500 hover:border-[#d4a373]/20">
            <h3 className="text-4xl font-serif text-[#5d4037] mb-12">Message to Home</h3>
            {contactSubmitted ? (
              <div className="text-center py-24 animate-fade-in space-y-6">
                <div className="text-7xl animate-bounce">✨</div>
                <h4 className="text-4xl font-serif text-[#5d4037]">Message Sent</h4>
                <p className="text-[#8d7c6e] max-w-xs mx-auto">We'll get back to you within 24 hours.</p>
                <button onClick={() => setContactSubmitted(false)} className="mt-8 px-8 py-3 bg-[#5d4037] text-white rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg">Send Another</button>
              </div>
            ) : (
              <form onSubmit={e => { e.preventDefault(); setContactSubmitted(true); }} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <input placeholder="Name" required className="w-full px-8 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none transition-all focus:ring-2 focus:ring-[#d4a373]" />
                  <input type="email" placeholder="Email" required className="w-full px-8 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none transition-all focus:ring-2 focus:ring-[#d4a373]" />
                </div>
                <textarea rows={5} placeholder="Your Message" required className="w-full px-8 py-5 rounded-[2rem] bg-[#fcfaf7] border border-[#e8dfd5] outline-none resize-none transition-all focus:ring-2 focus:ring-[#d4a373]" />
                <button type="submit" className="w-full py-6 bg-[#5d4037] text-white rounded-2xl font-bold shadow-2xl hover:bg-[#4a322c] text-lg transition-all duration-300 hover:scale-[1.03] active:scale-95">Send Message</button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* RESERVATION MODAL */}
      {isResModalOpen && (
        <div className="fixed inset-0 z-[300] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4" onClick={() => setIsResModalOpen(false)}>
          <div className="bg-white rounded-[4rem] w-full max-w-xl overflow-hidden shadow-2xl animate-scale-up text-left" onClick={e => e.stopPropagation()}>
            <div className="p-12 md:p-16 space-y-10">
              <div className="flex justify-between items-start">
                <h3 className="text-4xl font-serif text-[#5d4037] font-bold">Book a Table</h3>
                <button onClick={() => setIsResModalOpen(false)} className="text-[#8d7c6e] p-2 hover:bg-[#fcfaf7] rounded-full transition-all duration-300 hover:scale-110">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round"/></svg>
                </button>
              </div>

              {reservationSubmitted ? (
                <div className="text-center py-20 animate-fade-in space-y-6">
                  <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <h4 className="text-3xl font-serif text-[#5d4037]">Reservation Requested</h4>
                  <p className="text-[#8d7c6e] max-w-xs mx-auto">We'll confirm your booking via email shortly. See you soon!</p>
                </div>
              ) : (
                <form className="space-y-6" onSubmit={handleReservationSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Your Name</label>
                      <input name="name" required className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none focus:ring-2 focus:ring-[#d4a373] transition-all" defaultValue={currentUser?.name || ''} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Email</label>
                      <input name="email" type="email" required className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none focus:ring-2 focus:ring-[#d4a373] transition-all" defaultValue={currentUser?.email || ''} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Date</label>
                      <input name="date" type="date" required className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none focus:ring-2 focus:ring-[#d4a373] transition-all" min={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Time</label>
                      <input name="time" type="time" required className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none focus:ring-2 focus:ring-[#d4a373] transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Guests</label>
                      <select name="guests" className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-[#d4a373] transition-all">
                        {[1, 2, 3, 4, 5, 6, 8, 10].map(n => <option key={n} value={n}>{n} Guests</option>)}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="w-full py-6 bg-[#5d4037] text-white rounded-2xl font-bold shadow-2xl hover:bg-[#4a322c] transition-all duration-300 hover:scale-[1.03] active:scale-95 text-lg mt-4">Confirm Request</button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODALS & TRAY */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={() => { setIsCartOpen(false); setCheckoutStep('Cart'); }}>
          <div className="bg-white rounded-[4rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-scale-up flex flex-col max-h-[90vh] text-left" onClick={e => e.stopPropagation()}>
            <div className="p-12 lg:p-16 flex flex-col h-full overflow-y-auto">
              <div className="flex justify-between items-center mb-12">
                <h3 className="text-4xl font-serif text-[#5d4037] font-bold">Your Tray</h3>
                <button onClick={() => { setIsCartOpen(false); setCheckoutStep('Cart'); }} className="text-[#8d7c6e] p-2 rounded-full hover:bg-[#fcfaf7] transition-all duration-300 hover:scale-110 active:scale-90"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" /></svg></button>
              </div>
              
              {checkoutStep === 'Confirmation' && lastPlacedOrder ? (
                <div className="text-center py-16 animate-fade-in flex flex-col items-center flex-1 justify-center">
                  <div className="w-32 h-32 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-10 animate-bounce"><svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg></div>
                  <h4 className="text-4xl font-serif text-[#5d4037] mb-2">Order Confirmed</h4>
                  <p className="text-[#8d7c6e] mb-2 font-medium">#{lastPlacedOrder.id} has been recorded.</p>
                  <button onClick={() => { setIsCartOpen(false); setCheckoutStep('Cart'); }} className="mt-12 px-16 py-5 bg-[#5d4037] text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl">Close Tray</button>
                </div>
              ) : cart.length === 0 ? (
                <div className="text-center py-24 flex flex-col items-center gap-6 flex-1 justify-center">
                  <div className="text-7xl opacity-10 animate-pulse">🛒</div>
                  <p className="text-xl text-[#8d7c6e] font-medium">Your tray is currently empty.</p>
                </div>
              ) : (
                <div className="space-y-10 flex flex-col h-full flex-1">
                  <div className="flex bg-[#fcfaf7] p-2 rounded-[2.5rem] border border-[#e8dfd5]">
                    <button onClick={() => setOrderType('Pickup')} className={`flex-1 py-4 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${orderType === 'Pickup' ? 'bg-[#5d4037] text-white shadow-xl scale-[1.02]' : 'text-[#8d7c6e] hover:bg-white'}`}>Pickup</button>
                    <button onClick={() => setOrderType('Delivery')} className={`flex-1 py-4 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${orderType === 'Delivery' ? 'bg-[#5d4037] text-white shadow-xl scale-[1.02]' : 'text-[#8d7c6e] hover:bg-white'}`}>Delivery</button>
                  </div>
                  
                  {orderType === 'Delivery' && (
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#8d7c6e] ml-6">Drop-off Point</label>
                      <input placeholder="House No, Street, Landmark..." value={deliveryAddress} onChange={e => { setDeliveryAddress(e.target.value); if(e.target.value.trim()) setAddressError(false); }} className={`w-full px-8 py-5 rounded-[2rem] bg-[#fcfaf7] border outline-none transition-all focus:ring-2 focus:ring-[#d4a373] ${addressError ? 'border-red-400 ring-4 ring-red-100 animate-shake' : 'border-[#e8dfd5]'}`} />
                    </div>
                  )}

                  <div className="space-y-4 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                    {cart.map(item => (
                      <div key={item.id} className="flex justify-between items-center p-6 bg-[#fcfaf7] rounded-[2rem] border border-[#e8dfd5] transition-all hover:border-[#d4a373] group">
                        <div className="text-left">
                          <h4 className="font-serif text-xl font-bold text-[#5d4037]">{item.name}</h4>
                          <p className="text-[10px] text-[#8d7c6e] uppercase tracking-[0.2em] font-black mt-1">${(item.price * item.quantity).toFixed(2)} • {item.quantity}x</p>
                        </div>
                        <button onClick={() => setCart(prev => prev.filter(i => i.id !== item.id))} className="w-10 h-10 flex items-center justify-center rounded-xl text-red-300 hover:text-red-500 transition-all hover:scale-125 active:scale-90">✕</button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-8 border-t border-[#fcfaf7] space-y-8 mt-auto">
                    <div className="flex justify-between items-center text-5xl font-serif text-[#5d4037] font-bold px-4 pt-2">
                       <span>Total</span>
                       <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <button onClick={handlePlaceOrder} disabled={isProcessingOrder} className={`w-full py-7 bg-[#5d4037] text-white rounded-3xl font-bold shadow-2xl transition-all duration-300 text-xl ${isProcessingOrder ? 'opacity-70' : 'hover:bg-[#4a322c] hover:scale-[1.02] active:scale-95'}`}>
                      {isProcessingOrder ? (
                        <div className="flex items-center justify-center gap-4">
                           <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                           <span>Processing...</span>
                        </div>
                      ) : `Place ${orderType} Order`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {itemToCustomize && (
        <div className="fixed inset-0 z-[250] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" onClick={() => setItemToCustomize(null)}>
          <div className="bg-white rounded-[4rem] w-full max-w-5xl overflow-hidden shadow-2xl animate-scale-up flex flex-col lg:flex-row text-left" onClick={e => e.stopPropagation()}>
            <div className="lg:w-1/2 relative h-80 lg:h-auto bg-[#fcfaf7]">
              <ImageWithFallback src={itemToCustomize.image} alt={itemToCustomize.name} className="absolute inset-0 w-full h-full" />
            </div>
            <div className="lg:w-1/2 p-12 lg:p-16 space-y-10 flex flex-col justify-center">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black uppercase text-[#d4a373] tracking-[0.4em] mb-2 block">{itemToCustomize.category}</span>
                  <h3 className="text-5xl font-serif text-[#5d4037] font-bold leading-tight">{itemToCustomize.name}</h3>
                </div>
                <button onClick={() => setItemToCustomize(null)} className="text-gray-400 p-2 bg-[#fcfaf7] rounded-full transition-all duration-300 hover:scale-110 active:scale-90"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" /></svg></button>
              </div>
              <p className="text-[#8d7c6e] text-lg italic border-l-4 border-[#d4a373]/20 pl-6">"{itemToCustomize.description}"</p>
              <div className="flex items-center justify-between py-6 border-y border-[#fcfaf7]">
                <div className="text-4xl font-serif font-bold text-[#5d4037] transition-all duration-300 group-hover:scale-110">${(itemToCustomize.price + (currentCustomization.size === 'Large' ? 1 : currentCustomization.size === 'Small' ? -0.5 : 0)).toFixed(2)}</div>
              </div>
              {itemToCustomize.category !== Category.Pastries && itemToCustomize.category !== Category.Desserts && (
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5d4037] ml-2">Size</label>
                  <div className="flex gap-3">
                    {(['Small', 'Medium', 'Large'] as CoffeeSize[]).map(s => (
                      <button key={s} onClick={() => setCurrentCustomization({...currentCustomization, size: s})} className={`flex-1 py-4 rounded-2xl border font-bold text-sm transition-all duration-300 hover:scale-105 active:scale-95 ${currentCustomization.size === s ? 'bg-[#5d4037] text-white border-[#5d4037] shadow-lg' : 'bg-white text-[#8d7c6e] border-[#e8dfd5] hover:border-[#5d4037]'}`}>{s}</button>
                    ))}
                  </div>
                </div>
              )}
              <button onClick={() => addToCart(itemToCustomize, currentCustomization)} className="w-full py-6 bg-[#5d4037] text-white rounded-3xl font-bold shadow-xl text-lg transition-all duration-300 hover:scale-[1.03] active:scale-95 hover:bg-[#4a322c]">Add to Tray</button>
            </div>
          </div>
        </div>
      )}

      {selectedGalleryImg && (
        <div className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4" onClick={() => setSelectedGalleryImg(null)}>
          <button className="absolute top-10 right-10 text-white p-4 transition-all hover:scale-125 duration-300"><svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" /></svg></button>
          <img src={selectedGalleryImg} className="max-w-full max-h-full object-contain rounded-3xl animate-scale-up border-4 border-white/10 shadow-2xl" alt="Gallery Preview" />
        </div>
      )}

      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        .animate-shake { animation: shake 0.3s ease-in-out infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e8dfd5; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Storefront;

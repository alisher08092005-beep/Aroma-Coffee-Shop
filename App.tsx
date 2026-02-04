
import React, { useState, useEffect, useRef } from 'react';
import { ViewMode, MenuItem, Order, OrderItem, Reservation, InventoryItem, Category, User, OrderStatus } from './types';
import { INITIAL_MENU, INITIAL_INVENTORY } from './constants';
import Storefront from './components/Storefront';
import Admin from './components/Admin';
import Gallery from './components/Gallery';
import History from './components/History';

declare global {
  interface Window {
    google: any;
    FB: any;
    fbAsyncInit: () => void;
  }
}

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('Storefront');
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  const [isResModalOpen, setIsResModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [socialPicker, setSocialPicker] = useState<'none' | 'google' | 'facebook'>('none');
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isSocialLoading, setIsSocialLoading] = useState<string | null>(null);

  const userDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleGoogleResponse = (response: any) => {
      simulateSocialLogin('google');
    };

    window.fbAsyncInit = function() {
      if (window.FB) {
        window.FB.init({ appId: 'YOUR_FB_APP_ID', cookie: true, xfbml: true, version: 'v18.0' });
      }
    };

    const gScript = document.createElement('script');
    gScript.src = "https://accounts.google.com/gsi/client";
    gScript.async = true;
    gScript.defer = true;
    gScript.onload = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com",
          callback: handleGoogleResponse,
          use_fedcm_for_prompt: false
        });
      }
    };
    document.body.appendChild(gScript);

    const savedMenu = localStorage.getItem('ab_menu');
    const savedInventory = localStorage.getItem('ab_inventory');
    const savedOrders = localStorage.getItem('ab_orders');
    const savedReservations = localStorage.getItem('ab_reservations');
    const savedAuth = localStorage.getItem('ab_staff_auth');
    const savedUserSession = localStorage.getItem('ab_user_session');
    const savedCart = localStorage.getItem('ab_cart');
    const savedFavs = localStorage.getItem('ab_favs');

    setMenu(savedMenu ? JSON.parse(savedMenu) : INITIAL_MENU);
    setInventory(savedInventory ? JSON.parse(savedInventory) : INITIAL_INVENTORY);
    setOrders(savedOrders ? JSON.parse(savedOrders) : []);
    setReservations(savedReservations ? JSON.parse(savedReservations) : []);
    setCart(savedCart ? JSON.parse(savedCart) : []);
    setFavorites(savedFavs ? JSON.parse(savedFavs) : []);
    
    if (savedAuth === 'true') setIsStaffAuthenticated(true);
    if (savedUserSession) setCurrentUser(JSON.parse(savedUserSession));

    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      if (document.body.contains(gScript)) {
        document.body.removeChild(gScript);
      }
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('ab_menu', JSON.stringify(menu));
    localStorage.setItem('ab_inventory', JSON.stringify(inventory));
    localStorage.setItem('ab_orders', JSON.stringify(orders));
    localStorage.setItem('ab_reservations', JSON.stringify(reservations));
    localStorage.setItem('ab_cart', JSON.stringify(cart));
    localStorage.setItem('ab_favs', JSON.stringify(favorites));
    localStorage.setItem('ab_staff_auth', isStaffAuthenticated.toString());
    if (currentUser) localStorage.setItem('ab_user_session', JSON.stringify(currentUser));
    else localStorage.removeItem('ab_user_session');
  }, [menu, inventory, orders, reservations, isStaffAuthenticated, currentUser, cart, favorites]);

  const toggleFavorite = (itemId: string) => {
    setFavorites(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]);
  };

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    if (view !== 'Storefront') {
      setView('Storefront');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStaffLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get('staffId') === 'admin' && fd.get('password') === 'password123') {
      setIsStaffAuthenticated(true);
      setView('Admin');
    } else {
      setLoginError('Invalid credentials');
    }
  };

  const handleUserAuth = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSocialLoading('email');
    const fd = new FormData(e.currentTarget);
    setTimeout(() => {
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: fd.get('email') as string,
        name: fd.get('name') as string || 'Coffee Lover',
        loyaltyPoints: 10,
        favorites: []
      };
      setCurrentUser(mockUser);
      setIsAuthModalOpen(false);
      setIsSocialLoading(null);
    }, 1200);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsUserDropdownOpen(false);
    setView('Storefront');
  };

  const simulateSocialLogin = (provider: 'google' | 'facebook', accountName?: string, accountEmail?: string) => {
    setIsSocialLoading(provider);
    setTimeout(() => {
      const mockUser: User = {
        id: provider[0] + '-' + Math.random().toString(36).substr(2, 9),
        email: accountEmail || `${provider}-user@example.com`,
        name: accountName || (provider.charAt(0).toUpperCase() + provider.slice(1) + ' Friend'),
        loyaltyPoints: 150,
        favorites: []
      };
      setCurrentUser(mockUser);
      setIsAuthModalOpen(false);
      setSocialPicker('none');
      setIsSocialLoading(null);
    }, 1000);
  };

  const mockGoogleAccounts = [
    { name: 'Alex Thompson', email: 'alex.t@gmail.com', avatar: 'AT' },
    { name: 'Sarah Miller', email: 's.miller88@gmail.com', avatar: 'SM' }
  ];

  const mockFacebookAccounts = [
    { name: 'Alex Thompson', email: 'alex.fb@facebook.com', avatar: 'A' },
    { name: 'Coffee House Group', email: 'admin@chg.com', avatar: 'C' }
  ];

  return (
    <div className="min-h-screen bg-[#fcfaf7] text-[#2d241e] flex flex-col font-sans selection:bg-[#d4a373]/30">
      <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-xl z-[150] border-b border-[#e8dfd5] px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center h-16">
          <button onClick={() => { setView('Storefront'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-3 group transition-transform hover:scale-105 active:scale-95 duration-300">
            <div className="w-10 h-10 bg-[#5d4037] rounded-xl flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg group-hover:bg-[#d4a373] transition-all duration-300">A</div>
            <div className="text-left hidden sm:block">
              <span className="font-serif font-bold text-lg tracking-tight block leading-none">AROMA & BEANS</span>
              <span className="text-[9px] text-[#d4a373] uppercase font-bold tracking-[0.2em]">Coffee House</span>
            </div>
          </button>

          <div className="hidden lg:flex items-center gap-10 ml-auto mr-12 h-full">
            {['Home', 'Menu', 'History', 'Gallery', 'Visit'].map((link) => (
              <button 
                key={link}
                onClick={() => link === 'Home' ? (setView('Storefront'), window.scrollTo({ top: 0, behavior: 'smooth' })) : (link === 'Menu' ? scrollToSection('menu') : (link === 'Visit' ? scrollToSection('contact') : setView(link as ViewMode)))}
                className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 py-2 hover:scale-110 active:scale-90 ${
                  (view === link || (view === 'Storefront' && link === 'Home')) ? 'text-[#5d4037] border-b-2 border-[#5d4037]' : 'text-[#8d7c6e] hover:text-[#d4a373]'
                }`}
              >
                {link}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="relative" ref={userDropdownRef}>
                <button onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)} className={`hidden lg:flex items-center gap-3 px-4 py-2 rounded-2xl border transition-all duration-300 hover:scale-105 active:scale-95 ${isUserDropdownOpen ? 'bg-[#5d4037] text-white border-[#5d4037]' : 'bg-[#fcfaf7] border-[#e8dfd5] hover:border-[#d4a373] text-[#5d4037]'}`}>
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">{currentUser.name[0]}</div>
                  <span className="text-xs font-bold">{currentUser.name.split(' ')[0]}</span>
                  <svg className={`w-4 h-4 transition-transform ${isUserDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-4 w-56 bg-white rounded-3xl shadow-2xl border border-[#e8dfd5] py-4 animate-scale-up overflow-hidden">
                    <button onClick={() => { setView('Profile'); setIsUserDropdownOpen(false); }} className="w-full px-6 py-4 text-left text-sm font-bold text-[#5d4037] hover:bg-[#fcfaf7] transition-all">My Profile</button>
                    <button onClick={() => { setView('History'); setIsUserDropdownOpen(false); }} className="w-full px-6 py-4 text-left text-sm font-bold text-[#5d4037] hover:bg-[#fcfaf7] transition-all">Order History</button>
                    <div className="h-px bg-[#fcfaf7] my-2"></div>
                    <button onClick={handleLogout} className="w-full px-6 py-4 text-left text-sm font-bold text-red-500 hover:bg-red-50 transition-all flex items-center gap-3">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => { setIsAuthModalOpen(true); setAuthMode('login'); }} className="hidden lg:flex px-6 py-2.5 rounded-xl border border-[#e8dfd5] text-[#5d4037] text-[10px] font-black uppercase tracking-widest hover:bg-[#5d4037] hover:text-white transition-all duration-300 hover:scale-105 active:scale-95">Sign In</button>
            )}

            <button onClick={() => setIsCartOpen(true)} className="p-2.5 rounded-xl bg-[#fcfaf7] border border-[#e8dfd5] text-[#5d4037] relative hover:shadow-xl hover:border-[#d4a373] transition-all duration-300 hover:scale-110 active:scale-90">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              {cart.length > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#d4a373] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-bounce">{cart.reduce((a, b) => a + b.quantity, 0)}</span>}
            </button>

            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden p-2.5 text-[#5d4037] hover:scale-110 transition-transform duration-300">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16m-7 6h7" strokeWidth="2.5" strokeLinecap="round"/></svg>
            </button>
          </div>
        </div>
      </nav>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[160] bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white p-10 pt-28 flex flex-col gap-8 animate-slide-in shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col gap-6">
              {['Home', 'Menu', 'History', 'Gallery', 'Visit'].map(item => (
                <button 
                  key={item}
                  onClick={() => item === 'Home' ? (setView('Storefront'), setIsMobileMenuOpen(false), window.scrollTo({ top: 0, behavior: 'smooth' })) : (item === 'Menu' ? scrollToSection('menu') : (item === 'Visit' ? scrollToSection('contact') : (setView(item as ViewMode), setIsMobileMenuOpen(false))))} 
                  className="text-3xl font-serif font-bold text-[#5d4037] text-left hover:text-[#d4a373] transition-all duration-300 hover:translate-x-4"
                >
                  {item}
                </button>
              ))}
            </div>
            
            <div className="mt-auto space-y-4">
              {currentUser ? (
                <div className="space-y-3">
                  <button onClick={() => { setView('Profile'); setIsMobileMenuOpen(false); }} className="w-full flex items-center gap-4 p-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] hover:border-[#d4a373] transition-all duration-300 hover:scale-[1.02]">
                    <div className="w-10 h-10 rounded-full bg-[#5d4037] text-white flex items-center justify-center font-bold">{currentUser.name[0]}</div>
                    <div className="text-left">
                      <div className="font-bold text-[#5d4037]">{currentUser.name}</div>
                      <div className="text-[10px] uppercase font-black tracking-widest text-[#d4a373]">View Profile</div>
                    </div>
                  </button>
                  <button onClick={handleLogout} className="w-full py-4 rounded-xl border border-red-100 text-red-500 font-bold text-[10px] uppercase tracking-widest hover:bg-red-50 transition-all duration-300">Log Out</button>
                </div>
              ) : (
                <button onClick={() => { setIsAuthModalOpen(true); setIsMobileMenuOpen(false); }} className="w-full py-4 rounded-xl border border-[#e8dfd5] text-[#5d4037] text-[10px] font-black uppercase tracking-widest hover:bg-[#5d4037] hover:text-white transition-all duration-300 hover:scale-105 active:scale-95">Sign In</button>
              )}
              <button onClick={() => { setView('Admin'); setIsMobileMenuOpen(false); }} className="w-full py-4 rounded-xl bg-[#5d4037] text-white font-bold text-[10px] uppercase tracking-widest shadow-lg hover:bg-[#4a322c] transition-all duration-300 hover:scale-105 active:scale-95">Staff Portal</button>
            </div>
          </div>
        </div>
      )}

      <main className="pt-24 flex-grow">
        {view === 'Storefront' && (
          <Storefront menu={menu} orders={orders} currentUser={currentUser} cart={cart} setCart={setCart} favorites={favorites} onToggleFavorite={toggleFavorite} onPlaceOrder={(o) => setOrders(prev => [o, ...prev])} onMakeReservation={(r) => setReservations(prev => [r, ...prev])} isResModalOpen={isResModalOpen} setIsResModalOpen={setIsResModalOpen} isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} />
        )}
        {view === 'History' && (
          <History orders={orders} cart={cart} favorites={favorites} menu={menu} onNavigate={(v) => { setView(v); if(v === 'Storefront') setIsCartOpen(true); }} onToggleFavorite={toggleFavorite} />
        )}
        {view === 'Gallery' && <Gallery />}
        {view === 'Admin' && (
          isStaffAuthenticated ? (
            <Admin orders={orders} menu={menu} inventory={inventory} reservations={reservations} setMenu={setMenu} setInventory={setInventory} onUpdateOrder={(id, s) => setOrders(prev => prev.map(o => o.id === id ? {...o, status: s} : o))} onLogout={() => setIsStaffAuthenticated(false)} />
          ) : (
            <div className="min-h-[70vh] flex items-center justify-center p-4 text-left">
              <div className="bg-white p-12 rounded-[3.5rem] border border-[#e8dfd5] shadow-2xl w-full max-md">
                <h2 className="text-3xl font-serif text-center mb-10 text-[#5d4037]">Staff Access</h2>
                <form className="space-y-6" onSubmit={handleStaffLogin}>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Staff ID</label>
                    <input name="staffId" required className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] transition-all focus:ring-2 focus:ring-[#d4a373] outline-none" placeholder="e.g. admin" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Password</label>
                    <input name="password" type="password" required className="w-full px-6 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] transition-all focus:ring-2 focus:ring-[#d4a373] outline-none" placeholder="e.g. password123" />
                  </div>
                  {loginError && <p className="text-red-500 text-[10px] font-bold text-center animate-shake">{loginError}</p>}
                  <button type="submit" className="w-full py-5 bg-[#5d4037] text-white rounded-2xl font-bold shadow-xl hover:bg-[#4a322c] transition-all duration-300 hover:scale-[1.03] active:scale-95">Authenticate</button>
                </form>
              </div>
            </div>
          )
        )}
      </main>

      {isAuthModalOpen && (
        <div className="fixed inset-0 z-[300] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4" onClick={() => { setIsAuthModalOpen(false); setSocialPicker('none'); }}>
          <div className="bg-white rounded-[4rem] w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up text-left" onClick={e => e.stopPropagation()}>
            <div className="p-12 md:p-16 space-y-10">
              <div className="flex justify-between items-start">
                <button onClick={() => setSocialPicker('none')} className={`p-2 hover:bg-[#fcfaf7] rounded-full transition-all ${socialPicker === 'none' ? 'invisible' : ''}`}>
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
                <h3 className="text-4xl font-serif text-[#5d4037] font-bold text-center flex-1">
                  {socialPicker === 'google' ? 'Google Account' : socialPicker === 'facebook' ? 'Facebook Login' : (authMode === 'login' ? 'Welcome Back' : 'Join the Club')}
                </h3>
                <button onClick={() => { setIsAuthModalOpen(false); setSocialPicker('none'); }} className="text-[#8d7c6e] p-2 hover:bg-[#fcfaf7] rounded-full transition-all duration-300 hover:scale-110 active:scale-90">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round"/></svg>
                </button>
              </div>

              {socialPicker === 'none' ? (
                <>
                  <div className="space-y-4">
                    <button 
                      onClick={() => setSocialPicker('google')} 
                      className="w-full py-4 rounded-2xl bg-white border border-[#e8dfd5] flex items-center justify-center gap-4 hover:bg-[#fcfaf7] transition-all duration-300 group hover:scale-[1.03] active:scale-95"
                    >
                      <svg className="w-6 h-6 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 11h9v2h-9z"/><path fill="#4285F4" d="M21 12c0 5-3.5 8.5-8.5 8.5C7.5 20.5 4 17 4 12S7.5 3.5 12.5 3.5c2.5 0 4.5 1 6 2.5l-2.5 2.5c-1-1-2-1.5-3.5-1.5-2.5 0-4.5 2-4.5 4.5s2 4.5 4.5 4.5c1.5 0 2.5-.5 3.5-1.5V12h-3.5v-2H21z"/></svg>
                      <span className="text-[11px] font-black uppercase tracking-widest text-[#5d4037]">Continue with Google</span>
                    </button>
                    <button 
                      onClick={() => setSocialPicker('facebook')}
                      className="w-full py-4 rounded-2xl bg-[#1877F2] text-white flex items-center justify-center gap-4 hover:opacity-90 transition-all duration-300 group shadow-lg hover:scale-[1.03] active:scale-95"
                    >
                      <svg className="w-6 h-6 group-hover:scale-110 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.5-4.5-10-10-10S2 6.5 2 12c0 5 3.5 9 8.5 10v-7H8v-3h2.5V9.5c0-2.5 1.5-4 3.5-4h2v3h-1.5c-1 0-1.5.5-1.5 1.5V12h3l-.5 3h-2.5v7c5-1 8.5-5 8.5-10z"/></svg>
                      <span className="text-[11px] font-black uppercase tracking-widest">Continue with Facebook</span>
                    </button>
                  </div>

                  <div className="relative flex items-center gap-4 text-[#8d7c6e]">
                    <div className="flex-1 h-px bg-[#e8dfd5]"></div>
                    <span className="text-[10px] font-black uppercase tracking-widest">Or email</span>
                    <div className="flex-1 h-px bg-[#e8dfd5]"></div>
                  </div>

                  <form className="space-y-6" onSubmit={handleUserAuth}>
                    {authMode === 'signup' && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Full Name</label>
                        <input name="name" required className="w-full px-8 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] transition-all focus:ring-2 focus:ring-[#d4a373] outline-none" placeholder="e.g. John Doe" />
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Email Address</label>
                      <input name="email" type="email" required className="w-full px-8 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] transition-all focus:ring-2 focus:ring-[#d4a373] outline-none" placeholder="e.g. john@example.com" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] ml-2">Password</label>
                      <input name="password" type="password" required className="w-full px-8 py-4 rounded-2xl bg-[#fcfaf7] border border-[#e8dfd5] transition-all focus:ring-2 focus:ring-[#d4a373] outline-none" placeholder="••••••••" />
                    </div>
                    <button 
                      type="submit" 
                      disabled={!!isSocialLoading}
                      className="w-full py-6 bg-[#5d4037] text-white rounded-2xl font-bold shadow-2xl hover:bg-[#4a322c] transition-all duration-300 hover:scale-[1.03] active:scale-95 text-lg flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                      {isSocialLoading === 'email' && <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                      {authMode === 'login' ? (isSocialLoading === 'email' ? 'Logging in...' : 'Sign In') : (isSocialLoading === 'email' ? 'Creating...' : 'Create Account')}
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-6 animate-scale-up py-4">
                  <p className="text-[#8d7c6e] text-sm text-center mb-6">Choose an account to continue to <strong>Aroma & Beans</strong></p>
                  <div className="space-y-3">
                    {(socialPicker === 'google' ? mockGoogleAccounts : mockFacebookAccounts).map((acc, i) => (
                      <button 
                        key={i} 
                        onClick={() => simulateSocialLogin(socialPicker, acc.name, acc.email)}
                        className="w-full flex items-center gap-4 p-5 rounded-[2rem] bg-[#fcfaf7] border border-[#e8dfd5] hover:border-[#d4a373] hover:bg-white transition-all group"
                      >
                         <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-black transition-transform group-hover:scale-110 ${socialPicker === 'google' ? 'bg-[#5d4037]' : 'bg-[#1877F2]'}`}>
                           {acc.avatar}
                         </div>
                         <div className="text-left flex-1">
                            <div className="font-bold text-[#5d4037]">{acc.name}</div>
                            <div className="text-xs text-[#8d7c6e]">{acc.email}</div>
                         </div>
                         {isSocialLoading === socialPicker && (
                            <div className="w-5 h-5 border-2 border-[#d4a373] border-t-transparent rounded-full animate-spin"></div>
                         )}
                      </button>
                    ))}
                    <button onClick={() => setSocialPicker('none')} className="w-full py-5 text-sm font-bold text-[#8d7c6e] hover:text-[#5d4037] transition-all">Use another account</button>
                  </div>
                </div>
              )}

              {socialPicker === 'none' && (
                <p className="text-center text-[#8d7c6e] text-sm">
                  {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
                  <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="text-[#d4a373] font-bold hover:underline transition-all hover:scale-105">
                    {authMode === 'login' ? 'Sign up' : 'Sign in'}
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="bg-[#1a120e] pt-20 pb-12 overflow-hidden relative mt-auto border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-12 relative z-10">
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 bg-[#5d4037] rounded-[1.25rem] flex items-center justify-center text-white font-serif font-bold text-3xl mb-6 border border-white/5 shadow-2xl transition-transform hover:rotate-12 duration-500">A</div>
            <h4 className="font-serif font-bold text-2xl text-white tracking-wide uppercase">AROMA & BEANS</h4>
          </div>
          <div className="flex justify-center gap-8 mb-4">
             {['Instagram', 'Twitter', 'Facebook'].map(social => (
               <button key={social} className="text-[#8d7c6e] hover:text-[#d4a373] text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 hover:scale-110">{social}</button>
             ))}
          </div>
          <p className="text-[9px] text-[#8d7c6e] uppercase tracking-[0.3em] font-bold opacity-50">© 2024 Aroma & Beans. Crafted with passion.</p>
        </div>
      </footer>

      <style>{`
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-in { animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes scaleUp { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-scale-up { animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        .animate-shake { animation: shake 0.3s ease-in-out; }
      `}</style>
    </div>
  );
};

export default App;

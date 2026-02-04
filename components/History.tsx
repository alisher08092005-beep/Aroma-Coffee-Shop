
import React, { useState } from 'react';
import { Order, OrderItem, MenuItem, ViewMode } from '../types';

interface HistoryProps {
  orders: Order[];
  cart: OrderItem[];
  favorites: string[];
  menu: MenuItem[];
  onNavigate: (view: ViewMode) => void;
  onToggleFavorite: (itemId: string) => void;
}

const History: React.FC<HistoryProps> = ({ orders, cart, favorites, menu, onNavigate, onToggleFavorite }) => {
  const [activeTab, setActiveTab] = useState<'Orders' | 'Tray' | 'Favorites'>('Orders');

  const favoriteItems = menu.filter(item => favorites.includes(item.id));

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-12 animate-fade-in text-left pb-20">
      <div className="space-y-4">
        <span className="text-[#d4a373] font-black uppercase tracking-[0.4em] text-[10px] block">Member Dashboard</span>
        <h1 className="text-5xl font-serif text-[#5d4037] font-bold">Your History</h1>
        <p className="text-[#8d7c6e] max-w-xl text-lg">Track your orders, manage your wishlist, and see what's currently brewing in your tray.</p>
      </div>

      <div className="flex gap-4 border-b border-[#e8dfd5] pb-1">
        {(['Orders', 'Tray', 'Favorites'] as const).map(tab => (
          <button 
            key={tab} 
            onClick={() => setActiveTab(tab)}
            className={`px-8 py-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 relative group hover:scale-105 active:scale-95 ${
              activeTab === tab ? 'text-[#5d4037]' : 'text-[#8d7c6e] hover:text-[#5d4037]'
            }`}
          >
            <span className="relative z-10">{tab}</span>
            {tab === 'Tray' && cart.length > 0 && <span className="ml-2 bg-[#d4a373] text-white px-2 py-0.5 rounded-full text-[8px] transition-transform duration-300 group-hover:scale-125">{cart.length}</span>}
            {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#5d4037] animate-fade-in"></div>}
          </button>
        ))}
      </div>

      <div className="min-h-[400px]">
        {activeTab === 'Orders' && (
          <div className="space-y-8 animate-fade-in">
            {orders.length === 0 ? (
              <div className="py-24 text-center space-y-4 bg-white rounded-[3rem] border border-dashed border-[#e8dfd5] transition-all hover:border-[#d4a373]/30">
                <div className="text-5xl opacity-20 animate-bounce">📜</div>
                <p className="text-[#8d7c6e] font-medium italic">Your order history is a blank page. Let's fill it with coffee!</p>
                <button onClick={() => onNavigate('Storefront')} className="px-8 py-3 bg-[#5d4037] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 hover:bg-[#4a322c]">Browse Menu</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-8 rounded-[3rem] border border-[#e8dfd5] shadow-sm hover:shadow-xl hover:border-[#d4a373]/20 transition-all duration-500 flex flex-col md:flex-row justify-between items-center gap-8 group cursor-default">
                    <div className="flex gap-6 items-center flex-1 text-left">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-serif text-2xl border border-[#e8dfd5] transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 ${
                        order.orderType === 'Delivery' ? 'bg-[#d4a373] text-white shadow-lg' : 'bg-[#fcfaf7] text-[#5d4037]'
                      }`}>
                        {order.orderType === 'Delivery' ? '🚚' : '☕'}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="text-xl font-bold text-[#2d241e] group-hover:text-[#d4a373] transition-colors">Order #{order.id}</h4>
                          <span className="text-[9px] font-black uppercase px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">{order.status}</span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e]">
                          {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} Items • {order.orderType}
                        </p>
                        {order.deliveryAddress && (
                          <p className="text-[10px] text-[#d4a373] font-bold truncate max-w-[200px] hover:text-[#5d4037] transition-colors">📍 {order.deliveryAddress}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-10">
                       <div className="text-right">
                         <div className="text-[9px] font-black uppercase tracking-widest text-[#8d7c6e] mb-1">Total Paid</div>
                         <div className="text-3xl font-serif font-bold text-[#5d4037] group-hover:text-[#d4a373] transition-colors">${order.total.toFixed(2)}</div>
                       </div>
                       <div className="flex flex-wrap gap-2">
                         <div className="flex -space-x-3 transition-all group-hover:-space-x-1 duration-500">
                           {order.items.slice(0, 3).map((item, idx) => (
                             <div key={idx} className="w-10 h-10 rounded-full bg-white border-2 border-[#fcfaf7] flex items-center justify-center text-[10px] font-black shadow-sm text-[#5d4037] uppercase transition-all duration-300 group-hover:shadow-md">{item.name[0]}</div>
                           ))}
                           {order.items.length > 3 && <div className="w-10 h-10 rounded-full bg-[#fcfaf7] border-2 border-white flex items-center justify-center text-[8px] font-black text-[#8d7c6e] group-hover:scale-110 transition-transform">+{order.items.length - 3}</div>}
                         </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Tray' && (
          <div className="space-y-8 animate-fade-in">
             {cart.length === 0 ? (
                <div className="py-24 text-center space-y-4 bg-white rounded-[3rem] border border-dashed border-[#e8dfd5] transition-all hover:border-[#d4a373]/30">
                  <div className="text-5xl opacity-20 animate-pulse">🛒</div>
                  <p className="text-[#8d7c6e] font-medium italic">Nothing brewing in your tray right now.</p>
                  <button onClick={() => onNavigate('Storefront')} className="px-8 py-3 bg-[#5d4037] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all duration-300 hover:scale-105 active:scale-95">Start Shopping</button>
                </div>
             ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
                  <div className="lg:col-span-2 space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="bg-white p-6 rounded-[2.5rem] border border-[#e8dfd5] flex justify-between items-center group hover:border-[#d4a373] transition-all duration-500 hover:shadow-lg">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 bg-[#fcfaf7] rounded-xl flex items-center justify-center text-[#5d4037] font-serif font-bold italic group-hover:bg-[#d4a373] group-hover:text-white transition-all duration-500">A</div>
                           <div>
                             <h4 className="font-serif text-lg font-bold text-[#5d4037] transition-colors group-hover:text-[#d4a373]">{item.name}</h4>
                             <p className="text-[10px] text-[#8d7c6e] uppercase tracking-widest font-black mt-1">
                               {item.quantity}x @ ${item.price.toFixed(2)} {item.customization && `• ${item.customization.size}`}
                             </p>
                           </div>
                        </div>
                        <div className="text-xl font-serif font-bold text-[#5d4037] group-hover:scale-110 transition-transform">${(item.price * item.quantity).toFixed(2)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-[#5d4037] p-10 rounded-[3rem] text-white space-y-6 h-fit sticky top-32 shadow-2xl transition-all duration-500 hover:bg-[#4a322c] group">
                    <h4 className="text-2xl font-serif border-b border-white/10 pb-4 group-hover:border-white/30 transition-colors">Tray Summary</h4>
                    <div className="space-y-4 text-sm opacity-80">
                       <div className="flex justify-between font-bold"><span>Items</span><span className="group-hover:scale-125 transition-transform">{cart.reduce((a,b)=>a+b.quantity, 0)}</span></div>
                       <div className="flex justify-between font-bold"><span>Status</span><span>Active</span></div>
                    </div>
                    <div className="flex justify-between items-center pt-6 border-t border-white/10 group-hover:border-white/30 transition-colors">
                       <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Subtotal</span>
                       <span className="text-3xl font-serif font-bold group-hover:scale-110 transition-transform">${cart.reduce((a, b) => a + (b.price * b.quantity), 0).toFixed(2)}</span>
                    </div>
                    <button onClick={() => onNavigate('Storefront')} className="w-full py-5 bg-white text-[#5d4037] rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all duration-300 hover:scale-105 hover:shadow-2xl">Go to Checkout</button>
                  </div>
                </div>
             )}
          </div>
        )}

        {activeTab === 'Favorites' && (
          <div className="space-y-8 animate-fade-in">
             {favoriteItems.length === 0 ? (
                <div className="py-24 text-center space-y-4 bg-white rounded-[3rem] border border-dashed border-[#e8dfd5] transition-all hover:border-[#d4a373]/30">
                  <div className="text-5xl opacity-20 animate-pulse">❤️</div>
                  <p className="text-[#8d7c6e] font-medium italic">No favorites yet. Give some love to our blends!</p>
                  <button onClick={() => onNavigate('Storefront')} className="px-8 py-3 bg-[#5d4037] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all duration-300 hover:scale-105 active:scale-95">Explore Menu</button>
                </div>
             ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                  {favoriteItems.map(item => (
                    <div key={item.id} className="bg-white rounded-[3rem] overflow-hidden border border-[#e8dfd5] group hover:shadow-2xl transition-all duration-500 flex flex-col hover:-translate-y-2">
                       <div className="h-48 overflow-hidden relative">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          <button 
                            onClick={() => onToggleFavorite(item.id)}
                            className="absolute top-4 right-4 p-2 bg-white rounded-full text-red-500 shadow-md transition-all duration-300 hover:scale-125 active:scale-90"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                          </button>
                       </div>
                       <div className="p-8 space-y-4 flex flex-col flex-1">
                          <h4 className="text-xl font-serif font-bold text-[#5d4037] transition-colors group-hover:text-[#d4a373]">{item.name}</h4>
                          <p className="text-xs text-[#8d7c6e] line-clamp-2 flex-1">{item.description}</p>
                          <button onClick={() => onNavigate('Storefront')} className="w-full py-3 bg-[#fcfaf7] border border-[#e8dfd5] text-[#5d4037] rounded-xl text-[9px] font-black uppercase tracking-widest hover:border-[#d4a373] hover:bg-white transition-all duration-300 hover:scale-[1.03] active:scale-95">Quick Re-order</button>
                       </div>
                    </div>
                  ))}
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;

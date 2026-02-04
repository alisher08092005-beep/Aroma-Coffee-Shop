
import React, { useState, useEffect, useMemo } from 'react';
import { Order, MenuItem, InventoryItem, OrderStatus, Category, Reservation, OrderItem } from '../types';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { SALES_CHART_DATA } from '../constants';
import { analyzeSalesTrends } from '../services/geminiService';

interface AdminProps {
  orders: Order[];
  menu: MenuItem[];
  inventory: InventoryItem[];
  reservations: Reservation[];
  setMenu: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  onUpdateOrder: (id: string, status: OrderStatus) => void;
  onLogout: () => void;
}

const Admin: React.FC<AdminProps> = ({ orders, menu, inventory, reservations, setMenu, setInventory, onUpdateOrder, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'Analytics' | 'Orders' | 'Menu' | 'Inventory' | 'Reservations'>('Analytics');
  const [aiInsight, setAiInsight] = useState<string>('Generating business insight...');
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);

  useEffect(() => {
    const fetchInsight = async () => {
      const insight = await analyzeSalesTrends(SALES_CHART_DATA);
      setAiInsight(insight);
    };
    fetchInsight();
  }, []);

  const metrics = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === OrderStatus.Completed || o.status === OrderStatus.Ready || o.status === OrderStatus.Preparing);
    const revenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? revenue / (completedOrders.length || 1) : 0;
    
    const itemSales: Record<string, { name: string, quantity: number, revenue: number }> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!itemSales[item.menuItemId]) {
          itemSales[item.menuItemId] = { name: item.name, quantity: 0, revenue: 0 };
        }
        itemSales[item.menuItemId].quantity += item.quantity;
        itemSales[item.menuItemId].revenue += item.price * item.quantity;
      });
    });

    const topSellers = Object.values(itemSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return { revenue, totalOrders, avgOrderValue, topSellers };
  }, [orders]);

  const handlePrint = () => {
    window.print();
  };

  const renderInvoiceModal = () => {
    if (!selectedOrderForInvoice) return null;
    const order = selectedOrderForInvoice;

    return (
      <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 print:p-0 print:bg-white">
        <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl animate-scale-up print:shadow-none print:rounded-none">
          <div className="p-8 space-y-6 print:p-4">
            <div className="text-center space-y-2 border-b border-dashed border-gray-300 pb-6">
              <h2 className="text-2xl font-serif font-bold tracking-tight">AROMA & BEANS</h2>
              <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">123 Espresso Lane, Coffee City</p>
              <p className="text-[10px] uppercase font-bold text-gray-500 tracking-widest">Order Type: {order.orderType}</p>
              {order.deliveryAddress && <p className="text-[9px] text-gray-400 font-medium">To: {order.deliveryAddress}</p>}
            </div>

            <div className="flex justify-between text-[11px] font-mono uppercase text-gray-600">
              <span>Order ID: #{order.id}</span>
              <span>{new Date(order.createdAt).toLocaleString()}</span>
            </div>

            <div className="space-y-4 border-b border-dashed border-gray-300 pb-6">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start text-sm font-mono">
                  <div className="flex-1 pr-4">
                    <div className="font-bold">{item.name}</div>
                    <div className="text-[10px] text-gray-500 italic">
                      {item.quantity} x ${item.price.toFixed(2)}
                      {item.customization && ` (${item.customization.size}, ${item.customization.milk})`}
                    </div>
                  </div>
                  <div className="font-bold">${(item.quantity * item.price).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-b border-dashed border-gray-300 pb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Subtotal</span>
                <span className="font-bold">${(order.total - (order.deliveryFee || 0)).toFixed(2)}</span>
              </div>
              {order.deliveryFee && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Delivery Fee</span>
                  <span className="font-bold text-[#d4a373]">+${order.deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-serif font-bold pt-2">
                <span>Total</span>
                <span className="text-[#5d4037]">${order.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="text-center space-y-4">
              <p className="text-[10px] italic text-gray-400">Thank you for visiting Aroma & Beans!</p>
              <div className="flex gap-3 print:hidden">
                <button onClick={() => setSelectedOrderForInvoice(null)} className="flex-1 py-3 rounded-xl border border-gray-200 text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all duration-300 hover:scale-105">Close</button>
                <button onClick={handlePrint} className="flex-1 py-3 bg-[#5d4037] text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-[#4a322c] transition-all duration-300 hover:scale-105">Print Receipt</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAnalytics = () => (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: `$${metrics.revenue.toFixed(2)}`, trend: '+12.5%', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '💰' },
          { label: 'Total Orders', value: metrics.totalOrders, trend: '+5.2%', color: 'text-sky-600', bg: 'bg-sky-50', icon: '📦' },
          { label: 'Avg. Order Value', value: `$${metrics.avgOrderValue.toFixed(2)}`, trend: '-1.4%', color: 'text-[#d4a373]', bg: 'bg-[#fcfaf7]', icon: '☕' },
          { label: 'Active Reserves', value: reservations.filter(r => r.status === 'Confirmed').length, trend: 'Stable', color: 'text-amber-600', bg: 'bg-amber-50', icon: '📅' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-[#e8dfd5] shadow-sm hover:shadow-xl transition-all duration-500 group cursor-default hover:scale-105">
            <div className="flex justify-between items-start mb-4">
              <div className="text-2xl transition-transform duration-500 group-hover:scale-125 group-hover:rotate-12">{stat.icon}</div>
              <span className={`text-[8px] font-bold px-2 py-1 rounded-lg ${stat.bg} ${stat.color}`}>{stat.trend}</span>
            </div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8d7c6e] mb-1">{stat.label}</div>
            <div className="text-3xl font-serif font-bold text-[#2d241e]">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] border border-[#e8dfd5] shadow-sm transition-all hover:shadow-lg">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-2xl font-serif text-[#5d4037]">Revenue Trends</h3>
              <p className="text-xs text-[#8d7c6e] font-bold uppercase tracking-widest mt-1">Daily Sales Distribution</p>
            </div>
            <div className="bg-[#fcfaf7] px-4 py-2 rounded-xl border border-[#e8dfd5] text-[10px] font-bold uppercase text-[#5d4037] transition-all hover:bg-white hover:border-[#d4a373]">This Week</div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SALES_CHART_DATA}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5d4037" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#5d4037" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#8d7c6e', fontSize: 11, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#8d7c6e', fontSize: 11}} />
                <Tooltip 
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', padding: '16px'}} 
                  cursor={{stroke: '#d4a373', strokeWidth: 1}}
                />
                <Area type="monotone" dataKey="sales" stroke="#5d4037" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[3rem] border border-[#e8dfd5] shadow-sm flex flex-col transition-all hover:shadow-lg">
          <h3 className="text-2xl font-serif text-[#5d4037] mb-8">Top Selling Drinks</h3>
          <div className="space-y-6 flex-1">
            {metrics.topSellers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-[#8d7c6e] space-y-4">
                <div className="text-4xl opacity-30 animate-pulse">🏜️</div>
                <p className="text-sm italic">No sales recorded yet.</p>
              </div>
            ) : metrics.topSellers.map((item, i) => (
              <div key={i} className="flex items-center gap-4 group cursor-default p-2 rounded-2xl transition-all hover:bg-[#fcfaf7]">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black transition-all duration-300 group-hover:scale-110 ${
                  i === 0 ? 'bg-[#5d4037] text-white shadow-lg' : 'bg-[#fcfaf7] border border-[#e8dfd5] text-[#5d4037]'
                }`}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold text-[#2d241e] group-hover:text-[#d4a373] transition-colors">{item.name}</div>
                  <div className="text-[10px] font-bold text-[#8d7c6e] uppercase tracking-widest">{item.quantity} units sold</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-[#5d4037]">${item.revenue.toFixed(2)}</div>
                  <div className="text-[8px] text-emerald-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity">Popular</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 p-6 bg-[#5d4037] rounded-[2rem] text-white transition-all hover:bg-[#4a322c] cursor-default group">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg group-hover:animate-bounce">✨</span>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] opacity-80">AI Business Insight</span>
            </div>
            <p className="text-xs leading-relaxed font-medium italic opacity-90">"{aiInsight}"</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-serif text-[#5d4037]">Order Management</h2>
        <div className="flex gap-2 bg-[#fcfaf7] p-1 rounded-2xl border border-[#e8dfd5]">
          {['All', 'Pickup', 'Delivery'].map(filter => (
            <button key={filter} className="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] hover:bg-white hover:text-[#5d4037] hover:shadow-sm transition-all duration-300 hover:scale-105 active:scale-95">
              {filter}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6">
        {orders.map(order => (
          <div key={order.id} className="bg-white p-8 rounded-[2.5rem] border border-[#e8dfd5] shadow-sm hover:border-[#d4a373] hover:shadow-xl transition-all duration-500 flex flex-col lg:flex-row justify-between gap-8 group">
            <div className="space-y-6 flex-1 text-left">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-serif text-xl font-bold border border-[#e8dfd5] shrink-0 transition-all duration-500 group-hover:scale-110 ${
                  order.orderType === 'Delivery' ? 'bg-[#d4a373] text-white shadow-lg' : 'bg-[#fcfaf7] text-[#5d4037]'
                }`}>
                  {order.orderType === 'Delivery' ? '🚚' : '☕'}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h4 className="text-xl font-bold text-[#2d241e] group-hover:text-[#d4a373] transition-colors">{order.customerName}</h4>
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full transition-all ${
                      order.status === OrderStatus.Pending ? 'bg-amber-100 text-amber-600' : 
                      order.status === OrderStatus.Preparing ? 'bg-sky-100 text-sky-600' :
                      order.status === OrderStatus.Ready ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'
                    }`}>{order.status}</span>
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e]">Order #{order.id} • {new Date(order.createdAt).toLocaleTimeString()}</p>
                  {order.orderType === 'Delivery' && order.deliveryAddress && (
                    <div className="flex items-center gap-2 text-[10px] text-[#5d4037] font-medium bg-[#fcfaf7] px-3 py-1.5 rounded-lg border border-[#e8dfd5] w-fit mt-2 transition-all hover:bg-white hover:shadow-sm">
                      <span className="text-base group-hover:animate-bounce">📍</span>
                      {order.deliveryAddress}
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] border-b border-[#f3f4f6] pb-1">Items Summary</p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-sm transition-all hover:translate-x-2">
                    <span className="font-black text-[#d4a373] bg-[#fcfaf7] w-6 h-6 flex items-center justify-center rounded-lg border border-[#e8dfd5] text-[10px] shadow-sm">{item.quantity}</span>
                    <span className="font-bold text-[#5d4037]">{item.name}</span>
                    {item.customization && <span className="text-[10px] text-[#8d7c6e] italic opacity-70">({item.customization.size}, {item.customization.milk})</span>}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col md:flex-row lg:flex-col items-center lg:items-end justify-between gap-6 shrink-0 lg:w-64">
              <div className="text-right">
                <div className="text-[10px] font-black uppercase tracking-widest text-[#8d7c6e] mb-1">Final Total</div>
                <div className="text-3xl font-serif font-bold text-[#5d4037] group-hover:text-[#d4a373] transition-colors">${order.total.toFixed(2)}</div>
                {order.deliveryFee && <div className="text-[9px] font-bold text-[#d4a373]">Incl. ${order.deliveryFee.toFixed(2)} Fee</div>}
              </div>
              
              <div className="flex flex-wrap gap-2 justify-end">
                <button 
                  onClick={() => setSelectedOrderForInvoice(order)}
                  className="px-4 py-2.5 rounded-xl border border-[#e8dfd5] text-[#5d4037] text-[10px] font-black uppercase tracking-widest hover:bg-[#5d4037] hover:text-white transition-all duration-300 flex items-center gap-2 hover:scale-105 active:scale-95"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" strokeWidth="2" /></svg>
                  Invoice
                </button>
                
                {order.status === OrderStatus.Pending && (
                  <button 
                    onClick={() => onUpdateOrder(order.id, OrderStatus.Preparing)}
                    className="px-4 py-2.5 rounded-xl bg-[#5d4037] text-white text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-[#4a322c] transition-all duration-300 hover:scale-105 active:scale-95"
                  >
                    Start Prep
                  </button>
                )}
                
                {order.status === OrderStatus.Preparing && (
                  <button 
                    onClick={() => onUpdateOrder(order.id, OrderStatus.Ready)}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-sky-700 transition-all duration-300 hover:scale-105 active:scale-95"
                  >
                    {order.orderType === 'Delivery' ? 'Out for Delivery' : 'Mark Ready'}
                  </button>
                )}

                {order.status === OrderStatus.Ready && (
                  <button 
                    onClick={() => onUpdateOrder(order.id, OrderStatus.Completed)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-emerald-700 transition-all duration-300 hover:scale-105 active:scale-95"
                  >
                    {order.orderType === 'Delivery' ? 'Confirm Arrival' : 'Hand Over'}
                  </button>
                )}

                <select 
                  value={order.status}
                  onChange={(e) => onUpdateOrder(order.id, e.target.value as OrderStatus)}
                  className="px-4 py-2.5 rounded-xl border border-[#e8dfd5] font-black text-[10px] uppercase tracking-widest outline-none bg-white transition-all duration-300 text-[#8d7c6e] w-full cursor-pointer hover:border-[#d4a373]"
                >
                  {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 pb-20">
      {renderInvoiceModal()}

      <div className="flex flex-col md:flex-row gap-8 mb-12 print:hidden">
        <div className="flex-1 flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {(['Analytics', 'Orders', 'Menu', 'Inventory', 'Reservations'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 hover:scale-105 active:scale-95 ${
                activeTab === tab 
                  ? 'bg-[#5d4037] text-white shadow-xl scale-105' 
                  : 'bg-white text-[#8d7c6e] border border-[#e8dfd5] hover:border-[#5d4037] hover:bg-[#fcfaf7]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <button onClick={onLogout} className="px-8 py-3 rounded-2xl bg-white border border-[#e8dfd5] text-red-400 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-50 hover:border-red-200 transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm">
          Logout Session
        </button>
      </div>

      <div className="animate-fade-in print:hidden">
        {activeTab === 'Analytics' && renderAnalytics()}
        {activeTab === 'Orders' && renderOrders()}
        {activeTab === 'Menu' && (
          <div className="bg-white p-12 rounded-[3rem] border border-[#e8dfd5] text-center transition-all hover:shadow-xl">
            <h3 className="text-3xl font-serif text-[#5d4037] mb-4">Menu Management</h3>
            <p className="text-[#8d7c6e] mb-12">Update pricing, stock availability, and item descriptions here.</p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#e8dfd5]">
                    <th className="pb-6 text-[11px] font-black uppercase text-[#8d7c6e] tracking-widest pl-4">Item</th>
                    <th className="pb-6 text-[11px] font-black uppercase text-[#8d7c6e] tracking-widest">Price</th>
                    <th className="pb-6 text-[11px] font-black uppercase text-[#8d7c6e] tracking-widest pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#fcfaf7]">
                  {menu.map(item => (
                    <tr key={item.id} className="group hover:bg-[#fcfaf7] transition-all duration-300">
                      <td className="py-6 pl-4 font-bold text-[#5d4037] group-hover:translate-x-2 transition-transform duration-300">{item.name}</td>
                      <td className="py-6 text-[#d4a373] font-black font-mono">${item.price.toFixed(2)}</td>
                      <td className="py-6 pr-4 text-[10px] font-black uppercase text-emerald-500">In Stock</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'Inventory' && (
          <div className="bg-white p-12 rounded-[3rem] border border-[#e8dfd5] text-center transition-all hover:shadow-xl">
            <h3 className="text-3xl font-serif text-[#5d4037] mb-4">Inventory Tracking</h3>
            <p className="text-[#8d7c6e] mb-12">Monitor ingredient levels and setup low-stock alerts.</p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
              {inventory.map(item => (
                <div key={item.id} className="p-8 bg-[#fcfaf7] rounded-[2.5rem] border border-[#e8dfd5] transition-all duration-500 hover:shadow-lg hover:-translate-y-2 group">
                  <div className="text-[10px] font-black uppercase text-[#8d7c6e] mb-2 tracking-widest">{item.name}</div>
                  <div className="text-3xl font-bold text-[#5d4037] mb-6 group-hover:text-[#d4a373] transition-colors">{item.quantity} <span className="text-sm font-medium">{item.unit}</span></div>
                  <div className="w-full bg-[#e8dfd5] h-2 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className="bg-[#5d4037] h-full transition-all duration-1000 group-hover:bg-[#d4a373]" 
                      style={{ width: `${Math.min(100, (item.quantity / 50) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'Reservations' && (
          <div className="bg-white p-12 rounded-[3rem] border border-[#e8dfd5] text-center transition-all hover:shadow-xl">
            <h3 className="text-3xl font-serif text-[#5d4037] mb-4">Floor Reservations</h3>
            <p className="text-[#8d7c6e] mb-12">Manage table bookings and upcoming events.</p>
            <div className="mt-8 grid grid-cols-1 gap-6 text-left">
              {reservations.length === 0 ? (
                <div className="py-20 text-center text-[#8d7c6e] opacity-40 italic">No reservations booked.</div>
              ) : reservations.map(res => (
                <div key={res.id} className="p-8 bg-[#fcfaf7] rounded-[2.5rem] border border-[#e8dfd5] flex flex-col md:flex-row items-center justify-between transition-all duration-500 hover:shadow-lg group">
                  <div className="space-y-1 text-center md:text-left">
                    <div className="font-bold text-xl text-[#2d241e] group-hover:text-[#d4a373] transition-colors">{res.name}</div>
                    <div className="text-[10px] font-black uppercase text-[#8d7c6e] tracking-[0.2em]">{res.date} • {res.time} • {res.guests} Guests</div>
                  </div>
                  <div className="mt-4 md:mt-0 px-6 py-2.5 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase rounded-xl border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">Confirmed</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleUp { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-scale-up { animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        
        @media print {
          body * { visibility: hidden; }
          .print\:hidden { display: none !important; }
          .fixed.inset-0.z-\[150\] { visibility: visible; position: absolute; left: 0; top: 0; width: 100%; height: auto; display: block; overflow: visible; background: white; }
          .fixed.inset-0.z-\[150\] * { visibility: visible; }
          .fixed.inset-0.z-\[150\] button { display: none; }
        }
      `}</style>
    </div>
  );
};

export default Admin;


import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider, useAuth } from './authContext';
import { Product, CartItem, Order } from './types';
import { getHoneySommelierAdvice } from './geminiService';

// --- Components ---

const Navbar = ({ cartCount, onOpenCart, onNavigate }: { cartCount: number, onOpenCart: () => void, onNavigate: (page: string) => void }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const [showAuthMenu, setShowAuthMenu] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-amber-100">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <button onClick={() => onNavigate('home')} className="text-2xl font-bold text-amber-900 tracking-tight flex items-center group">
            <i className="fas fa-tint mr-2 text-amber-500 group-hover:animate-bounce"></i>
            <span>HONEST DROP</span>
          </button>
          <div className="hidden md:flex space-x-8 text-sm font-semibold text-amber-900/70">
            <button onClick={() => onNavigate('home')} className="hover:text-amber-600 transition-colors font-bold uppercase tracking-widest text-[10px]">Home</button>
            <button onClick={() => onNavigate('about')} className="hover:text-amber-600 transition-colors font-bold uppercase tracking-widest text-[10px]">Our Story</button>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <button onClick={onOpenCart} className="relative p-2 text-amber-900 hover:text-amber-600 transition-colors">
            <i className="fas fa-shopping-bag text-xl"></i>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-white">
                {cartCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="relative">
              <button 
                onClick={() => setShowAuthMenu(!showAuthMenu)}
                className="flex items-center space-x-2 p-1 rounded-full hover:bg-amber-50 transition-colors"
              >
                <img src={user?.avatar} alt="Avatar" className="w-9 h-9 rounded-full border-2 border-amber-200" />
              </button>
              {showAuthMenu && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-amber-100 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                  <div className="px-4 py-3 border-b border-amber-50 bg-amber-50/30">
                    <p className="text-xs font-bold text-amber-900/40 uppercase tracking-widest">Signed in as</p>
                    <p className="text-sm font-bold text-amber-900 truncate">{user?.email}</p>
                  </div>
                  <button onClick={() => { onNavigate('profile'); setShowAuthMenu(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-amber-50 transition-colors flex items-center text-amber-900">
                    <i className="fas fa-user-circle mr-3 opacity-50"></i> Profile
                  </button>
                  <button onClick={() => { logout(); setShowAuthMenu(false); onNavigate('home'); }} className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center">
                    <i className="fas fa-sign-out-alt mr-3 opacity-50"></i> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button 
              onClick={() => onNavigate('auth')} 
              className="px-6 py-2.5 bg-amber-950 text-white rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-amber-800 transition-all shadow-lg active:scale-95"
            >
              Join the Hive
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const ProductCard: React.FC<{ product: Product, onAddToCart: (p: Product) => void, onQuickView: (p: Product) => void }> = ({ product, onAddToCart, onQuickView }) => (
  <div className="group bg-white rounded-3xl overflow-hidden border border-amber-50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
    <div className="relative aspect-[4/5] overflow-hidden bg-amber-50">
      <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
      <div className="absolute top-4 left-4">
        <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-amber-900 rounded-full shadow-sm">
          {product.category}
        </span>
      </div>
      <div className="absolute inset-0 bg-amber-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
        <button 
          onClick={() => onQuickView(product)}
          className="bg-white text-amber-950 px-6 py-3 rounded-full font-bold text-sm shadow-xl hover:scale-105 transition-transform"
        >
          Quick Look
        </button>
      </div>
    </div>
    <div className="p-8">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-xl font-bold text-amber-950">{product.name}</h3>
        <span className="text-xl font-serif text-amber-600 font-bold">${product.price.toFixed(2)}</span>
      </div>
      <p className="text-amber-900/60 text-sm line-clamp-2 mb-6 leading-relaxed h-10">{product.description}</p>
      <div className="flex flex-wrap gap-2 mb-8">
        {product.benefits.slice(0, 2).map(benefit => (
          <span key={benefit} className="text-[10px] bg-amber-50 text-amber-700 px-3 py-1 rounded-full font-bold uppercase tracking-tight">
             {benefit}
          </span>
        ))}
      </div>
      <button 
        onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
        className="w-full py-4 bg-amber-950 text-white rounded-2xl font-bold text-sm hover:bg-amber-900 transition-all flex items-center justify-center space-x-3 group/btn shadow-lg shadow-amber-950/10"
      >
        <i className="fas fa-plus text-[10px] transition-transform group-hover/btn:rotate-90"></i>
        <span>Add to Basket</span>
      </button>
    </div>
  </div>
);

const ProductModal = ({ product, isOpen, onClose, onAddToCart }: { product: Product | null, isOpen: boolean, onClose: () => void, onAddToCart: (p: Product) => void }) => {
  if (!product) return null;
  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-amber-950/40 backdrop-blur-md" onClick={onClose} />
      <div className={`relative bg-white w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl transition-all duration-500 transform ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-12'}`}>
        <button onClick={onClose} className="absolute top-8 right-8 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-amber-900 hover:scale-110 transition-transform">
          <i className="fas fa-times"></i>
        </button>
        <div className="flex flex-col md:flex-row h-full max-h-[90vh] overflow-y-auto md:overflow-hidden">
          <div className="md:w-1/2 bg-amber-50">
            <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
          </div>
          <div className="md:w-1/2 p-12 md:p-16 flex flex-col justify-center">
            <span className="text-amber-600 font-black uppercase tracking-[0.3em] text-xs mb-4">{product.category} Collection</span>
            <h2 className="text-5xl font-bold text-amber-950 mb-6">{product.name}</h2>
            <p className="text-2xl font-serif text-amber-700 font-bold mb-8">${product.price.toFixed(2)}</p>
            <p className="text-amber-900/60 text-lg leading-relaxed mb-10">{product.description}</p>
            
            <div className="space-y-4 mb-12">
              <h4 className="text-xs font-black text-amber-950 uppercase tracking-widest">Health Benefits</h4>
              <div className="grid grid-cols-2 gap-4">
                {product.benefits.map(benefit => (
                  <div key={benefit} className="flex items-center space-x-3 text-sm text-amber-900/80 bg-amber-50 p-4 rounded-2xl border border-amber-100">
                    <i className="fas fa-check-circle text-amber-500"></i>
                    <span className="font-semibold">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => { onAddToCart(product); onClose(); }}
              className="w-full py-5 bg-amber-950 text-white rounded-3xl font-bold text-lg hover:bg-amber-900 transition-all flex items-center justify-center space-x-4 shadow-2xl shadow-amber-950/20 active:scale-[0.98]"
            >
              <i className="fas fa-shopping-basket"></i>
              <span>Add to Basket</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const CartSidebar = ({ isOpen, onClose, items, onUpdateQty, onCheckout }: { 
  isOpen: boolean, 
  onClose: () => void, 
  items: CartItem[], 
  onUpdateQty: (id: string, delta: number) => void,
  onCheckout: () => void
}) => {
  const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <>
      <div className={`fixed inset-0 bg-amber-950/30 backdrop-blur-sm z-[60] transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose} />
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl transition-transform duration-500 ease-out transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-8 border-b border-amber-50 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-amber-950 flex items-center">
              <i className="fas fa-shopping-basket mr-4 text-amber-500"></i>
              Basket
            </h2>
            <button onClick={onClose} className="w-10 h-10 hover:bg-amber-50 rounded-full transition-colors flex items-center justify-center text-amber-900">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-40">
                <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center">
                  <i className="fas fa-shopping-bag text-4xl text-amber-300"></i>
                </div>
                <p className="text-amber-900 font-bold italic serif text-xl">"As silent as a winter hive..."</p>
                <button onClick={onClose} className="text-amber-950 font-black uppercase tracking-widest text-xs hover:underline underline-offset-4">Explore our gold</button>
              </div>
            ) : (
              items.map(item => (
                <div key={item.id} className="flex space-x-6 group/item">
                  <div className="w-24 h-24 bg-amber-50 rounded-2xl overflow-hidden flex-shrink-0 border border-amber-100 relative">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform group-hover/item:scale-110" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-amber-950 truncate">{item.name}</h4>
                      <span className="font-serif font-bold text-amber-700 ml-2">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <p className="text-[10px] text-amber-800/40 uppercase tracking-widest font-black mb-4">{item.category}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-amber-100 rounded-xl bg-amber-50/30">
                        <button onClick={() => onUpdateQty(item.id, -1)} className="px-3 py-1.5 text-amber-900 hover:text-amber-600 transition-colors"><i className="fas fa-minus text-[10px]"></i></button>
                        <span className="w-8 text-center text-xs font-bold text-amber-900">{item.quantity}</span>
                        <button onClick={() => onUpdateQty(item.id, 1)} className="px-3 py-1.5 text-amber-900 hover:text-amber-600 transition-colors"><i className="fas fa-plus text-[10px]"></i></button>
                      </div>
                      <button onClick={() => onUpdateQty(item.id, -item.quantity)} className="text-red-300 hover:text-red-500 transition-colors">
                        <i className="fas fa-trash-alt text-sm"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="p-8 border-t border-amber-100 bg-amber-50/20">
              <div className="flex justify-between items-center mb-8">
                <span className="text-amber-950/40 font-bold uppercase tracking-widest text-xs">Total</span>
                <span className="text-3xl font-serif font-bold text-amber-950">${total.toFixed(2)}</span>
              </div>
              <button 
                onClick={onCheckout}
                className="w-full py-5 bg-amber-950 text-white rounded-[2rem] font-bold shadow-2xl shadow-amber-950/20 hover:bg-amber-900 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center space-x-4"
              >
                <span>Checkout Now</span>
                <i className="fas fa-arrow-right text-xs"></i>
              </button>
              <div className="flex items-center justify-center space-x-2 mt-6 opacity-30">
                 <i className="fas fa-shield-alt text-[10px]"></i>
                 <span className="text-[10px] uppercase font-black tracking-widest">Secure Checkout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

const HoneySommelier = () => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsLoading(true);
    const advice = await getHoneySommelierAdvice(query);
    setResponse(advice);
    setIsLoading(false);
  };

  return (
    <div className="bg-amber-900 text-amber-50 rounded-[4rem] p-12 md:p-20 relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] -ml-48 -mb-48"></div>
      
      <div className="relative z-10 grid md:grid-cols-2 gap-20 items-center">
        <div>
          <span className="inline-block px-5 py-2 bg-amber-500/20 rounded-full text-[10px] font-black tracking-[0.3em] uppercase mb-10 border border-amber-500/30">Intelligence</span>
          <h2 className="text-5xl md:text-6xl font-bold mb-8 leading-tight">Meet our <br/> Honey <span className="italic font-normal serif text-amber-400">Sommelier</span></h2>
          <p className="text-amber-50/60 mb-12 leading-relaxed text-lg max-w-md">Our AI advisor is steeped in apicultural knowledge. Ask about flavor profiles, breakfast pairings, or wellness recipes.</p>
          <form onSubmit={handleAsk} className="relative group">
            <input 
              type="text" 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Suggest a honey for a charcuterie board..."
              className="w-full bg-white/5 border border-white/10 rounded-3xl py-6 pl-8 pr-20 focus:outline-none focus:ring-4 focus:ring-amber-500/20 transition-all placeholder:text-white/20 text-white text-lg"
            />
            <button 
              disabled={isLoading}
              className="absolute right-3 top-3 bottom-3 w-14 bg-amber-400 text-amber-900 rounded-2xl flex items-center justify-center hover:bg-amber-300 transition-colors shadow-lg shadow-amber-400/20 disabled:opacity-50"
            >
              {isLoading ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-paper-plane"></i>}
            </button>
          </form>
        </div>
        <div className={`min-h-[300px] flex flex-col justify-center bg-white/5 rounded-[3rem] p-12 border border-white/10 backdrop-blur-sm transition-all duration-700 ${response ? 'opacity-100 translate-x-0' : 'opacity-30 translate-x-4'}`}>
          {response ? (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <i className="fas fa-quote-left text-amber-400 mb-8 text-3xl"></i>
              <p className="text-amber-50 leading-relaxed text-xl serif italic">{response}</p>
              <div className="mt-10 flex items-center space-x-4">
                 <div className="w-10 h-0.5 bg-amber-400/30"></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-amber-400/60">Hive Concierge</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-10">
              <i className="fas fa-bee text-5xl mb-6 text-amber-400/20 animate-pulse"></i>
              <p className="text-xs font-black tracking-[0.2em] uppercase opacity-30">Awaiting your curiosity...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const questions = [
    { q: "Is your honey truly raw?", a: "Absolutely. We never heat our honey above hive temperature (approx. 95°F/35°C), ensuring all natural enzymes and pollens remain intact." },
    { q: "What is MGO in Manuka honey?", a: "MGO (Methylglyoxal) is the natural compound that gives Manuka honey its antibacterial potency. Higher numbers indicate higher strength." },
    { q: "Do you ship internationally?", a: "Yes, Honest Drop delivers global honey excellence to over 50 countries with carbon-neutral shipping." }
  ];

  return (
    <section className="py-32 bg-amber-50/30">
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="text-4xl font-bold text-amber-950 mb-16 text-center">Honey Wisdom</h2>
        <div className="space-y-4">
          {questions.map((item, idx) => (
            <div key={idx} className="bg-white rounded-3xl overflow-hidden border border-amber-100 shadow-sm">
              <button 
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                className="w-full px-8 py-6 flex justify-between items-center text-left hover:bg-amber-50/50 transition-colors"
              >
                <span className="font-bold text-amber-900">{item.q}</span>
                <i className={`fas fa-chevron-down text-amber-400 transition-transform duration-300 ${openIndex === idx ? 'rotate-180' : ''}`}></i>
              </button>
              <div className={`transition-all duration-300 overflow-hidden ${openIndex === idx ? 'max-h-40' : 'max-h-0'}`}>
                <div className="px-8 pb-6 text-amber-900/60 leading-relaxed">
                  {item.a}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// --- Pages ---

const Home = ({ products, onAddToCart, onQuickView, onNavigate }: { products: Product[], onAddToCart: (p: Product) => void, onQuickView: (p: Product) => void, onNavigate: (page: string) => void }) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Raw', 'Infused', 'Medical', 'Artisan'];

  const filteredProducts = useMemo(() => 
    activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory)
  , [products, activeCategory]);

  const handleShopScroll = (e: React.MouseEvent) => {
    e.preventDefault();
    const shopSection = document.getElementById('shop');
    if (shopSection) {
      shopSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <main className="pt-20">
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-amber-50">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&q=80&w=2000" 
            className="w-full h-full object-cover opacity-30 scale-105" 
            alt="Honey Background" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fffdf7] via-transparent to-[#fffdf7]/50"></div>
        </div>
        
        <div className="relative z-10 text-center max-w-5xl px-4 animate-in fade-in slide-in-from-bottom-12 duration-1000">
          <span className="inline-block px-6 py-2.5 bg-amber-950 text-amber-100 rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-12 shadow-xl">The Gold Standard</span>
          <h1 className="text-7xl md:text-9xl font-bold text-amber-950 mb-10 leading-[0.95] tracking-tight">The Essence <br/> of a <span className="text-amber-500 font-normal italic serif">Drop.</span></h1>
          <p className="text-xl md:text-2xl text-amber-900/60 mb-16 max-w-2xl mx-auto leading-relaxed serif italic">Artisan, raw, and unadulterated honey harvested from the world's most pristine environments.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-6 sm:space-y-0 sm:space-x-8">
            <button 
              onClick={handleShopScroll}
              className="px-12 py-6 bg-amber-950 text-white rounded-[2rem] font-bold shadow-2xl shadow-amber-950/20 hover:bg-amber-900 transition-all hover:scale-105 text-lg"
            >
              Shop Collection
            </button>
            <button 
              onClick={() => onNavigate('about')}
              className="flex items-center space-x-4 text-amber-950 font-bold group"
            >
              <span className="w-14 h-14 rounded-full border-2 border-amber-200 flex items-center justify-center group-hover:bg-amber-100 transition-all group-hover:border-amber-400">
                <i className="fas fa-play text-xs ml-1"></i>
              </span>
              <span className="text-lg">Our Story</span>
            </button>
          </div>
        </div>
      </section>

      <section id="shop" className="max-w-7xl mx-auto px-4 py-40">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-24 space-y-8">
          <div>
            <h2 className="text-5xl md:text-6xl font-bold text-amber-950 mb-6">Rare Harvests</h2>
            <p className="text-amber-900/40 text-lg max-w-md serif italic">Carefully selected blossoms from this season's most vibrant blooms.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
                  activeCategory === cat 
                  ? 'bg-amber-950 text-white shadow-xl' 
                  : 'bg-white text-amber-900/40 border border-amber-100 hover:border-amber-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onQuickView={onQuickView} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-40">
        <HoneySommelier />
      </section>

      <FAQ />
    </main>
  );
};

const About = () => (
  <main className="pt-20">
    <section className="max-w-4xl mx-auto px-4 py-32 text-center">
      <span className="text-amber-600 font-black uppercase tracking-[0.4em] text-xs mb-8 block">Our Philosophy</span>
      <h2 className="text-6xl font-bold text-amber-950 mb-16">Purity without <br/> Compromise</h2>
      <div className="aspect-[21/9] rounded-[4rem] overflow-hidden mb-24 shadow-2xl relative">
        <img src="https://images.unsplash.com/photo-1558583055-d7ac00b1adca?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover" alt="Beekeeping" />
        <div className="absolute inset-0 bg-amber-950/20"></div>
      </div>
      <div className="grid md:grid-cols-2 gap-16 text-left">
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-amber-950">Ethically Sourced</h3>
          <p className="text-lg text-amber-900/60 leading-relaxed">We work with local apiaries that treat their bees with the respect they deserve. No industrial farming, no forced production. Only nature's timeline.</p>
        </div>
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-amber-950">Never Pasteurized</h3>
          <p className="text-lg text-amber-900/60 leading-relaxed">Most honey is heat-treated into sugar water. We keep ours raw, preserving the pollen, propolis, and living enzymes that make it a superfood.</p>
        </div>
      </div>
    </section>
  </main>
);

const Profile = () => {
  const { user } = useAuth();
  
  const mockOrders: Order[] = [
    { id: 'HD-9921', date: 'Oct 12, 2023', total: 54.98, status: 'Delivered', items: [] },
    { id: 'HD-9012', date: 'Dec 01, 2023', total: 124.50, status: 'Processing', items: [] }
  ];

  if (!user) return <div className="pt-40 text-center">Please sign in to view your profile.</div>;

  return (
    <main className="pt-20 min-h-screen bg-amber-50/20">
      <div className="max-w-5xl mx-auto px-4 py-32">
        <div className="grid md:grid-cols-3 gap-12">
          <div className="md:col-span-1">
            <div className="bg-white rounded-[3rem] p-10 border border-amber-100 shadow-xl text-center">
              <img src={user.avatar} alt="Profile" className="w-32 h-32 rounded-[2rem] mx-auto border-4 border-amber-50 shadow-lg mb-6" />
              <h2 className="text-2xl font-bold text-amber-950 mb-1">{user.name}</h2>
              <p className="text-amber-900/40 text-sm mb-8">{user.email}</p>
              <button className="w-full py-4 border-2 border-amber-950 text-amber-950 rounded-2xl font-bold hover:bg-amber-950 hover:text-white transition-all">Edit Account</button>
            </div>
          </div>
          <div className="md:col-span-2">
            <h3 className="text-3xl font-bold text-amber-950 mb-10">Order History</h3>
            <div className="space-y-6">
              {mockOrders.map(order => (
                <div key={order.id} className="bg-white p-8 rounded-[2rem] border border-amber-100 flex items-center justify-between hover:border-amber-400 transition-colors shadow-sm">
                  <div className="flex items-center space-x-8">
                    <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                      <i className="fas fa-box-open text-xl"></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-950 text-lg">{order.id}</h4>
                      <p className="text-xs text-amber-900/30 uppercase tracking-[0.2em] font-black">{order.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-serif font-bold text-amber-950 text-xl mb-2">${order.total.toFixed(2)}</p>
                    <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${
                      order.status === 'Delivered' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

const AuthPage = ({ onNavigate }: { onNavigate: (p: string) => void }) => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onNavigate('home');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="pt-20 min-h-screen flex items-center justify-center px-4 bg-amber-50/20 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-1/4 -left-20 w-64 h-64 bg-amber-300/10 rounded-full blur-[80px]"></div>
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px]"></div>

      <div className="w-full max-w-xl bg-white rounded-[4rem] shadow-2xl p-12 md:p-16 border border-amber-100 relative z-10 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-amber-50 rounded-[2.5rem] flex items-center justify-center text-amber-600 mx-auto mb-10 shadow-inner shadow-amber-200/50">
            <i className={`fas ${isLogin ? 'fa-user-lock' : 'fa-user-plus'} text-4xl`}></i>
          </div>
          <h2 className="text-5xl font-bold text-amber-950 mb-4">{isLogin ? 'The Hive Awaits' : 'Join the Colony'}</h2>
          <p className="text-amber-900/40 serif italic text-base">
            {isLogin ? 'Welcome back to Honest Drop.' : 'Start your journey towards pure excellence.'}
          </p>
        </div>

        {error && (
          <div className="mb-10 p-5 bg-red-50 text-red-600 text-sm rounded-3xl border border-red-100 flex items-center space-x-4 animate-in slide-in-from-top-4">
            <i className="fas fa-exclamation-circle text-lg"></i>
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
             <div className="space-y-3">
                <label className="text-[10px] font-black text-amber-950 uppercase tracking-[0.3em] ml-4">Full Name</label>
                <input 
                  required
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-amber-50/30 border border-amber-100 rounded-3xl py-5 px-8 focus:outline-none focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-amber-950/20 text-lg"
                  placeholder="Bee Enthusiast"
                />
             </div>
          )}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-amber-950 uppercase tracking-[0.3em] ml-4">Email Identity</label>
            <input 
              required
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-amber-50/30 border border-amber-100 rounded-3xl py-5 px-8 focus:outline-none focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-amber-950/20 text-lg"
              placeholder="name@email.com"
            />
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-amber-950 uppercase tracking-[0.3em] ml-4">Secret Code</label>
            <input 
              required
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-amber-50/30 border border-amber-100 rounded-3xl py-5 px-8 focus:outline-none focus:ring-4 focus:ring-amber-500/10 transition-all placeholder:text-amber-950/20 text-lg"
              placeholder="••••••••"
            />
          </div>
          <button 
            disabled={loading}
            className="w-full py-6 bg-amber-950 text-white rounded-3xl font-bold shadow-2xl shadow-amber-950/20 hover:bg-amber-800 transition-all hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 text-xl mt-4"
          >
            {loading ? <i className="fas fa-spinner fa-spin mr-3"></i> : (isLogin ? 'Enter Hive' : 'Secure Entry')}
          </button>
        </form>

        <div className="mt-12 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-amber-900/60 hover:text-amber-950 transition-colors text-sm font-semibold"
          >
            {isLogin ? (
              <>Don't have an identity yet? <span className="text-amber-600 font-black uppercase tracking-widest text-[10px] ml-1">Sign Up</span></>
            ) : (
              <>Already part of the colony? <span className="text-amber-600 font-black uppercase tracking-widest text-[10px] ml-1">Log In</span></>
            )}
          </button>
        </div>
      </div>
    </main>
  );
};

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetch('./products.json')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error("Error loading products:", err));

    const savedCart = localStorage.getItem('hd_cart');
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem('hd_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      setIsCartOpen(false);
      setCurrentPage('auth');
      alert("Please join the hive to complete your purchase!");
    } else {
      alert("Purchase successful! Your Honest Drops are on their way.");
      setCart([]);
      setIsCartOpen(false);
    }
  };

  const renderPage = () => {
    switch(currentPage) {
      case 'home': return <Home products={products} onAddToCart={addToCart} onQuickView={setSelectedProduct} onNavigate={setCurrentPage} />;
      case 'about': return <About />;
      case 'profile': return <Profile />;
      case 'auth': return <AuthPage onNavigate={setCurrentPage} />;
      default: return <Home products={products} onAddToCart={addToCart} onQuickView={setSelectedProduct} onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen text-amber-950 selection:bg-amber-200">
      <Navbar 
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)} 
        onOpenCart={() => setIsCartOpen(true)}
        onNavigate={setCurrentPage}
      />
      
      {renderPage()}

      <ProductModal 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onAddToCart={addToCart} 
      />

      <CartSidebar 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cart}
        onUpdateQty={updateQty}
        onCheckout={handleCheckout}
      />

      <footer className="bg-amber-950 text-amber-50/40 py-32 border-t border-amber-900/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-20 mb-20">
            <div className="col-span-2">
              <h3 className="text-white text-2xl font-bold mb-8 tracking-tighter">HONEST DROP</h3>
              <p className="max-w-xs leading-relaxed mb-10 text-lg serif italic">Pure, raw, and unadulterated honey harvested with respect for the pollinators of our planet.</p>
              <div className="flex space-x-6 text-white/60">
                <i className="fab fa-instagram hover:text-white cursor-pointer transition-colors text-xl"></i>
                <i className="fab fa-facebook hover:text-white cursor-pointer transition-colors text-xl"></i>
                <i className="fab fa-pinterest hover:text-white cursor-pointer transition-colors text-xl"></i>
              </div>
            </div>
            <div>
              <h4 className="text-white font-black mb-8 uppercase text-[10px] tracking-[0.3em]">Explore</h4>
              <ul className="space-y-5 text-sm font-semibold">
                <li className="hover:text-white cursor-pointer transition-colors">Our Harvests</li>
                <li className="hover:text-white cursor-pointer transition-colors">Gift Curations</li>
                <li className="hover:text-white cursor-pointer transition-colors">Bulk Supply</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-black mb-8 uppercase text-[10px] tracking-[0.3em]">Concierge</h4>
              <ul className="space-y-5 text-sm font-semibold">
                <li className="hover:text-white cursor-pointer transition-colors">Track Delivery</li>
                <li className="hover:text-white cursor-pointer transition-colors">Ethical Standards</li>
                <li className="hover:text-white cursor-pointer transition-colors">Contact Hive</li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-[10px] font-black uppercase tracking-[0.2em]">
            <p>&copy; 2023 Honest Drop. All rights reserved.</p>
            <div className="flex space-x-8 mt-6 md:mt-0">
               <span className="cursor-pointer hover:text-white">Privacy</span>
               <span className="cursor-pointer hover:text-white">Terms</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

const Root = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

createRoot(document.getElementById('root')!).render(<Root />);

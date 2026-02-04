
import React, { useState } from 'react';

const GALLERY_IMAGES = [
  { id: 1, url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800', category: 'Atmosphere', likes: '1.2k', comments: '45' },
  { id: 2, url: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?auto=format&fit=crop&q=80&w=800', category: 'Craft', likes: '842', comments: '12' },
  { id: 3, url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=800', category: 'Interior', likes: '2.1k', comments: '89' },
  { id: 4, url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=800', category: 'Morning', likes: '954', comments: '31' },
  { id: 5, url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=800', category: 'Community', likes: '1.5k', comments: '56' },
  { id: 6, url: 'https://images.unsplash.com/photo-1507133750040-4a8f5700817f?auto=format&fit=crop&q=80&w=800', category: 'Detail', likes: '732', comments: '18' },
  { id: 7, url: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=800', category: 'Atmosphere', likes: '1.1k', comments: '22' },
  { id: 8, url: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?auto=format&fit=crop&q=80&w=800', category: 'Craft', likes: '2.4k', comments: '104' },
  { id: 9, url: 'https://images.unsplash.com/photo-1525648199074-cee30ba79a4a?auto=format&fit=crop&q=80&w=800', category: 'Interior', likes: '3.2k', comments: '142' },
];

const Gallery: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  const activeImage = GALLERY_IMAGES.find(img => img.id === selectedImage);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-fade-in">
      <div className="text-center mb-16 space-y-4">
        <span className="text-[#d4a373] font-black uppercase tracking-[0.4em] text-[10px] block">Visual Journal</span>
        <h1 className="text-6xl font-serif text-[#5d4037]">Atmospheric Stories</h1>
        <p className="text-[#8d7c6e] max-w-2xl mx-auto text-lg">A curated collection of moments from within our walls, capturing the essence of the perfect brew.</p>
      </div>

      {/* Instagram Feed Style Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-1 md:gap-8 mb-24">
        {GALLERY_IMAGES.map((img) => (
          <div 
            key={img.id} 
            onClick={() => setSelectedImage(img.id)}
            className="aspect-square relative group cursor-pointer overflow-hidden rounded-sm md:rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500"
          >
            <img 
              src={`${img.url}&w=800&h=800&fit=crop`} 
              alt={img.category} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-8 text-white font-bold">
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                <span>{img.likes}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"/></svg>
                <span>{img.comments}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Masonry Featured Section */}
      <div className="pt-24 border-t border-[#e8dfd5]">
        <h2 className="text-4xl font-serif text-[#5d4037] mb-12 text-center md:text-left">Behind the Counter</h2>
        <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
           {[
             'https://images.unsplash.com/photo-1447933630913-221b44e01337?auto=format&fit=crop&q=80&w=800',
             'https://images.unsplash.com/photo-1512568400610-62da28bc8a13?auto=format&fit=crop&q=80&w=800',
             'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=800',
             'https://images.unsplash.com/photo-1459755486867-b55449bb39ff?auto=format&fit=crop&q=80&w=800',
             'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
             'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&q=80&w=800'
           ].map((url, i) => (
             <div key={i} className="break-inside-avoid rounded-[2.5rem] overflow-hidden shadow-lg hover:-translate-y-2 transition-transform duration-500 border-4 border-white">
                <img src={url} alt="Candid moment" className="w-full h-auto" />
             </div>
           ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <div 
          className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-12 animate-fade-in"
          onClick={() => setSelectedImage(null)}
        >
          <button className="absolute top-10 right-10 text-white hover:text-[#d4a373] transition-colors">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" /></svg>
          </button>
          
          <div className="max-w-5xl w-full h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <img 
              src={`${activeImage.url}&w=1600`} 
              alt="Preview" 
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl animate-scale-up"
            />
            <div className="absolute bottom-10 left-10 md:left-24 text-white">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#d4a373] block mb-2">{activeImage.category}</span>
              <h3 className="text-3xl font-serif">Signature Moment #{activeImage.id}</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;

import React from 'react';
import { LinkCardItem, TextItem, PixelImageItem, StickerItem } from '../../types';

export const RenderLinkCard: React.FC<{ item: LinkCardItem }> = ({ item }) => {
  if (item.cardVariant === 'badge') {
    return (
      <div className="w-full h-full bg-white rounded-lg shadow-md border border-gray-200 p-2 flex items-center justify-center overflow-hidden">
        <div className="flex items-center space-x-2">
          {item.thumbnailUrl && (
            <img src={item.thumbnailUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
          )}
          <span className="text-xs font-bold truncate max-w-[80%] text-gray-800">{item.title}</span>
        </div>
      </div>
    );
  }
  
  if (item.cardVariant === 'text') {
    return (
      <div className="w-full h-full bg-white/80 backdrop-blur-sm rounded-lg shadow-sm border border-gray-200 p-3 flex flex-col justify-center overflow-hidden">
        <h3 className="text-sm font-bold text-gray-900 truncate">{item.title}</h3>
        <p className="text-xs text-gray-500 truncate">{item.url}</p>
      </div>
    );
  }

  // Large (Default)
  return (
    <div className="w-full h-full bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col overflow-hidden">
      {item.thumbnailUrl && (
        <div className="h-[60%] w-full bg-gray-100">
           <img src={item.thumbnailUrl} alt="" className="w-full h-full object-cover pointer-events-none" />
        </div>
      )}
      <div className="p-3 flex-1 flex flex-col justify-center bg-white">
        <h3 className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</h3>
        <p className="text-xs text-gray-500 line-clamp-2 mt-1">{item.description}</p>
      </div>
    </div>
  );
};

export const RenderText: React.FC<{ item: TextItem }> = ({ item }) => {
  const fontMap: Record<string, string> = {
    gaegu: 'font-gaegu',
    dodum: 'font-dodum',
    nanum: 'font-nanum',
    sans: 'font-sans'
  };

  return (
    <div 
      className={`w-full h-full flex items-center ${fontMap[item.fontFamily]} leading-snug`}
      style={{ 
        color: item.color, 
        justifyContent: item.textAlign === 'center' ? 'center' : item.textAlign === 'right' ? 'flex-end' : 'flex-start',
        fontSize: `${item.fontSize}px`, 
        fontWeight: item.fontWeight
      }}
    >
      {item.text}
    </div>
  );
};

export const RenderPixelImage: React.FC<{ item: PixelImageItem }> = ({ item }) => {
  return (
    <img 
      src={item.imageUrl} 
      alt="Pixel" 
      className="w-full h-full object-contain pointer-events-none image-pixelated"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export const RenderSticker: React.FC<{ item: StickerItem }> = ({ item }) => {
  // Mapping ID to emoji for simplicity, in real app this would be an image
  const emojiMap: Record<string, string> = {
    'star_yellow': '⭐', 'heart_red': '❤️', 'sparkles': '✨', 'cherry': '🍒',
    'bow': '🎀', 'cat': '🐱', 'dog': '🐶', 'music': '🎵', 'cd': '💿', 'flower': '🌸'
  };

  return (
    <div className="w-full h-full flex items-center justify-center text-[5rem] leading-none pointer-events-none select-none">
      {emojiMap[item.stickerId] || '❓'}
    </div>
  );
};

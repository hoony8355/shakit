import React, { useState, useRef, useEffect } from 'react';
import { ShakitDoc, CanvasItem, LinkCardItem, TextItem, PixelImageItem, StickerItem } from '../../types';
import { mockParseOgMeta, generateId, pixelateImage } from '../../lib/utils';
import { STICKERS, COLORS, FONTS } from '../../constants';
import { DraggableItem } from './DraggableItem';
import { RenderLinkCard, RenderText, RenderPixelImage, RenderSticker } from './RenderItems';
import { Button } from '../ui/Button';
import { storageService } from '../../lib/service';

interface CanvasEditorProps {
  initialDoc: ShakitDoc;
  onSave: (doc: ShakitDoc) => void;
  onExit: () => void;
}

export const CanvasEditor: React.FC<CanvasEditorProps> = ({ initialDoc, onSave, onExit }) => {
  const [doc, setDoc] = useState<ShakitDoc>(initialDoc);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tools state
  const [activeTool, setActiveTool] = useState<'none' | 'link' | 'text'>('none');
  const [linkInput, setLinkInput] = useState('');
  const [isProcessingLink, setIsProcessingLink] = useState(false);

  const selectedItem = doc.items.find(i => i.id === selectedId);

  const updateItem = (id: string, updates: Partial<CanvasItem>) => {
    setDoc(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, ...updates } as CanvasItem : item)
    }));
  };

  const deleteItem = (id: string) => {
    setDoc(prev => ({ ...prev, items: prev.items.filter(i => i.id !== id) }));
    setSelectedId(null);
  };

  const addItem = (item: CanvasItem) => {
    setDoc(prev => ({ ...prev, items: [...prev.items, item] }));
    setSelectedId(item.id);
    setActiveTool('none');
  };

  // --- Handlers ---

  const handleAddLink = async () => {
    if (!linkInput) return;
    setIsProcessingLink(true);
    try {
      const meta = await mockParseOgMeta(linkInput);
      const newItem: LinkCardItem = {
        id: generateId(),
        type: 'link_card',
        x: 0.1, y: 0.1, width: 0.4, height: 0.2, rotation: 0, zIndex: doc.items.length + 1,
        url: linkInput,
        cardVariant: 'large',
        title: meta.title,
        description: meta.description,
        thumbnailUrl: meta.image,
        siteName: meta.site_name
      };
      addItem(newItem);
      setLinkInput('');
    } catch (e) {
      alert("링크 정보를 가져오는데 실패했습니다.");
    } finally {
      setIsProcessingLink(false);
    }
  };

  const handleAddText = () => {
    const newItem: TextItem = {
      id: generateId(),
      type: 'text',
      x: 0.3, y: 0.3, width: 0.4, height: 0.1, rotation: 0, zIndex: doc.items.length + 1,
      text: "Double click to edit",
      fontFamily: 'dodum',
      fontSize: 24,
      fontWeight: 'normal',
      color: '#000000',
      textAlign: 'center'
    };
    addItem(newItem);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // 1. Client-side pixelation (returns base64)
      const pixelDataUrl = await pixelateImage(file);
      
      // 2. Upload to Firebase Storage
      const downloadUrl = await storageService.uploadImage(pixelDataUrl, doc.ownerId);

      const newItem: PixelImageItem = {
        id: generateId(),
        type: 'pixel_image',
        x: 0.2, y: 0.2, width: 0.3, height: 0.3, rotation: 0, zIndex: doc.items.length + 1,
        imageUrl: downloadUrl
      };
      addItem(newItem);
    } catch (err) {
      console.error(err);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddSticker = (stickerId: string) => {
    const newItem: StickerItem = {
      id: generateId(),
      type: 'sticker',
      x: 0.4, y: 0.4, width: 0.15, height: 0.15, rotation: 0, zIndex: doc.items.length + 1,
      stickerId
    };
    addItem(newItem);
  };

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(doc);
    setIsSaving(false);
  };

  // --- UI Render ---

  return (
    <div className="flex h-screen flex-col bg-gray-50 md:flex-row">
      {/* Sidebar / Toolbar */}
      <div className="w-full bg-white border-b md:w-80 md:border-r md:border-b-0 flex flex-col z-20 shadow-sm">
        <div className="p-4 border-b flex justify-between items-center">
          <h1 className="font-gaegu text-2xl font-bold text-brand-600 cursor-pointer" onClick={onExit}>shakit</h1>
          <div className="flex space-x-2">
            <Button size="sm" variant="outline" onClick={onExit}>Exit</Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          {/* Add Tools */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Add Elements</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setActiveTool('link')}>🔗 Link Card</Button>
              <Button variant="secondary" onClick={handleAddText}>T Text</Button>
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                {isUploading ? 'Uploading...' : '🖼️ Image'}
              </Button>
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
            </div>
          </div>

          {/* Contextual Tools */}
          {activeTool === 'link' && (
            <div className="bg-brand-50 p-3 rounded-lg border border-brand-100 animate-in fade-in slide-in-from-top-2">
              <label className="text-xs font-medium text-brand-800">Paste URL</label>
              <input 
                className="w-full mt-1 p-2 border rounded text-sm mb-2" 
                placeholder="https://youtube.com/..." 
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
              />
              <Button size="sm" className="w-full" onClick={handleAddLink} disabled={isProcessingLink}>
                {isProcessingLink ? 'Fetching...' : 'Add Card'}
              </Button>
            </div>
          )}

          {/* Stickers */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Stickers</h3>
            <div className="grid grid-cols-5 gap-2">
              {STICKERS.map(s => (
                <button 
                  key={s.id} 
                  className="text-2xl hover:scale-125 transition-transform"
                  onClick={() => handleAddSticker(s.id)}
                >
                  {s.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Inspector / Properties */}
          {selectedItem && (
             <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-2">
                 <h3 className="text-xs font-bold text-brand-600 uppercase tracking-wider">Edit Selected</h3>
                 <button onClick={() => deleteItem(selectedItem.id)} className="text-xs text-red-500 hover:underline">Delete</button>
              </div>

              <div className="space-y-3">
                 {/* Common Props */}
                 <div className="flex items-center space-x-2">
                   <label className="text-xs w-10">Layer</label>
                   <input 
                    type="range" min="1" max="100" 
                    value={selectedItem.zIndex} 
                    onChange={(e) => updateItem(selectedItem.id, { zIndex: Number(e.target.value) })}
                    className="flex-1"
                   />
                 </div>

                 {/* Text Specific */}
                 {selectedItem.type === 'text' && (
                   <>
                    <input 
                      className="w-full p-2 border rounded text-sm"
                      value={(selectedItem as TextItem).text}
                      onChange={(e) => updateItem(selectedItem.id, { text: e.target.value })}
                    />
                    <div className="flex gap-2 flex-wrap">
                      {FONTS.map(f => (
                        <button 
                          key={f.id}
                          className={`px-2 py-1 text-xs border rounded ${f.class} ${(selectedItem as TextItem).fontFamily === f.id ? 'bg-brand-100 border-brand-500' : ''}`}
                          onClick={() => updateItem(selectedItem.id, { fontFamily: f.id as any })}
                        >
                          {f.name}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {COLORS.map(c => (
                        <button 
                          key={c}
                          className="w-5 h-5 rounded-full border border-gray-200"
                          style={{ backgroundColor: c }}
                          onClick={() => updateItem(selectedItem.id, { color: c })}
                        />
                      ))}
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="text-xs w-10">Size</label>
                      <input 
                        type="range" min="12" max="100" 
                        value={(selectedItem as TextItem).fontSize} 
                        onChange={(e) => updateItem(selectedItem.id, { fontSize: Number(e.target.value) })}
                        className="flex-1"
                      />
                    </div>
                   </>
                 )}

                 {/* Link Card Specific */}
                 {selectedItem.type === 'link_card' && (
                   <div className="flex gap-2">
                     {['large', 'text', 'badge'].map(variant => (
                       <button
                        key={variant}
                        className={`flex-1 text-xs py-1 border rounded capitalize ${(selectedItem as LinkCardItem).cardVariant === variant ? 'bg-brand-100 border-brand-500' : ''}`}
                        onClick={() => updateItem(selectedItem.id, { cardVariant: variant as any })}
                       >
                        {variant}
                       </button>
                     ))}
                   </div>
                 )}
              </div>
             </div>
          )}

           {/* Background Color */}
           {!selectedItem && (
              <div className="border-t pt-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Background</h3>
                <div className="flex gap-2 flex-wrap">
                    {COLORS.map(c => (
                      <button 
                        key={c}
                        className={`w-6 h-6 rounded border border-gray-200 ${doc.backgroundColor === c ? 'ring-2 ring-brand-300' : ''}`}
                        style={{ backgroundColor: c }}
                        onClick={() => setDoc(prev => ({...prev, backgroundColor: c}))}
                      />
                    ))}
                </div>
              </div>
           )}

           {/* Document Title Edit */}
           {!selectedItem && (
             <div className="border-t pt-4">
               <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Page Settings</h3>
               <label className="text-xs text-gray-500">Title</label>
               <input 
                 className="w-full mt-1 p-2 border rounded text-sm"
                 value={doc.title}
                 onChange={(e) => setDoc(prev => ({...prev, title: e.target.value}))}
               />
               <div className="text-xs text-gray-400 mt-2">
                 Handle: <span className="font-mono">{doc.handle}</span>
               </div>
             </div>
           )}

        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 bg-gray-200 overflow-hidden relative flex items-center justify-center p-8">
        <div 
          ref={canvasRef}
          className="relative shadow-2xl transition-colors duration-300 bg-white"
          style={{ 
            width: '100%', 
            maxWidth: '500px', 
            aspectRatio: '4/5',
            backgroundColor: doc.backgroundColor 
          }}
          onClick={() => setSelectedId(null)}
        >
           {/* Grid Pattern Overlay for 'Dakku' feel */}
           <div 
            className="absolute inset-0 pointer-events-none opacity-20" 
            style={{ 
              backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', 
              backgroundSize: '20px 20px' 
            }} 
           />

           {doc.items.map(item => (
             <DraggableItem
                key={item.id}
                item={item}
                canvasRef={canvasRef}
                isSelected={selectedId === item.id}
                onSelect={setSelectedId}
                onUpdate={updateItem}
             >
                {item.type === 'link_card' && <RenderLinkCard item={item as LinkCardItem} />}
                {item.type === 'text' && <RenderText item={item as TextItem} />}
                {item.type === 'pixel_image' && <RenderPixelImage item={item as PixelImageItem} />}
                {item.type === 'sticker' && <RenderSticker item={item as StickerItem} />}
             </DraggableItem>
           ))}
        </div>
      </div>
    </div>
  );
};

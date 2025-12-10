export const generateId = () => Math.random().toString(36).substr(2, 9);

export async function pixelateImage(file: File, size = 64): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.src = url;
    
    img.onload = async () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("No context");

      // Calculate aspect ratio
      const aspect = img.width / img.height;
      const w = size;
      const h = size / aspect;

      // Draw small
      const smallCanvas = document.createElement("canvas");
      smallCanvas.width = w;
      smallCanvas.height = h;
      const smallCtx = smallCanvas.getContext("2d");
      if (!smallCtx) return reject("No small context");
      smallCtx.drawImage(img, 0, 0, w, h);

      // Draw back large (simulated pixelation)
      canvas.width = 500; // Standardize output width
      canvas.height = 500 / aspect;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(smallCanvas, 0, 0, canvas.width, canvas.height);

      resolve(canvas.toDataURL("image/png"));
      URL.revokeObjectURL(url);
    };

    img.onerror = (e) => reject(e);
  });
}

// Mock OG Parser since we don't have a backend proxy
export const mockParseOgMeta = async (url: string): Promise<{ title: string; description: string; image: string; site_name: string }> => {
  // Simulate delay
  await new Promise(r => setTimeout(r, 800));
  
  const domain = new URL(url).hostname;
  
  if (url.includes('youtube') || url.includes('youtu.be')) {
    return {
      title: 'YouTube Video: My Favorite Playlist',
      description: 'Watch this amazing video about relaxing vibes.',
      image: 'https://picsum.photos/seed/youtube/600/315',
      site_name: 'YouTube'
    };
  }
  
  if (url.includes('instagram')) {
    return {
      title: 'Instagram Post by @shakit',
      description: 'Check out this photo!',
      image: 'https://picsum.photos/seed/insta/500/500',
      site_name: 'Instagram'
    };
  }

  return {
    title: `Link to ${domain}`,
    description: 'This is a cool website I found.',
    image: `https://picsum.photos/seed/${domain}/600/315`,
    site_name: domain
  };
};

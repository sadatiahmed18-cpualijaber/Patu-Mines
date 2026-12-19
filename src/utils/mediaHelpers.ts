import {LiveFeedItem} from '../types/bumsa';

export function getYouTubeEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') ?? '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.slice('/embed/'.length).split('/')[0] ?? '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.slice('/shorts/'.length).split('/')[0] ?? '';
      } else if (parsed.pathname.startsWith('/live/')) {
        videoId = parsed.pathname.slice('/live/'.length).split('/')[0] ?? '';
      }
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}`;
    }
    return null;
  } catch {
    return null;
  }
}

export function getFeedPhotos(item: LiveFeedItem): string[] {
  const photos: string[] = [];
  if (Array.isArray(item.photoGallery)) {
    for (const url of item.photoGallery) {
      if (typeof url === 'string' && url.trim() && !photos.includes(url)) {
        photos.push(url);
      }
    }
  }
  if (item.imageDataUrl && item.imageDataUrl.trim() && !photos.includes(item.imageDataUrl)) {
    photos.unshift(item.imageDataUrl);
  }
  return photos;
}

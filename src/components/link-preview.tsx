"use client";

import { useEffect, useState } from "react";
import { Link2, ExternalLink } from "lucide-react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL
  ? process.env.NEXT_PUBLIC_API_URL
  : "https://flub-api.anshbhardwaj-student.workers.dev";

interface LinkPreviewData {
  title: string;
  description: string;
  image: string;
  url: string;
}

const CACHE = new Map<string, LinkPreviewData | null>();

export function LinkPreview({ url }: { url: string }) {
  const [data, setData] = useState<LinkPreviewData | null>(CACHE.get(url) || null);
  const [loading, setLoading] = useState(!CACHE.has(url));
  const [error, setError] = useState<boolean>(CACHE.get(url) === null);

  // Check for image URL
  const isImage = url.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null;
  
  // Check for YouTube URL
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  const isYoutube = ytMatch != null;
  const ytVideoId = ytMatch ? ytMatch[1] : null;

  useEffect(() => {
    if (isImage || isYoutube) return; // Do not fetch metadata for direct images or youtube embeds
    if (CACHE.has(url)) return;

    setLoading(true);
    fetch(`${API_URL}/api/utils/link-preview?url=${encodeURIComponent(url)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((json) => {
        if (json.error) throw new Error(json.error);
        CACHE.set(url, json);
        setData(json);
        setError(false);
      })
      .catch(() => {
        CACHE.set(url, null);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [url]);

  if (isImage) {
    return (
      <div className="mt-2 w-full max-w-sm rounded-md overflow-hidden border border-border bg-black/20">
        <img src={url} alt="Image embed" className="w-full h-auto object-contain max-h-[300px]" />
      </div>
    );
  }

  if (isYoutube && ytVideoId) {
    return (
      <div className="mt-2 w-full max-w-md rounded-md overflow-hidden border border-border bg-black">
        <iframe 
          width="100%" 
          height="250" 
          src={`https://www.youtube.com/embed/${ytVideoId}`} 
          title="YouTube video player" 
          frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen 
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mt-2 w-full max-w-sm h-16 rounded-md bg-accent/50 animate-pulse border border-border flex items-center px-4">
        <Link2 className="w-5 h-5 text-muted-foreground/50 mr-3" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-muted rounded w-3/4" />
          <div className="h-2 bg-muted rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (error || !data || (!data.title && !data.description && !data.image)) return null;

  return (
    <a 
      href={url} 
      target="_blank" 
      rel="noopener noreferrer" 
      className="group mt-2 flex flex-col w-full max-w-md rounded-md bg-accent/30 border border-border hover:bg-accent/50 transition-colors overflow-hidden"
    >
      <div className="p-3 flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground group-hover:text-emerald-400 transition-colors truncate mb-1 flex items-center gap-1.5">
            {data.title || data.url}
            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h4>
          {data.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {data.description}
            </p>
          )}
        </div>
      </div>
      {data.image && (
        <div className="w-full h-48 bg-black/20 border-t border-border overflow-hidden">
          <img src={data.image} alt="Preview" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
        </div>
      )}
    </a>
  );
}

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Twitter, Facebook, Link as LinkIcon } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  imageUrl?: string;
}

export function ShareModal({ isOpen, onClose, title, description, imageUrl }: ShareModalProps) {
  const currentUrl = window.location.href; // Basic fallback since it's an SPA

  // Update dynamic Open Graph meta tags when modal opens
  useEffect(() => {
    if (isOpen) {
      const setMetaTag = (selector: string, attribute: string, value: string) => {
        let tag = document.querySelector(selector);
        if (!tag) {
          tag = document.createElement('meta');
          if (selector.includes('property=')) {
            const prop = selector.match(/property="([^"]+)"/)?.[1];
            if (prop) tag.setAttribute('property', prop);
          } else if (selector.includes('name=')) {
            const name = selector.match(/name="([^"]+)"/)?.[1];
            if (name) tag.setAttribute('name', name);
          }
          document.head.appendChild(tag);
        }
        tag.setAttribute(attribute, value);
      };

      setMetaTag('meta[property="og:title"]', 'content', title);
      setMetaTag('meta[property="og:description"]', 'content', description);
      if (imageUrl) setMetaTag('meta[property="og:image"]', 'content', imageUrl);
      setMetaTag('meta[property="og:url"]', 'content', currentUrl);
      
      setMetaTag('meta[name="twitter:title"]', 'content', title);
      setMetaTag('meta[name="twitter:description"]', 'content', description);
      if (imageUrl) setMetaTag('meta[name="twitter:image"]', 'content', imageUrl);
      
      document.title = `${title} | Fast & Furious Archive`;

      // Cleanup function to avoid leaving these on other pages
      return () => {
        document.title = 'Fast & Furious Archive';
      };
    }
  }, [isOpen, title, description, imageUrl, currentUrl]);

  if (!isOpen) return null;

  const handleShareTwitter = () => {
    const text = encodeURIComponent(`Check out ${title} on the Fast & Furious Archive!\n\n${description}`);
    const url = encodeURIComponent(currentUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'width=600,height=400');
  };

  const handleShareFacebook = () => {
    const url = encodeURIComponent(currentUrl);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(currentUrl);
    alert('Link copied to clipboard!');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-zinc-900 border border-white/10 rounded-xl p-6 w-full max-w-sm relative shadow-2xl"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h3 className="text-xl font-bold uppercase italic tracking-wider text-white mb-6 pr-8">
            Share this file
          </h3>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleShareTwitter}
              className="flex items-center gap-3 px-4 py-3 bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white rounded border border-[#1DA1F2]/30 transition-colors uppercase text-xs font-bold tracking-widest"
            >
              <Twitter className="w-5 h-5" />
              Share on Twitter
            </button>
            <button
              onClick={handleShareFacebook}
              className="flex items-center gap-3 px-4 py-3 bg-[#4267B2]/10 text-[#4267B2] hover:bg-[#4267B2] hover:text-white rounded border border-[#4267B2]/30 transition-colors uppercase text-xs font-bold tracking-widest"
            >
              <Facebook className="w-5 h-5" />
              Share on Facebook
            </button>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-3 px-4 py-3 bg-white/5 text-gray-300 hover:bg-white hover:text-black rounded border border-white/10 transition-colors uppercase text-xs font-bold tracking-widest"
            >
              <LinkIcon className="w-5 h-5" />
              Copy Link
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

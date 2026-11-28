"use client";

import { useState } from "react";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="bg-charcoal text-cream text-xs sm:text-sm text-center py-2 px-4 relative">
      <span>Free shipping on orders above ₹2,999 ✦ Handmade with love</span>
      <button
        onClick={() => setVisible(false)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-cream/70 hover:text-cream transition-colors"
        aria-label="Close announcement"
      >
        ✕
      </button>
    </div>
  );
}

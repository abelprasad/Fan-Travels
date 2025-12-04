"use client";

import { useState, useEffect } from "react";

const heroImages = [
  {
    url: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&q=80&fit=crop",
    alt: "Iconic Architecture"
  },
  {
    url: "https://images.unsplash.com/photo-1549144511-f099e773c147?w=1920&q=80&fit=crop",
    alt: "Machu Picchu"
  },
  {
    url: "https://images.unsplash.com/photo-1513581166391-887a96ddeafd?w=1920&q=80&fit=crop",
    alt: "Santorini Greece"
  },
  {
    url: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1920&q=80&fit=crop",
    alt: "Taj Mahal"
  },
  {
    url: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1920&q=80&fit=crop",
    alt: "Ancient Rome"
  },
  {
    url: "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=1920&q=80&fit=crop",
    alt: "Great Wall of China"
  }
];

export function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % heroImages.length);
    }, 6000); // Change image every 6 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      {heroImages.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1500 ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={image.url}
            alt={image.alt}
            className={`absolute inset-0 w-full h-full object-cover ${
              index === currentIndex ? 'scale-110 animate-slow-zoom' : 'scale-100'
            }`}
            style={{
              filter: 'brightness(1.1) contrast(1.1) saturate(1.2)',
            }}
          />
        </div>
      ))}
    </div>
  );
}

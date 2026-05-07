'use client';

import { useEffect, useState } from 'react';
import * as db from '@/lib/db';
import BottomNav from '@/components/BottomNav';

export default function Home() {
  const [backgroundImage, setBackgroundImage] = useState('/tournament-bg.jpg');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const image = await db.loadBackgroundImage();
        setBackgroundImage(image || '/tournament-bg.jpg');
      } catch (error) {
        console.error('Error loading background:', error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-black">
      {/* Background Image */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url('${backgroundImage}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Top Gradient Overlay */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-black via-black/50 to-transparent" />

      {/* Bottom Gradient Overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black via-black/50 to-transparent" />



      {/* Bottom Navigation */}
      <BottomNav />
    </main>
  );
}

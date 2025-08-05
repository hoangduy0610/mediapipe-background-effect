"use client";

import VideoBackgroundEffect from '@/components/VideoBackgroundEffect';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeftIcon } from 'lucide-react';

export default function VideoEffectsPage() {
  return (
    <main className="min-h-screen bg-background relative">
      <div className="absolute top-4 left-4 z-50">
        <Link href="/">
          <Button variant="outline" size="sm" className="bg-white/90 backdrop-blur-sm">
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
      <VideoBackgroundEffect />
    </main>
  );
}

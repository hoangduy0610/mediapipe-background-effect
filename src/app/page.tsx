import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { VideoIcon, ImageIcon, UsersIcon, SparklesIcon } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
            Video Background Effects
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Transform your video calls with AI-powered background effects and real-time video conferencing
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* WebRTC Video Calling */}
          <Card className="p-8 hover:shadow-xl transition-shadow duration-300">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <UsersIcon className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Video Calling
              </h2>
              <p className="text-gray-600 mb-6">
                Join video calls with friends and colleagues. Features camera/microphone controls, 
                real-time background effects, and seamless room management.
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <VideoIcon className="w-4 h-4" />
                  <span>Camera & Microphone Controls</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <SparklesIcon className="w-4 h-4" />
                  <span>Real-time Background Effects</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <UsersIcon className="w-4 h-4" />
                  <span>Multi-participant Support</span>
                </div>
              </div>
              <Link href="/call">
                <Button className="w-full" size="lg">
                  Start Video Call
                </Button>
              </Link>
            </div>
          </Card>

          {/* Background Effects Only */}
          <Card className="p-8 hover:shadow-xl transition-shadow duration-300">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ImageIcon className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Background Effects
              </h2>
              <p className="text-gray-600 mb-6">
                Test and experiment with different background effects for your camera. 
                Perfect for testing before joining important video calls.
              </p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <SparklesIcon className="w-4 h-4" />
                  <span>Blur Background</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <ImageIcon className="w-4 h-4" />
                  <span>Custom Image Backgrounds</span>
                </div>
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <VideoIcon className="w-4 h-4" />
                  <span>Real-time Preview</span>
                </div>
              </div>
              <Link href="/effects">
                <Button variant="outline" className="w-full" size="lg">
                  Try Effects
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        <div className="text-center mt-12">
          <p className="text-sm text-gray-500">
            Built with Next.js, MediaPipe, WebRTC, and Tailwind CSS
          </p>
        </div>
      </div>
    </main>
  );
}

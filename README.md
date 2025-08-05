# Video Background Effects with WebRTC - Next.js Demo

A modern Next.js application demonstrating real-time video background effects using MediaPipe and WebRTC video calling. This project showcases professional React development patterns with proper separation of concerns, type safety, and real-time communication.

## ✨ Features

### Video Background Effects
- **Real-time Background Effects**: Blur background, replace with custom images, or use original video
- **MediaPipe Integration**: Advanced person segmentation using Google's MediaPipe
- **Custom Image Uploads**: Add your own background images
- **Real-time Preview**: See effects applied instantly

### WebRTC Video Calling
- **Room-based Video Calls**: Join video calls using room IDs
- **Camera & Microphone Controls**: Toggle video and audio during calls
- **Real-time Background Effects**: Apply background effects during video calls
- **Multi-participant Support**: Support for multiple users in a call
- **Professional UI**: Clean, intuitive interface for video conferencing

### Technical Features
- **Modern Architecture**: Clean code organization with custom hooks and reusable components
- **Type Safety**: Full TypeScript support with comprehensive type definitions
- **Error Handling**: Robust error boundaries and user-friendly error states
- **Responsive Design**: Mobile-friendly interface using Tailwind CSS and Shadcn UI
- **Performance Optimized**: Canvas reuse, efficient frame processing, and optimized rendering

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Modern web browser with camera access

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sample-nextjs-video-background-effect

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout with error boundary
│   └── page.tsx           # Main page component
├── components/            # React components
│   ├── ErrorBoundary.tsx # Global error handling
│   ├── VideoBackgroundEffect.tsx # Main component
│   └── ui/               # Reusable UI components
│       ├── BackgroundSelector.tsx
│       ├── ErrorState.tsx
│       ├── LoadingState.tsx
│       └── VideoCanvas.tsx
├── hooks/                # Custom React hooks
│   └── useVideoBackground.ts # Main video logic
├── lib/                  # Utilities and services
│   ├── canvas-utils.ts   # Canvas operations
│   ├── mediapipe-service.ts # MediaPipe integration
│   └── utils.ts         # General utilities
├── types/               # TypeScript definitions
│   └── index.ts        # All type definitions
└── config/             # Configuration
    └── video.ts       # Video settings and constants
```

## 🛠️ Architecture Overview

### Component Architecture
- **VideoBackgroundEffect**: Main orchestrator component
- **VideoCanvas**: Handles video display and overlay states
- **BackgroundSelector**: UI for choosing background effects
- **Error Boundary**: Global error handling with recovery options

### Custom Hooks
- **useVideoBackground**: Encapsulates all video processing logic, MediaPipe integration, and state management

### Services & Utilities
- **MediaPipeService**: Handles MediaPipe initialization and lifecycle
- **CanvasUtils**: Optimized canvas operations with caching
- **TypeScript Types**: Comprehensive type definitions for all interfaces

### Key Features

#### 1. Performance Optimizations
- Canvas element reuse to prevent memory leaks
- Efficient frame processing with early returns
- Optimized segmentation mask smoothing

#### 2. Error Handling
- Global error boundary for catastrophic failures
- Graceful degradation with retry mechanisms
- User-friendly error messages

#### 3. Type Safety
- Complete TypeScript coverage
- Proper interface definitions for MediaPipe
- Type-safe configuration management

## 🎯 Background Effects

### None
Original video feed without any modifications.

### Blur Background
Applies a blur effect to everything except the person, keeping the subject in focus.

### Image Background
Replaces the background with a custom image while preserving the person segmentation.

## 🔧 Configuration

Video settings can be modified in `src/config/video.ts`:

```typescript
export const VIDEO_CONFIG = {
    defaultWidth: 640,
    defaultHeight: 480,
    backgroundImageUrl: "bg.webp",
    maskBlur: 3,
    backgroundBlur: 10,
};
```

## 🌐 Browser Compatibility

- Chrome 80+
- Firefox 78+
- Safari 14+
- Edge 80+

**Note**: Requires camera permissions and modern browser features.

## 🚀 Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

The app can be deployed to Vercel, Netlify, or any platform supporting Next.js.

## 🛡️ Security Considerations

- Camera access requires HTTPS in production
- Background images should be served from same origin or with proper CORS headers
- MediaPipe libraries are loaded from CDN - consider hosting locally for production

## 🔮 Future Enhancements

- [ ] Multiple background image options
- [ ] Virtual background gallery
- [ ] Advanced segmentation settings
- [ ] Recording functionality
- [ ] Real-time filters and effects
- [ ] Performance metrics dashboard

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with proper TypeScript types
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [MediaPipe](https://mediapipe.dev/) for providing the segmentation model
- [Next.js](https://nextjs.org/) for the React framework
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Radix UI](https://www.radix-ui.com/) for accessible components

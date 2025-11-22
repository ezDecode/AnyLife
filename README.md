# 🚀 Artifact-to-Life - Enhanced Edition

> Transform any visual artifact into a living, interactive web application powered by Google Gemini AI

## ✨ What's New in This Upgrade

### 🗄️ **IndexedDB Storage** (Replacing localStorage)
- **Unlimited Storage Capacity** - No more 5-10MB limits!
- Store large images and PDFs without restrictions
- Efficient data persistence with automatic indexing
- Graceful fallback handling
- Storage usage estimation

### 🎨 **Premium UI & Animations**
- **Animated Gradient Backgrounds** - Smooth, flowing color transitions
- **Micro-interactions** - Every hover, click, and drag feels alive
- **Staggered Fade-ins** - Elements appear with elegant timing
- **Magnetic Effects** - Interactive elements react to cursor
- **Enhanced Glow Effects** - Beautiful depth and atmosphere
- **Smooth Transitions** - All state changes are buttery smooth (500-700ms easing)

### 🔔 **Toast Notification System**
- Beautiful, non-intrusive notifications
- Auto-dismiss with smooth animations
- Support for success, error, warning, and info states
- Fully accessible and responsive

### 🎯 **Better User Feedback**
- Clear success/error messages
- Loading states with progress indicators
- Graceful error handling
- Professional toast notifications instead of alerts

## 🏗️ Architecture

```
src/
├── components/
│   ├── Hero.tsx              # Animated hero section
│   ├── InputArea.tsx         # Enhanced drag-and-drop zone
│   ├── LivePreview.tsx       # Split-view preview modal
│   ├── CreationHistory.tsx   # Timeline of creations
│   └── Toast.tsx             # ✨ NEW: Toast notification system
│
├── services/
│   ├── gemini.ts             # Gemini AI integration
│   └── indexedDB.ts          # ✨ NEW: IndexedDB storage service
│
├── App.tsx                   # Main app with toast integration
├── index.css                 # ✨ ENHANCED: New animations
└── index.html                # Entry point
```

## 🎨 Animation System

### New Keyframe Animations
- `gradient-x` - Horizontal gradient flow (8s loop)
- `fade-in` - Smooth opacity transition
- `slide-in-from-bottom-4` - Slide up 1rem
- `slide-in-from-bottom-6` - Slide up 1.5rem
- `pulse-glow` - Breathing glow effect
- `spin-slow` - 12s rotation
- `loading` - Progress bar animation

### Utility Classes
```css
.animate-gradient-x      /* Flowing gradient background */
.animate-in              /* Base animation class */
.fade-in                 /* Fade in effect */
.slide-in-from-bottom-4  /* Slide up animation */
.duration-1000           /* 1s animation duration */
.delay-300               /* 300ms delay */
```

## 📦 IndexedDB Benefits

| Feature | localStorage | IndexedDB |
|---------|-------------|-----------|
| Storage Limit | 5-10 MB | Unlimited* |
| Data Types | Strings only | Any structured data |
| Performance | Synchronous | Asynchronous |
| Indexing | No | Yes |
| Query Support | No | Yes |

*Subject to browser quota (typically 50-100% of available disk space)

## 🚀 Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up your API key**
   Create `.env.local`:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🎯 Key Features

✅ **Smart AI Interpretation**
- Wireframes → Modern UIs
- Real-world photos → Interactive games
- Diagrams → Simulations
- Documents → Dynamic dashboards

✅ **Gemini AI Powered**
- Uses `gemini-3-pro-preview` model
- **No External Images** - Uses CSS, SVGs, emojis
- **Gamification** - Mundane objects become fun
- Self-contained HTML output

✅ **Production Ready**
- TypeScript strict mode
- Error boundaries
- Graceful degradation
- Responsive design (mobile, tablet, desktop)

## 🎨 Design Philosophy

### Cyberpunk Technical Aesthetic
- **Dark Only** - Zinc-950 backgrounds
- **Dot Grid Pattern** - Technical, fades to bottom
- **Glassmorphism** - Backdrop blur effects
- **Premium Typography** - Inter + JetBrains Mono
- **Blue/Purple Accents** - Blue-500, Purple-500

### Animation Principles
- **Smooth & Natural** - 500-700ms easings
- **Purposeful** - Every animation has meaning
- **Performant** - Hardware-accelerated transforms
- **Delightful** - Micro-interactions everywhere

## 📊 Storage Management

The app now includes:
- Automatic IndexedDB initialization
- Storage quota estimates
- Graceful error handling
- Fallback for unsupported browsers
- Clear user feedback on save/load

## 🔧 Development

### TypeScript Checking
```bash
npx tsc --noEmit
```

### Preview Production Build
```bash
npm run preview
```

## 📝 License

Apache-2.0

---

**Built with ❤️ using React, TypeScript, Tailwind CSS, and Google Gemini AI**

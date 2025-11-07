# Audio Mind Frontend

Modern React-based frontend for Audio Mind transcription service. Features a dark theme UI with audio recording, file upload, and transcript management capabilities.

## Features

- 🎤 **Browser Audio Recording** - Record directly using MediaRecorder API
- 📁 **Drag & Drop Upload** - Upload audio files with drag-and-drop support
- 🎨 **Modern Dark Theme** - Black background with pink accents using TailwindCSS
- 📱 **Fully Responsive** - Works on desktop, tablet, and mobile devices
- 🔍 **Real-time Search** - Filter transcripts as you type with debouncing
- 📥 **Export Options** - Download transcripts or copy to clipboard
- 🔔 **Toast Notifications** - User-friendly feedback for all actions
- ⚡ **Fast & Optimized** - Built with Vite for lightning-fast development

## Prerequisites

- **Node.js** 18.x or higher
- **npm** or **yarn** package manager
- Backend API running (see `backend/README.md`)

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update the API URL if needed:

```env
VITE_API_URL=http://localhost:3000
```

### 3. Start Development Server

```bash
npm run dev
```

The application will start on `http://localhost:5173`

## Available Scripts

```bash
# Start development server with HMR
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Lint code with ESLint
npm run lint
```

## Project Structure

```
frontend/
├── src/
│   ├── components/           # React components
│   │   ├── AudioUploader.jsx      # File upload with drag-and-drop
│   │   ├── RecordAudio.jsx        # Browser audio recording
│   │   ├── TranscriptionResult.jsx # Display transcript with actions
│   │   ├── TranscriptHistory.jsx  # List of past transcriptions
│   │   ├── SearchBar.jsx          # Search/filter input
│   │   ├── LoadingSpinner.jsx     # Loading animation
│   │   └── Header.jsx             # App header with branding
│   ├── config/
│   │   └── axios.js          # Axios configuration with base URL
│   ├── utils/
│   │   └── logger.js         # Console logging utility
│   ├── App.jsx               # Main application component
│   ├── main.jsx              # Application entry point
│   └── index.css             # Global styles and Tailwind imports
├── public/                   # Static assets
├── dist/                     # Production build output
├── .env                      # Environment variables (create from .env.example)
├── .env.example              # Environment variables template
├── index.html                # HTML entry point
├── vite.config.js            # Vite configuration
├── tailwind.config.js        # TailwindCSS configuration
├── postcss.config.js         # PostCSS configuration
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## Component Documentation

### App.jsx
Main application component managing global state and layout.

**State:**
- `transcripts` - Array of all transcript records
- `currentTranscript` - Currently displayed transcript
- `isTranscribing` - Loading state during transcription
- `searchQuery` - Search filter text

**Key Methods:**
- `fetchTranscripts()` - Load transcripts from API
- `handleNewTranscript(transcript)` - Add new transcript to state
- `handleDeleteTranscript(id)` - Remove transcript from state and API

---

### AudioUploader.jsx
Handles file selection and upload with validation.

**Props:**
- `onTranscriptionStart` - Callback when upload begins
- `onTranscriptionComplete` - Callback with transcript data
- `onError` - Callback for error handling

**Features:**
- Drag-and-drop file upload
- File format validation (.mp3, .wav, .m4a)
- File size validation (max 25MB)
- Upload progress tracking
- Error handling with toast notifications

---

### RecordAudio.jsx
Browser-based audio recording using MediaRecorder API.

**Props:**
- `onTranscriptionStart` - Callback when recording starts
- `onTranscriptionComplete` - Callback with transcript data
- `onError` - Callback for error handling

**Features:**
- Microphone permission handling
- Visual recording indicator with pulse animation
- Recording time display
- Automatic upload after recording stops
- Browser compatibility detection

---

### TranscriptionResult.jsx
Displays transcription text with action buttons.

**Props:**
- `transcript` - Transcript object with id, filename, text, language, createdAt

**Features:**
- Formatted text display
- Copy to clipboard button
- Download as .txt file
- Character and word count
- Timestamp formatting

---

### TranscriptHistory.jsx
Lists all past transcriptions with search and delete functionality.

**Props:**
- `transcripts` - Array of transcript objects
- `onSelect` - Callback when transcript is clicked
- `onDelete` - Callback when delete button is clicked
- `searchQuery` - Search filter text

**Features:**
- Real-time search filtering
- Date grouping (Today, Yesterday, Older)
- Click to view full transcript
- Delete with confirmation
- Empty state message

---

### SearchBar.jsx
Search input with debouncing for performance.

**Props:**
- `value` - Current search query
- `onChange` - Callback when search changes
- `placeholder` - Input placeholder text

**Features:**
- 300ms debounce to reduce re-renders
- Clear button when text is present
- Responsive styling

---

### LoadingSpinner.jsx
Animated loading indicator.

**Props:**
- `message` - Loading message text (default: "Transcribing...")

**Features:**
- Pulsing pink spinner animation
- Customizable message
- Centered layout

---

### Header.jsx
Application header with branding.

**Features:**
- Logo display
- "Audio Mind" title
- Responsive layout
- Dark theme styling

## Styling

### Design System

**Color Palette:**
```css
/* Primary Colors */
--color-background: #000000      /* Black background */
--color-surface: #1a1a1a         /* Card backgrounds */
--color-primary: #EC4899         /* Pink accent (pink-500) */
--color-primary-hover: #DB2777   /* Pink hover (pink-600) */

/* Text Colors */
--color-text-primary: #FFFFFF    /* Primary text */
--color-text-secondary: #A3A3A3  /* Secondary text */
--color-text-tertiary: #737373   /* Tertiary text */

/* Status Colors */
--color-success: #10B981         /* Success green */
--color-error: #EF4444           /* Error red */
--color-info: #3B82F6            /* Info blue */
```

**Typography:**
- Font Family: Inter, system fonts
- Base Size: 16px
- Scale: 12px, 14px, 16px, 18px, 20px, 24px, 30px, 36px

**Spacing:**
- Uses Tailwind's spacing scale (4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px)

### Responsive Breakpoints

```css
/* Mobile */
@media (max-width: 640px) {
  /* Stack vertically */
}

/* Tablet */
@media (min-width: 640px) and (max-width: 1024px) {
  /* 2-column grid */
}

/* Desktop */
@media (min-width: 1024px) {
  /* 3-column grid with sidebar */
}
```

## API Integration

The frontend communicates with the backend API using Axios. Configuration is in `src/config/axios.js`.

**Base URL:** Set via `VITE_API_URL` environment variable (default: `http://localhost:3000`)

**Endpoints Used:**
- `POST /api/transcribe` - Upload audio for transcription
- `GET /api/transcripts` - Fetch all transcripts
- `DELETE /api/transcript/:id` - Delete a transcript

**Error Handling:**
- Network errors display toast notifications
- API errors show descriptive messages
- All errors logged to console

## Browser Compatibility

### Supported Browsers

- **Chrome/Edge** 85+ (recommended)
- **Firefox** 80+
- **Safari** 14+
- **Opera** 70+

### Required Browser Features

- **MediaRecorder API** - For audio recording
- **File API** - For file uploads
- **Fetch API** - For HTTP requests
- **ES6+ JavaScript** - Modern JavaScript features

### Fallbacks

- Recording feature disabled if MediaRecorder not supported
- File upload still works in all modern browsers
- Graceful degradation for older browsers

## Development

### Hot Module Replacement (HMR)

Vite provides instant HMR for React components. Changes appear immediately without full page reload.

### Development Tools

**React DevTools:**
Install the [React Developer Tools](https://react.dev/learn/react-developer-tools) browser extension for component inspection.

**Vite DevTools:**
- Network tab shows API requests
- Console shows logs from `logger.js`
- Source maps enabled for debugging

### Adding New Components

1. Create component file in `src/components/`
2. Import and use in `App.jsx` or other components
3. Add PropTypes for type checking (optional)
4. Document props and features in this README

### State Management

Currently uses React's built-in `useState` and `useEffect` hooks. For larger applications, consider:
- Context API for global state
- Redux or Zustand for complex state management
- React Query for server state

## Building for Production

### Create Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` directory with:
- Minified JavaScript and CSS
- Code splitting for optimal loading
- Asset optimization and hashing
- Source maps for debugging

### Preview Production Build

```bash
npm run preview
```

Serves the production build locally on `http://localhost:4173`

### Deployment

The `dist/` directory can be deployed to any static hosting service:

**Vercel (Recommended):**
```bash
npm install -g vercel
vercel --prod
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

**Other Options:**
- GitHub Pages
- AWS S3 + CloudFront
- Firebase Hosting
- Cloudflare Pages

**Environment Variables:**
Remember to set `VITE_API_URL` in your hosting platform's environment settings.

## Troubleshooting

### Common Issues

**1. API Connection Failed**
- Verify backend is running on correct port
- Check `VITE_API_URL` in `.env`
- Check browser console for CORS errors
- Ensure backend CORS is configured correctly

**2. Recording Not Working**
- Check browser compatibility (Chrome/Edge recommended)
- Verify microphone permissions granted
- Check browser console for MediaRecorder errors
- Try HTTPS (some browsers require secure context)

**3. File Upload Fails**
- Check file size is under 25MB
- Verify file format (.mp3, .wav, .m4a)
- Check network tab for request details
- Verify backend is accepting uploads

**4. Styles Not Loading**
- Run `npm install` to ensure TailwindCSS is installed
- Check `tailwind.config.js` configuration
- Verify `index.css` imports Tailwind directives
- Clear browser cache and rebuild

### Debug Mode

Enable detailed logging by checking browser console. The `logger.js` utility logs:
- Component lifecycle events
- API requests and responses
- User interactions
- Error details

## Performance Optimization

### Current Optimizations

- Debounced search input (300ms)
- Lazy loading for large transcript lists
- Optimized re-renders with React.memo (where needed)
- Code splitting with dynamic imports
- Asset optimization in production build

### Future Enhancements

- Virtual scrolling for large transcript lists
- Service worker for offline support
- Progressive Web App (PWA) features
- Image/asset lazy loading
- Bundle size optimization

## Accessibility

### Current Features

- Semantic HTML elements
- ARIA labels for interactive elements
- Keyboard navigation support
- Focus indicators
- Color contrast compliance (WCAG AA)

### Future Improvements

- Screen reader testing and optimization
- Keyboard shortcuts
- High contrast mode
- Reduced motion support

## Testing

### Manual Testing Checklist

- [ ] Upload .mp3 file
- [ ] Upload .wav file
- [ ] Upload .m4a file
- [ ] Record audio in browser
- [ ] View transcription result
- [ ] Copy transcript to clipboard
- [ ] Download transcript as .txt
- [ ] Search transcripts
- [ ] Delete transcript
- [ ] Test on mobile device
- [ ] Test drag-and-drop upload
- [ ] Test with invalid file format
- [ ] Test with file over 25MB

### Automated Testing

(To be implemented with Jest and React Testing Library)

## Contributing

1. Follow the existing code style
2. Use functional components with hooks
3. Add PropTypes for component props
4. Update this README when adding features
5. Test on multiple browsers before submitting PR

## License

MIT

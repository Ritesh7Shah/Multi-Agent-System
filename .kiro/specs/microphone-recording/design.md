# Design Document

## Overview

The microphone recording feature will extend the existing VoiceAssistant component by adding real-time audio recording capabilities using the Web Audio API and MediaRecorder API. The design maintains the current architecture while adding new recording functionality that integrates seamlessly with the existing audio processing pipeline.

## Architecture

### Frontend Architecture
- **Component Enhancement**: Extend the existing `VoiceAssistant.tsx` component with recording state management
- **Audio Recording**: Use browser's `MediaRecorder` API for audio capture
- **State Management**: Add recording-specific state variables to manage recording flow
- **UI Mode Switching**: Implement tabbed or toggle interface to switch between recording and file upload modes

### Backend Integration
- **No Backend Changes Required**: The recorded audio will be converted to a Blob and sent to the existing `/voice_chat` endpoint
- **Audio Format**: Record in WebM or MP3 format, which the backend already supports
- **Processing Pipeline**: Leverage existing transcription, summarization, and TTS functionality

## Components and Interfaces

### Enhanced VoiceAssistant Component

#### New State Variables
```typescript
// Recording state
const [isRecording, setIsRecording] = useState(false);
const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
const [recordingTime, setRecordingTime] = useState(0);
const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
const [recordingMode, setRecordingMode] = useState<'upload' | 'record'>('upload');

// Audio preview
const [previewUrl, setPreviewUrl] = useState<string | null>(null);
const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
```

#### New Methods
```typescript
// Recording control methods
const startRecording = async () => Promise<void>
const stopRecording = () => void
const processRecordedAudio = async () => Promise<void>
const clearRecording = () => void

// Audio preview methods  
const playPreview = () => void
const pausePreview = () => void

// Utility methods
const formatRecordingTime = (seconds: number) => string
const requestMicrophonePermission = () => Promise<boolean>
```

### Recording UI Components

#### Mode Selector
- Toggle buttons or tabs to switch between "Record Audio" and "Upload File"
- Clear visual indication of active mode
- Reset interface state when switching modes

#### Recording Controls
- Large, prominent "Start Recording" button with microphone icon
- "Stop Recording" button (visible only during recording)
- Recording timer display
- Visual recording indicator (pulsing red dot or animated microphone)

#### Audio Preview Section
- Playback controls for recorded audio
- "Process Audio" button to send for transcription
- "Record Again" button to clear and restart
- Audio waveform visualization (optional enhancement)

## Data Models

### Recording State Interface
```typescript
interface RecordingState {
  isRecording: boolean;
  recordedAudio: Blob | null;
  recordingTime: number;
  previewUrl: string | null;
  isPreviewPlaying: boolean;
  hasPermission: boolean;
  error: string | null;
}
```

### Audio Processing Interface
```typescript
interface AudioProcessingRequest {
  audioBlob: Blob;
  filename: string;
}
```

## Error Handling

### Microphone Permission Errors
- **No Permission**: Display clear message asking user to grant microphone access
- **Permission Denied**: Show instructions for enabling microphone in browser settings
- **Hardware Issues**: Handle cases where no microphone is available

### Recording Errors
- **Browser Compatibility**: Detect and handle browsers that don't support MediaRecorder
- **Recording Failures**: Handle MediaRecorder errors gracefully with retry options
- **Audio Format Issues**: Ensure recorded audio is in supported format for backend

### Processing Errors
- **Network Failures**: Same error handling as existing file upload
- **Audio Quality Issues**: Inform user if audio is too quiet or unclear
- **Timeout Handling**: Handle long processing times appropriately

## Testing Strategy

### Unit Tests
- Test recording state management functions
- Test audio blob creation and conversion
- Test error handling for various failure scenarios
- Test UI mode switching logic

### Integration Tests
- Test complete recording-to-processing flow
- Test integration with existing backend API
- Test error recovery and retry mechanisms
- Test browser compatibility across different browsers

### User Acceptance Tests
- Test recording quality with different microphones
- Test UI responsiveness during recording
- Test accessibility with keyboard navigation
- Test mobile browser compatibility

### Browser Compatibility Testing
- Chrome/Chromium (primary target)
- Firefox
- Safari (with potential limitations)
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Implementation Considerations

### Audio Quality
- Use appropriate audio bitrate for good quality vs. file size balance
- Consider noise reduction or audio enhancement options
- Set reasonable maximum recording duration (e.g., 5-10 minutes)

### Performance
- Implement efficient audio blob handling to avoid memory issues
- Clean up audio URLs and objects to prevent memory leaks
- Consider chunked recording for very long audio sessions

### Accessibility
- Provide keyboard shortcuts for recording controls
- Include proper ARIA labels for screen readers
- Visual indicators for users who can't hear audio feedback
- Clear error messages and instructions

### Security
- Handle microphone permissions respectfully
- Ensure recorded audio is processed securely
- Clear sensitive audio data when no longer needed
- Follow browser security best practices for media access
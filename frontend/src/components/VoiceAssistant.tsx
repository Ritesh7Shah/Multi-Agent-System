import React, { useState, useRef, useEffect } from 'react';
import { Mic, Upload, Play, Pause, Volume2, Square, RotateCcw } from 'lucide-react';
import { apiClient } from '../utils/apiClient';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { ErrorMessage } from './ui/ErrorMessage';

export const VoiceAssistant: React.FC = () => {
  // Existing state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Recording state
  const [recordingMode, setRecordingMode] = useState<'upload' | 'record'>('upload');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  
  // Audio preview state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const previewRef = useRef<HTMLAudioElement>(null);
  
  // Recording timer
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const API_BASE_URL = 'http://localhost:8000';

  // Browser compatibility check
  const checkBrowserSupport = (): boolean => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }
    if (!window.MediaRecorder) {
      return false;
    }
    return true;
  };

  // Microphone permission handling
  const requestMicrophonePermission = async (): Promise<boolean> => {
    try {
      if (!checkBrowserSupport()) {
        setError('Your browser does not support audio recording. Please use a modern browser like Chrome, Firefox, or Safari.');
        return false;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      // Stop the stream immediately - we just needed permission
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        setError('Microphone access denied. Please allow microphone access in your browser settings and try again.');
      } else if (err.name === 'NotFoundError') {
        setError('No microphone found. Please connect a microphone and try again.');
      } else {
        setError('Unable to access microphone. Please check your browser settings and try again.');
      }
      return false;
    }
  };

  // Recording utility functions
  const formatRecordingTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Core recording functionality
  const startRecording = async () => {
    if (!checkBrowserSupport()) {
      setError('Audio recording is not supported in your browser. Please use Chrome, Firefox, or Safari.');
      return;
    }

    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      });

      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { 
          type: recorder.mimeType || 'audio/webm' 
        });
        setRecordedAudio(audioBlob);
        
        // Create preview URL
        const url = URL.createObjectURL(audioBlob);
        setPreviewUrl(url);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.onerror = (event: any) => {
        setError('Recording failed: ' + event.error);
        setIsRecording(false);
        stream.getTracks().forEach(track => track.stop());
      };

      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setError(null);

      // Start recording timer
      recordingTimerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          const newTime = prev + 1;
          // Auto-stop after 10 minutes (600 seconds)
          if (newTime >= 600) {
            stopRecording();
            setError('Recording stopped automatically after 10 minutes maximum duration.');
          }
          return newTime;
        });
      }, 1000);

    } catch (err: any) {
      setError('Failed to start recording: ' + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    
    setIsRecording(false);
  };

  const clearRecording = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setRecordedAudio(null);
    setPreviewUrl(null);
    setIsPreviewPlaying(false);
    setRecordingTime(0);
    
    // Also clear results when clearing recording
    setSummary(null);
    setAudioUrl(null);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Only handle shortcuts when recording mode is active and not typing in inputs
      if (recordingMode !== 'record' || event.target instanceof HTMLInputElement) {
        return;
      }

      if (event.code === 'Space' && event.ctrlKey) {
        event.preventDefault();
        if (isRecording) {
          stopRecording();
        } else if (!recordedAudio) {
          startRecording();
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [recordingMode, isRecording, recordedAudio]);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      // Clean up recording timer
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      
      // Clean up preview URL
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      
      // Stop any active recording
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      }
    };
  }, [previewUrl, mediaRecorder]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type.startsWith('audio/')) {
      setAudioFile(selectedFile);
      setError(null);
      // Reset previous results
      setSummary(null);
      setAudioUrl(null);
    } else {
      setError('Please select a valid audio file');
    }
  };
const handleUpload = async (audioSource?: File | Blob) => {
  const sourceAudio = audioSource || audioFile;
  if (!sourceAudio) return;

  setIsUploading(true);
  setError(null);

  try {
    let fileToUpload: File;
    
    // Convert Blob to File if needed
    if (sourceAudio instanceof Blob && !(sourceAudio instanceof File)) {
      const timestamp = new Date().getTime();
      fileToUpload = new File([sourceAudio], `recording_${timestamp}.webm`, {
        type: sourceAudio.type || 'audio/webm'
      });
    } else {
      fileToUpload = sourceAudio as File;
    }

    const result = await apiClient.uploadAudio(fileToUpload);
    console.log("API response:", result); // Debug log to check API response

    if (result.success && result.data) {
      setSummary(result.data.summary || 'No summary available');
      if (result.data.audio_path) {
        setAudioUrl(`${API_BASE_URL}${result.data.audio_path}`);
      }
      setError(null); // Clear error on success
    } else {
      setError(result.error || 'Upload failed');
      setSummary(null); // Clear previous summary on error
      setAudioUrl(null); // Clear previous audio URL on error
    }
  } catch (err) {
    setError('Network error occurred');
    setSummary(null);
    setAudioUrl(null);
  } finally {
    setIsUploading(false);
  }
};

const processRecordedAudio = async () => {
  if (!recordedAudio) return;
  await handleUpload(recordedAudio);
};

  const togglePlayback = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  // Audio preview functionality
  const playPreview = () => {
    if (!previewRef.current) return;

    if (isPreviewPlaying) {
      previewRef.current.pause();
    } else {
      previewRef.current.play();
    }
    setIsPreviewPlaying(!isPreviewPlaying);
  };

  const handlePreviewEnded = () => {
    setIsPreviewPlaying(false);
  };

  // Mode switching functionality
  const switchToRecordingMode = () => {
    setRecordingMode('record');
    // Clear file upload data
    setAudioFile(null);
    // Clear results
    setSummary(null);
    setAudioUrl(null);
    setError(null);
  };

  const switchToUploadMode = () => {
    setRecordingMode('upload');
    // Clear recording data
    clearRecording();
    // Clear results
    setSummary(null);
    setAudioUrl(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Mic className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-800">Voice Assistant</h2>
        </div>
        <p className="text-gray-600">
          Record audio directly or upload an audio file to get transcription, summary, and AI-generated speech response.
        </p>
      </div>

      {/* Mode Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex space-x-4 mb-4">
          <button
            onClick={switchToRecordingMode}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              recordingMode === 'record'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Record Audio</span>
          </button>
          <button
            onClick={switchToUploadMode}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              recordingMode === 'upload'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload File</span>
          </button>
        </div>
      </div>

      {/* Recording Interface */}
      {recordingMode === 'record' && (
        <div className="space-y-4">
          {!recordedAudio ? (
            <div className="text-center">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={isUploading}
                  className="bg-red-600 text-white p-6 rounded-full hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
                  aria-label="Start recording"
                >
                  <Mic className="w-8 h-8" />
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-center space-x-4">
                    <div className="bg-red-600 p-6 rounded-full animate-pulse">
                      <Mic className="w-8 h-8 text-white" />
                    </div>
                    <button
                      onClick={stopRecording}
                      className="bg-gray-600 text-white p-4 rounded-full hover:bg-gray-700 transition-colors"
                      aria-label="Stop recording"
                    >
                      <Square className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="text-lg font-mono text-red-600">
                    Recording: {formatRecordingTime(recordingTime)}
                  </div>
                  <p className="text-gray-500 text-sm">
                    Click the stop button when you're finished speaking
                  </p>
                </div>
              )}
              
              {!isRecording && !recordedAudio && (
                <div className="mt-4">
                  <p className="text-gray-600 mb-2">Click the microphone to start recording</p>
                  <p className="text-gray-500 text-sm">
                    Maximum recording time: 10 minutes
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    Keyboard shortcut: Ctrl + Space to start/stop recording
                  </p>
                </div>
              )}
            </div>
          ) : (
            // Audio Preview Section
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-lg font-medium text-gray-800 mb-4">Recording Preview</h4>
              
              <div className="flex items-center space-x-4 mb-4">
                <button
                  onClick={playPreview}
                  className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors"
                  aria-label={isPreviewPlaying ? "Pause preview" : "Play preview"}
                >
                  {isPreviewPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6" />
                  )}
                </button>
                <div className="flex items-center space-x-2">
                  <Volume2 className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-600">
                    {isPreviewPlaying ? 'Playing preview...' : `Recording: ${formatRecordingTime(recordingTime)}`}
                  </span>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={processRecordedAudio}
                  disabled={isUploading}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUploading ? (
                    <>
                      <LoadingSpinner size="small" className="inline mr-2" />
                      Processing...
                    </>
                  ) : (
                    'Process Audio'
                  )}
                </button>
                <button
                  onClick={clearRecording}
                  disabled={isUploading}
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Record Again</span>
                </button>
              </div>

              {/* Hidden audio element for preview */}
              <audio
                ref={previewRef}
                src={previewUrl || undefined}
                onEnded={handlePreviewEnded}
                className="hidden"
              />
            </div>
          )}
        </div>
      )}

      {/* File Upload */}
      {recordingMode === 'upload' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Upload Audio File</h3>
        
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="hidden"
            id="audio-upload"
          />
          <label
            htmlFor="audio-upload"
            className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
          >
            Click to select audio file
          </label>
          <p className="text-gray-500 text-sm mt-2">
            Supports MP3, WAV, M4A, and other audio formats
          </p>
        </div>

        {audioFile && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Selected:</strong> {audioFile.name} ({(audioFile.size / 1024 / 1024).toFixed(2)} MB)
            </p>
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isUploading ? (
                <>
                  <LoadingSpinner size="small" className="inline mr-2" />
                  Processing...
                </>
              ) : (
                'Process Audio'
              )}
            </button>
          </div>
        )}
        </div>
      )}

      {/* Results */}
      {summary && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4">AI Response</h3>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-gray-800 whitespace-pre-wrap">{summary}</p>
          </div>
        </div>
      )}

      {audioUrl && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-4">AI Response Audio</h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={togglePlayback}
              className="bg-green-600 text-white p-3 rounded-full hover:bg-green-700 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6" />
              )}
            </button>
            <div className="flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-gray-600" />
              <span className="text-gray-600">
                {isPlaying ? 'Playing...' : 'Click to play AI response'}
              </span>
            </div>
          </div>
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={handleAudioEnded}
            className="hidden"
          />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <ErrorMessage message={error} onRetry={() => setError(null)} />
      )}
    </div>
  );
};
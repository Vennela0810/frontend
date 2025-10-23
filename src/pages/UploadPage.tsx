import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import { 
  ArrowLeft, 
  Upload, 
  Video,
  Play,
  Pause,
  RotateCcw,
  Loader2,
  CheckCircle,
  Camera,
  Square,
  Download
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/contexts/AudioContext';
import { useSequentialSpeech } from '@/hooks/useSequentialSpeech';

const UploadPage = () => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [recordedVideo, setRecordedVideo] = useState<Blob | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [processedVideo, setProcessedVideo] = useState<string | null>(null);
  const [processedAudio, setProcessedAudio] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [processingPercent, setProcessingPercent] = useState(0);
  const [processingStage, setProcessingStage] = useState<string>('Waiting');

  const [uploadBoxActive, setUploadBoxActive] = useState(true);
  const [recordBoxActive, setRecordBoxActive] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  // Audio controls
  const { speak ,isEnabled} = useAudio();
  const narrationMessages = [
    "Now you are on the Upload page. You can upload a video or record directly to experience ECHO SAFE's AI-powered narration capabilities.",
    "On the left side there is Drag and drop box click to upload a video. The video supported formats are 'MP4', 'MOV', 'AVI', 'MKV' up to 1GB.",
    "On the right side there is record box click on start recording to capture the video.",
    "After you select or record a video, press submit to start processing.",
    "During processing, I will keep you informed about the progress.",
    "Once the processing is completed, you can see the detected objects video on the left side and on the right side there is a play button, click there to listen only to the narration audio.",
    "To download the video or audio there are available buttons below.",
    "Use the navigation buttons to go back to the Features page or Homepage.",
    "Press the replay button anytime to hear this again."
  ];
  
  const { enqueueSpeech, cancelSpeech } = useAudio();
  
  useEffect(() => {
    if (!uploadedFile && !recordedVideo && !isProcessing && isEnabled) {
      enqueueSpeech(narrationMessages);
    }
  }, [uploadedFile, recordedVideo, isProcessing, enqueueSpeech, isEnabled]);
  
  const replayDescription = () => {
    if (!isEnabled) return;
    cancelSpeech();
    enqueueSpeech(narrationMessages);
  };
  
  const acceptedFormats = ['MP4', 'MOV', 'AVI', 'MKV'];
  const maxSizeBytes = 1024 * 1024 * 1024;

  // Manage UI Access State
  useEffect(() => {
    if (uploadedFile) {
      setUploadBoxActive(true);
      setRecordBoxActive(false);
    } else if (recordedVideo) {
      setUploadBoxActive(false);
      setRecordBoxActive(true);
    } else {
      setUploadBoxActive(true);
      setRecordBoxActive(true);
    }
  }, [uploadedFile, recordedVideo]);

  // Upload Box Hover Speech
  const handleUploadBoxHover = () => {
    if (uploadBoxActive && !uploadedFile && !recordedVideo) {
      speak("Drag & Drop your video here");
    }
  };

  // Record Box Hover Speech
  const handleRecordBoxHover = () => {
    if (recordBoxActive && !uploadedFile && !recordedVideo) {
      speak("Record your video here");
    }
  };

  // File Validation and Upload Handling
  const handleFileSelect = (file: File) => {
    if (file.size > maxSizeBytes) {
      toast({ title: "File too large", description: "Please select a file smaller than 1GB", variant: "destructive" });
      speak("File is too large. Please select a file smaller than 1 gigabyte.");
      return;
    }
    const validTypes = ['mp4', 'mov', 'avi', 'mkv'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !validTypes.includes(ext)) {
      toast({ title: "Invalid file type", description: "Please upload a video file: MP4, MOV, AVI, or MKV", variant: "destructive" });
      speak("Invalid file type. Please upload MP4, MOV, AVI, or MKV files.");
      return;
    }

    setUploadedFile(file);
    setRecordedVideo(null);
    setProcessingComplete(false);
    setProcessedVideo(null);
    setProcessedAudio(null);
    setIsPlaying(false);
    setAudioProgress(0);
    setAudioDuration(0);
    setProcessingPercent(0);
    speak(`File ${file.name} uploaded. Please click submit for processing.`);
  };

  // Recording Handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setRecordedVideo(blob);
        setUploadedFile(null);
        setProcessingComplete(false);
        stream.getTracks().forEach(track => track.stop());
        if (videoRef.current) videoRef.current.srcObject = null;
        speak("Recording stopped. Video recorded successfully.");
      };

      mediaRecorder.start();
      setIsRecording(true);
      speak("Recording started.");
    } catch (err) {
      toast({ title: "Camera access denied", description: "Please allow camera access", variant: "destructive" });
      speak("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      speak("Recording stopped.");
    }
  };

  // Clear all selection
  const clearAll = () => {
    setUploadedFile(null);
    setRecordedVideo(null);
    setProcessingComplete(false);
    setProcessedVideo(null);
    setProcessedAudio(null);
    setIsPlaying(false);
    setAudioProgress(0);
    setAudioDuration(0);
    setProcessingPercent(0);
    setProcessingStage('');

    setUploadBoxActive(true);
    setRecordBoxActive(true);

    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    if (videoRef.current) videoRef.current.srcObject = null;

    speak("All selections cleared.");
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
      speak(`File ${files[0].name} was uploaded, please click on submit for processing.`);
    }
  };

  // Processing handler with narration stages
  const submitForProcessing = async () => {
    if (!uploadedFile && !recordedVideo) {
      toast({ title: "No file selected", description: "Please select a video or record one", variant: "destructive" });
      speak("No file selected. Please select a video or record one.");
      return;
    }
  
    setIsProcessing(true);
    setProcessingPercent(0);
    setProcessingComplete(false);
  
    speak("Processing started. Please wait.");
  
    let progress = 0;
  
    const processingStages = [
      { max: 20, text: "Initializing AI models." },
      { max: 40, text: "Extracting frames from video." },
      { max: 70, text: "Detecting objects in the video." },
      { max: 90, text: "Analyzing spatial relationships." },
      { max: 100, text: "Finalizing processing." }
    ];
  
    const interval = setInterval(() => {
      progress += 5;
      setProcessingPercent(progress);
  
      const stage = processingStages.find(s => progress <= s.max);
      if (stage) {
        setProcessingStage(stage.text);
        speak(stage.text);
      }
  
      if (progress >= 100) {
        clearInterval(interval);
      }
    }, 2800);
  
    try {
      const formData = new FormData();
      formData.append("file", uploadedFile || recordedVideo as Blob);
  
      const response = await fetch('http://localhost:8000/process-video', {
        method: "POST",
        body: formData,
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
  
      const data = await response.json();
  
      clearInterval(interval);
      setProcessingPercent(100);
      setProcessingStage("Processing complete.");
      setIsProcessing(false);
      setProcessingComplete(true);
      setProcessedVideo(data.video_url);
      setProcessedAudio(data.audio_url);
      setIsPlaying(false);
      setAudioProgress(0);
      setAudioDuration(0);
  
      speak("Processing complete. Your video has been processed successfully.");
      toast({ title: "Processing complete", description: "Video processing succeeded.", variant: "destructive" });
    } catch (error) {
      clearInterval(interval);
      setProcessingPercent(0);
      setIsProcessing(false);
      toast({ title: "Processing error", description: "Failed to process video.", variant: "destructive" });
      speak("Error processing video. Please try again.");
    }
  };
  
  // Audio Playback
  const toggleAudioPlayback = () => {
    if(!audioRef.current) return;
    if(audioRef.current.paused) {
      audioRef.current.play();
      setIsPlaying(true);
      speak("Playing audio.");
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
      speak("Audio paused.");
    }
  };

  const onAudioTimeUpdate = () => {
    if(audioRef.current) {
      setAudioProgress(audioRef.current.currentTime);
      setAudioDuration(audioRef.current.duration || 0);
      if(audioRef.current.ended) setIsPlaying(false);
    }
  };

  const onAudioSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if(audioRef.current) {
      audioRef.current.currentTime = parseFloat(e.target.value);
      setAudioProgress(audioRef.current.currentTime);
      const minutes = Math.floor(audioRef.current.currentTime / 60);
      const seconds = Math.floor(audioRef.current.currentTime % 60);
      speak(`Audio moved to ${minutes} minutes and ${seconds} seconds.`);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' + s : s}`;
  };

  const progressPercent = audioDuration ? (audioProgress / audioDuration) * 100 : 0;

  const getStatusMessage = () => {
    if (isProcessing) return processingPercent < 100
      ? `Processing... (${processingPercent}%)`
      : "Processing complete!";
    if (processingComplete) return "Narration complete!";
    if (uploadedFile || recordedVideo) return "Ready to process";
    return "Upload or record a video to get started";
  };
  const getStatusColor = () => {
    if (isProcessing) return "text-yellow-500";
    if (processingComplete) return "text-green-500";
    if (uploadedFile || recordedVideo) return "text-blue-500";
    return "text-muted-foreground";
  };

  // Video Controls
  const handleVideoPlay = () => {
    if(audioRef.current){
      audioRef.current.pause();
      setIsPlaying(false);
      speak("Video playback started.");
    }
  };

  const handleVideoPause = () => {
    if(audioRef.current){
      audioRef.current.pause();
      setIsPlaying(false);
      speak("Video paused.");
    }
  };

  // Downloads handlers
  const handleDownloadVideo = () => {
    if(!processedVideo) return;
    const link = document.createElement('a');
    link.href = processedVideo;
    link.download = "processed-video.mp4";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    speak("Processed video downloaded.");
  };

  const handleDownloadAudio = () => {
    if(!processedAudio) return;
    const link = document.createElement('a');
    link.href = processedAudio;
    link.download = "narration.mp3";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    speak("Narration audio downloaded.");
  };


  

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />
        <div className="pt-32 pb-16">
        <div className="container mx-auto px-6">
          {/* Header */}
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-foreground">Upload or </span>
              <span className="bg-gradient-primary bg-clip-text text-transparent">Record </span>
              <span className="text-foreground">Video</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-4xl mx-auto">
              Choose a video file or record directly to experience ECHO SAFE's AI-powered narration capabilities.
            </p>
          </motion.div>
          {/* Status */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className={`text-lg font-medium ${getStatusColor()}`}>
              {getStatusMessage()}
            </div>
          </motion.div>
          {/* Upload/Record Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Upload Box */}
            <motion.div
              className="glass-card p-8 border-2 border-blue-300 hover:border-blue-500 rounded-xl transition-all duration-300"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              onMouseEnter={handleUploadBoxHover}
              aria-disabled={!uploadBoxActive}
              style={{ pointerEvents: uploadBoxActive ? "auto" : "none", opacity: uploadBoxActive ? 1 : 0.5 }}
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <Upload className="mr-3 h-6 w-6" />
                Upload Video
              </h2>
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
                  isDragOver 
                    ? 'border-primary bg-primary/5 animate-glow' 
                    : 'border-muted hover:border-primary/50 hover:bg-primary/5'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => uploadBoxActive && fileInputRef.current?.click()}
              >
                <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">
                  {uploadedFile ? uploadedFile.name : 'Drag & Drop your video here'}
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  or click to browse files
                </p>
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                  {acceptedFormats.map(format => (
                    <span key={format} className="bg-secondary px-2 py-1 rounded text-xs">
                      {format}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Max size:1GB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                className="hidden"
                disabled={!uploadBoxActive}
              />
              {uploadedFile && (
                <motion.div
                  className="mt-6 p-4 bg-secondary rounded-lg"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB
                      </p>
                    </div>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                </motion.div>
              )}
            </motion.div>
            {/* Recording Box */}
            <motion.div
              className="glass-card p-8 border-2 border-blue-300 hover:border-blue-500 rounded-xl transition-all duration-300"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              onMouseEnter={handleRecordBoxHover}
              aria-disabled={!recordBoxActive}
              style={{ pointerEvents: recordBoxActive ? "auto" : "none", opacity: recordBoxActive ? 1 : 0.5 }}
            >
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <Camera className="mr-3 h-6 w-6" />
                Record Video
              </h2>
              <div className="bg-black rounded-xl overflow-hidden mb-6 aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  className="w-full h-full object-cover"
                  playsInline
                />
                {!isRecording && !recordedVideo && (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <Video className="h-16 w-16 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex justify-center space-x-4">
                {!isRecording ? (
                  <Button
                    onClick={startRecording}
                    variant="hero"
                    size="lg"
                    className="animate-glow"
                    disabled={!recordBoxActive}
                  >
                    <Camera className="mr-2 h-5 w-5" />
                    Start Recording
                  </Button>
                ) : (
                  <Button
                    onClick={stopRecording}
                    variant="destructive"
                    size="lg"
                    className="animate-pulse"
                  >
                    <Square className="mr-2 h-5 w-5" />
                    Stop Recording
                  </Button>
                )}
              </div>
              {recordedVideo && (
                <motion.div
                  className="mt-6 p-4 bg-secondary rounded-lg text-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="font-medium">Video recorded successfully!</p>
                </motion.div>
              )}
            </motion.div>
          </div>
          {/* Processing Section */}
          {(uploadedFile || recordedVideo) && (
            <motion.div
              className="glass-card p-8 mb-12"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="text-center">
                {isProcessing ? (
                  <div className="space-y-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                    <div className="text-lg font-medium">
                      Processing your video... {processingPercent}%
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <motion.div
                        className="bg-gradient-primary h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${processingPercent}%` }}
                        transition={{ duration: 0.35 }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Button
                      onClick={submitForProcessing}
                      variant="hero"
                      size="lg"
                      className="px-12 py-6 text-xl hover-glow"
                      disabled={isProcessing || processingComplete}
                    >
                      {processingComplete ? 'Submitted' : isProcessing ? 'Processing...' : 'Submit for Processing'}
                    </Button>
                    <Button
                      onClick={clearAll}
                      variant="outline"
                      size="sm"
                      className="ml-4"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Clear
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
          {/* Output Section */}
          {processingComplete && processedVideo && (
            <motion.div
              className="glass-card p-8 mb-12"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold mb-6 text-center text-green-500">
                Narration Complete!
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Processed Video</h3>
                  <video
                    src={processedVideo}
                    controls
                    className="w-full rounded-lg"
                    ref={videoRef}
                    onPlay={handleVideoPlay}
                    onPause={handleVideoPause}
                  />
                  <Button 
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={handleDownloadVideo}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Video
                  </Button>
                </div>
                <div className="bg-secondary rounded-lg p-6 my-4 space-y-4">
                  <h3 className="text-lg font-semibold">Narration Playback</h3>
                  <div className="flex items-center justify-between">
                    <Button variant="outline" size="sm" onClick={toggleAudioPlayback}>
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <input
                      type="range"
                      min={0}
                      max={audioDuration}
                      step={0.01}
                      value={audioProgress}
                      onChange={onAudioSeek}
                      className="flex-1"
                    />
                    <div className="flex-1 mx-4">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {formatTime(audioProgress)} / {formatTime(audioDuration)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Click play to hear the AI-generated narration describing the visual content of your video.
                  </p>
                  
                   
                  <audio
                  ref={audioRef}
                  src={processedAudio}
                  preload="auto"
                  onTimeUpdate={onAudioTimeUpdate}
                  onLoadedMetadata={() => setAudioDuration(audioRef.current?.duration || 0)}
                  onEnded={() => setIsPlaying(false)}
                  className="hidden"
                   />
                  <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={handleDownloadAudio}
                   >
                  <Download className="mr-2 h-4 w-4" />
                  Download Narration Audio
                  </Button>
                 </div>
                </div>  
            </motion.div>
          )}
          {/* Navigation */}
          <motion.div
            className="flex justify-between items-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <Button variant="glass" size="lg" asChild className="hover-glow" data-audio-text="go back to features page">
              <Link to="/features">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Features
              </Link>
            </Button>
            <Button variant="glass" size="lg" asChild className="hover-glow" data-audio-text="go back to home page">
              <Link to="/home">
                Home
              </Link>
            </Button>
            <Button
      variant="glass"
      size="lg"
      className="hover-glow flex items-center"
      onClick={replayDescription}
      title="Replay page narration"
      aria-label="Replay upload age narration"
    >
      <RotateCcw className="mr-2 h-5 w-5" />
      Replay
    </Button>
  
          </motion.div>
        </div>
      </div>
    </div>
  );

};

export default UploadPage;
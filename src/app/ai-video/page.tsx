"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bot, Play, Pause, Volume2, 
  Download, Globe, 
  Users, VolumeX, Loader2,
  History, ArrowRight, Clock, X, Sparkles
} from 'lucide-react';
import { API } from '@/config';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
// VideoJob interface definition
interface VideoJob {
  job_id: string;
  subject: string;
  language: string;
  status: string;
  progress: number;
  video_url?: string;
  created_at: string;
  created_at_formatted?: string;
  completed_at?: string;
}

export default function AIVideoPage() {
  const { user } = useAuth();
  const isAuthenticated = !!user;
  
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [jobStatus, setJobStatus] = useState<'processing' | 'completed' | 'failed' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userVideos, setUserVideos] = useState<VideoJob[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [showPreviousVideos, setShowPreviousVideos] = useState(false);
  const [progressMessage, setProgressMessage] = useState<string>('');
  
  const POLLING_INTERVAL = 60000;
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  
  const exampleSubjects = [
    "Top 10 places to visit in Nepal",
    "Nepal's cultural heritage and traditions",
    "Trekking in the Himalayas - A beginner's guide",
    "Wildlife of Nepal - National parks and conservation",
    "Mount Everest - History and climbing routes"
  ];

  // Login bhayepachi videos load garne
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      loadUserVideos();
    }
  }, [isAuthenticated, user?.id]);

  // Cleanup polling
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  // API functions for video generation
  const generateVideoPodcast = async (subject: string, language: string = 'English', userId?: number) => {
    const requestBody: any = {
      subject,
      language,
    };
    
    // Only include user_id if it's provided
    if (userId !== undefined && userId !== null) {
      requestBody.user_id = userId;
    }
    
    const response = await fetch(`${API.BASE_URL}${API.ENDPOINTS.AUDIO_GENERATION}/generate-video-podcast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error('Failed to generate video');
    }

    return await response.json();
  };

  const checkVideoPodcastStatus = async (jobId: string) => {
    const response = await fetch(`${API.BASE_URL}${API.ENDPOINTS.AUDIO_GENERATION}/job-status/${jobId}`);
    
    if (!response.ok) {
      throw new Error('Failed to check status');
    }

    return await response.json();
  };

  const getUserVideos = async (userId: number) => {
    const response = await fetch(`${API.BASE_URL}${API.ENDPOINTS.AUDIO_GENERATION}/user-videos?user_id=${userId}`);
    
    if (!response.ok) {
      throw new Error('Failed to get user videos');
    }

    return await response.json();
  };

  const loadUserVideos = async () => {
    if (!user?.id) return;
    
    setIsLoadingVideos(true);
    try {
      const result = await getUserVideos(parseInt(user.id));
      console.log(result);
      if (result.status === 'success' && result.jobs) {
        setUserVideos(result.jobs);
      }
    } catch (error) {
      // Silent error handling
    } finally {
      setIsLoadingVideos(false);
    }
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSubject(e.target.value);
  };

  // Form submit bhayepachi video banaaune
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject.trim()) return;
    
    setLoading(true);
    setVideoUrl('');
    setError(null);
    setJobStatus('processing');
    setProgress(0);
    setProgressMessage('');
    
    try {
      const userId = isAuthenticated && user?.id ? parseInt(user.id) : undefined;
      
      const result = await generateVideoPodcast(subject, selectedLanguage, userId);
      
      if (result.status === 'accepted' && result.job_id) {
        setJobId(result.job_id);
        startPollingJobStatus(result.job_id);
      } else {
        throw new Error(result.message || 'Failed to start video generation');
      }
    } catch (error) {
      setLoading(false);
      setJobStatus('failed');
      setProgressMessage('');
      setError(error instanceof Error ? error.message : 'An error occurred while processing your request');
    }
  };

  // Job status check garne
  const startPollingJobStatus = (id: string) => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
    }
    
    const checkStatus = async () => {
      try {
        const result = await checkVideoPodcastStatus(id);
        
        setProgress(result.progress || 0);
        console.log(result);
        
        if (result.status === 'success' || result.status === 'completed') {
          clearInterval(pollingRef.current!);
          // Update video URL to use the correct API endpoint
          const videoUrl = result.video_url && result.video_url.startsWith('http') 
            ? result.video_url 
            : `${API.BASE_URL}${API.ENDPOINTS.AUDIO_GENERATION}/video/${result.video_url || ''}`;
          setVideoUrl(videoUrl);
          setLoading(false);
          setJobStatus('completed');
          setError(null); // Clear any previous errors
          setProgressMessage(''); // Clear progress message
          
          if (isAuthenticated && user?.id) {
            loadUserVideos();
          }
        } else if (result.status === 'error' || result.status === 'failed') {
          clearInterval(pollingRef.current!);
          setError(result.message || 'Failed to generate video');
          setLoading(false);
          setJobStatus('failed');
          setProgressMessage(''); // Clear progress message
        } else if (result.status === 'pending' || result.status === 'processing') {
          // Job is still in progress - clear any previous errors
          setError(null);
          setJobStatus('processing');
          // Update progress message if available
          setProgressMessage(result.message || 'Processing your video...');
          console.log(`Job ${id} in progress: ${result.message || 'Processing...'}`);
        }
      } catch (error) {
        // Silent error handling for network issues
        console.warn('Polling error (will retry):', error);
      }
    };
    
    checkStatus();
    pollingRef.current = setInterval(checkStatus, POLLING_INTERVAL);
  };

  const toggleVideoPlayback = () => {
    if (videoRef.current) {
      if (isAudioPlaying) {
        videoRef.current.pause();
        setIsAudioPlaying(false);
      } else {
        videoRef.current.play()
          .then(() => setIsAudioPlaying(true))
          .catch(() => {
            setIsAudioPlaying(false);
          });
      }
    }
  };

  const stopVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsAudioPlaying(false);
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLanguage(e.target.value);
  };

  const setExampleSubject = (subject: string) => {
    setSubject(subject);
  };

  // Saved video click garema load garne
  const loadSavedVideo = (video: VideoJob) => {
    if (video.video_url) {
      // Update video URL to use the correct API endpoint
      const videoUrl = video.video_url.startsWith('http') 
        ? video.video_url 
        : `${API.BASE_URL}${API.ENDPOINTS.AUDIO_GENERATION}/video/${video.video_url}`;
      setVideoUrl(videoUrl);
      setJobStatus('completed');
      setSubject(video.subject);
      setSelectedLanguage(video.language);
      
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
      
      setLoading(false);
      setProgress(100);
      setError(null);
      setProgressMessage('');
      
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  const languages = [
    { code: 'English', name: 'English' },
    { code: 'Hindi', name: 'Hindi' },
    { code: 'Nepali', name: 'Nepali' },
    { code: 'Spanish', name: 'Spanish' },
    { code: 'French', name: 'French' },
    { code: 'German', name: 'German' }
  ];

  // Progress bar dekhaaune
  const renderProgress = () => {
    return (
      <div className="w-full mt-4">
        <div className="flex justify-between text-sm text-gray-700 dark:text-gray-300 mb-1">
          <span>
            {progress === 100 ? 'Completed' : (progressMessage || 'Processing...')}
          </span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
          <div 
            className="bg-gradient-to-r from-orange-500 to-red-600 h-2.5 rounded-full transition-all duration-300 ease-in-out" 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        {progressMessage && progress < 100 && (
          <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 text-center">
            {progressMessage}
          </div>
        )}
      </div>
    );
  };

  const renderPreviousVideos = () => {
    if (!isAuthenticated || !user?.id) {
      return (
        <div className="text-center py-6">
          <p className="text-gray-500 dark:text-gray-400">Please log in to view your previously generated videos.</p>
        </div>
      );
    }

    if (isLoadingVideos) {
      return (
        <div className="flex justify-center py-8">
          <Loader2 className="animate-spin text-orange-600 text-xl" />
        </div>
      );
    }

    if (userVideos.length === 0) {
      return (
        <div className="text-center py-6">
          <p className="text-gray-500 dark:text-gray-400">You haven&apos;t generated any videos yet.</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {userVideos.map((video) => (
          <div 
            key={video.job_id}
            className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 
                       ${video.status === 'completed' 
                         ? 'border-orange-200 dark:border-orange-900 hover:bg-orange-50 dark:hover:bg-orange-900/30' 
                         : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
            onClick={() => video.status === 'completed' && loadSavedVideo(video)}
          >
            <div className="flex justify-between">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-1">{video.subject}</h3>
              <span className={`px-2 py-1 text-xs rounded-full 
                             ${video.status === 'completed' 
                               ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' 
                               : video.status === 'processing' 
                                 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                 : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                {video.status}
              </span>
            </div>
            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
              <Clock className="mr-1" />
              <span>{video.created_at_formatted || video.created_at}</span>
              <span className="mx-2">•</span>
              <Globe className="mr-1" />
              <span>{video.language}</span>
            </div>
            {video.status === 'completed' && (
              <div className="mt-2">
                <button
                  className="flex items-center text-sm text-orange-600 dark:text-orange-400 hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    loadSavedVideo(video);
                  }}
                >
                  View Video <ArrowRight className="ml-1" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="relative bg-gradient-to-r from-orange-900 via-red-800 to-orange-900 overflow-hidden">
        <div className="absolute top-20 left-10 w-40 h-40 bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-60 h-60 bg-red-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        
        <div className="container mx-auto px-4 py-16 lg:py-20 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <div className="flex items-center justify-center mb-6">
              <div className="p-3 bg-white bg-opacity-20 rounded-full">
                <Bot className="h-16 w-16 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              AI <span className="text-orange-300">Travel Video</span> Generator
            </h1>
            <p className="text-xl text-orange-100 max-w-3xl mx-auto">
              Create engaging travel and tourism videos about Nepal with our AI-powered video generator
            </p>
          </motion.div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="subject" className="block text-lg font-medium text-gray-900 dark:text-gray-100">
                    What would you like to learn about?
                  </label>
                  <div className="flex items-center">
                    <Users className="text-orange-500 mr-2" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Enter a subject to generate an educational video
                    </span>
                  </div>
                </div>
                <textarea
                  id="subject"
                  className="w-full p-4 border border-gray-300 dark:border-gray-700 rounded-lg 
                           bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
                           focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-600 focus:border-transparent
                           transition-all duration-200 min-h-[120px] text-lg"
                  placeholder="Enter a travel topic about Nepal (e.g., 'Best places to visit in Kathmandu', 'Everest Base Camp trekking guide')..."
                  value={subject}
                  onChange={handleSubjectChange}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center">
                  <Sparkles className="text-orange-600 dark:text-orange-400 mr-2" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Try these example subjects:
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {exampleSubjects.map((exampleSubject, index) => (
                    <button
                      key={index}
                      type="button"
                      className="px-3 py-1 text-xs rounded-full bg-orange-100 dark:bg-orange-900 
                               text-orange-800 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800
                               transition-colors duration-200 flex items-center"
                      onClick={() => setExampleSubject(exampleSubject)}
                      disabled={loading}
                    >
                      {exampleSubject}
                    </button>
                  ))}
                </div>
              </div>
                  
              <div className="w-full sm:w-1/2">
                <label htmlFor="language-select" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  <Globe className="mr-2 text-orange-500" />
                  Video Language:
                </label>
                <select
                  id="language-select"
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md
                           bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
                           focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-600 focus:border-transparent"
                  value={selectedLanguage}
                  onChange={handleLanguageChange}
                  disabled={loading}
                >
                  {languages.map(language => (
                    <option key={language.code} value={language.code}>
                      {language.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <button
                type="submit"
                className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700
                         text-white font-medium rounded-lg shadow-md hover:shadow-lg
                         transition-all duration-200 flex items-center justify-center"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 animate-spin" />
                    Generating Video... {progress > 0 ? `(${progress}%)` : ''}
                  </>
                ) : (
                  <>
                    <Users className="mr-2" />
                    Generate Video Teacher
                  </>
                )}
              </button>
              
              {loading && renderProgress()}
              
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300">
                  <p className="font-medium">Error: {error}</p>
                  <p className="text-sm mt-1">Please try again or contact support if the problem persists.</p>
                </div>
              )}

              {!isAuthenticated && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 rounded-lg text-yellow-700 dark:text-yellow-300">
                  <p className="font-medium">Tip: Log in to save your generated videos</p>
                  <p className="text-sm mt-1">Create an account or log in to access your videos from any device.</p>
                </div>
              )}
            </form>
          </motion.div>
          
          {(videoUrl || loading) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-8"
            >
              <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600 flex justify-between items-center">
                <div className="flex items-center">
                  <Bot className="text-orange-600 dark:text-orange-400 mr-2" />
                  <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    AI Travel Video
                  </h2>
                  <span className="ml-2 px-2 py-1 text-xs bg-orange-100 dark:bg-orange-900 
                               text-orange-800 dark:text-orange-300 rounded-full">
                    {selectedLanguage}
                  </span>
                </div>
                
                {videoUrl && (
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={toggleVideoPlayback}
                      className="p-2 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 
                            hover:bg-orange-200 dark:hover:bg-orange-800 transition-colors duration-200"
                      title={isAudioPlaying ? "Pause video" : "Play video"}
                    >
                      {isAudioPlaying ? <Pause /> : <Play />}
                    </button>
                    
                    <button
                      type="button"
                      onClick={stopVideo}
                      className={`p-2 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 
                              hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors duration-200
                              ${!isAudioPlaying ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={!isAudioPlaying}
                      title="Stop video"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    {videoUrl && (
                      <a 
                        href={videoUrl}
                        download={`ai-video-teacher-${new Date().toISOString().split('T')[0]}.mp4`}
                        className="p-2 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 
                                hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors duration-200"
                        title="Download video"
                      >
                        <Download />
                      </a>
                    )}
                    
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      <Volume2 className="inline mr-1" />
                      Audio Enabled
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-6">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500 mb-4"></div>
                    <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
                      Generating your AI video ...
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      This may take a few minutes. Please be patient.
                    </p>
                  </div>
                ) : videoUrl ? (
                  <>
                    <div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden bg-black">
                      <video
                        ref={videoRef}
                        className="w-full"
                        controls
                        src={videoUrl}
                        onPlay={() => setIsAudioPlaying(true)}
                        onPause={() => setIsAudioPlaying(false)}
                        onEnded={() => setIsAudioPlaying(false)}
                      />
                    </div>
                    <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                      Your AI-generated video about <span className="font-semibold text-orange-700 dark:text-orange-400">{subject}</span> is ready!
                      Play the video to watch your personalized lesson.
                    </p>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400">No video generated yet. Fill the form above to create one.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
          
          {isAuthenticated && user?.id && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <History className="text-orange-600 dark:text-orange-400 mr-2" />
                  <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    Your Previous Videos
                  </h2>
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    setShowPreviousVideos(!showPreviousVideos);
                    if (!showPreviousVideos && userVideos.length === 0) {
                      loadUserVideos();
                    }
                  }}
                  className="text-sm text-orange-600 dark:text-orange-400 hover:underline flex items-center"
                >
                  {showPreviousVideos ? (
                    <>Hide <X className="ml-1" /></>
                  ) : (
                    <>View All <ArrowRight className="ml-1" /></>
                  )}
                </button>
              </div>
              
              {showPreviousVideos && renderPreviousVideos()}
            </motion.div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
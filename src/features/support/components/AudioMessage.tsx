// import React, { useRef, useState, useEffect } from "react";
// import { Play, Pause } from "lucide-react";

// interface AudioMessageProps {
//   fileUrl: string;
//   isAdmin?: boolean;
// }

// const AudioMessage: React.FC<AudioMessageProps> = ({ fileUrl, isAdmin }) => {
//   const audioRef = useRef<HTMLAudioElement>(null);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [currentTime, setCurrentTime] = useState(0);
//   const [duration, setDuration] = useState(0);

//   // Format seconds -> mm:ss
//   const formatTime = (time: number) => {
//     if (isNaN(time)) return "0:00";
//     const minutes = Math.floor(time / 60);
//     const seconds = Math.floor(time % 60);
//     return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
//   };

//   const togglePlay = () => {
//     if (!audioRef.current) return;
//     if (isPlaying) {
//       audioRef.current.pause();
//       setIsPlaying(false);
//     } else {
//       audioRef.current.play();
//       setIsPlaying(true);
//     }
//   };

//   useEffect(() => {
//     const audio = audioRef.current;
//     if (!audio) return;

//     const updateTime = () => {
//       // When near the end, snap currentTime to duration
//       if (audio.duration && audio.currentTime >= audio.duration - 0.2) {
//         setCurrentTime(audio.duration);
//       } else {
//         setCurrentTime(audio.currentTime);
//       }
//     };

//     const setAudioData = () => {
//       if (!isNaN(audio.duration)) {
//         setDuration(audio.duration);
//       }
//     };

//     const handleEnded = () => {
//       setIsPlaying(false);
//       setCurrentTime(audio.duration); // force bar to end
//     };

//     audio.addEventListener("timeupdate", updateTime);
//     audio.addEventListener("loadedmetadata", setAudioData);
//     audio.addEventListener("ended", handleEnded);

//     return () => {
//       audio.removeEventListener("timeupdate", updateTime);
//       audio.removeEventListener("loadedmetadata", setAudioData);
//       audio.removeEventListener("ended", handleEnded);
//     };
//   }, []);

//   const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const newTime = parseFloat(e.target.value);
//     if (audioRef.current) {
//       audioRef.current.currentTime = newTime;
//     }
//     setCurrentTime(newTime);
//   };

//   return (
//     <div
//       className={`flex items-center gap-3 p-3 rounded-xl shadow-sm max-w-sm ${
//         isAdmin ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"
//       }`}
//     >
//       {/* Play / Pause Button */}
//       <button
//         onClick={togglePlay}
//         className={`p-2 rounded-full flex items-center justify-center ${
//           isAdmin
//             ? "bg-blue-500 hover:bg-blue-400"
//             : "bg-gray-200 hover:bg-gray-300"
//         }`}
//       >
//         {isPlaying ? <Pause size={20} /> : <Play size={20} />}
//       </button>

//       {/* Seekbar + Time */}
//       <div className="flex-1 min-w-0">
//         <input
//           type="range"
//           min="0"
//           max={duration || 0}
//           step="0.01"
//           value={currentTime}
//           onChange={handleSeek}
//           className="w-full accent-blue-500"
//         />
//         <div className="flex justify-between text-xs mt-1">
//           <span>{formatTime(currentTime)}</span>
//           <span>{formatTime(duration)}</span>
//         </div>
//       </div>

//       {/* Hidden audio element */}
//       <audio ref={audioRef} src={fileUrl} preload="metadata" />
//     </div>
//   );
// };

// export default AudioMessage;

import React, { useState, useRef, useEffect } from 'react';

interface AudioMessageProps {
  fileUrl: string;
  isAdmin: boolean;
}

const AudioMessage: React.FC<AudioMessageProps> = ({ fileUrl, isAdmin }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      if (audio.duration === Infinity || isNaN(audio.duration)) {
        // Workaround for Chromium bug with dynamically recorded audio duration
        audio.currentTime = Number.MAX_SAFE_INTEGER;
        audio.ontimeupdate = () => {
          audio.ontimeupdate = null;
          setDuration(audio.duration);
          audio.currentTime = 0;
          setIsLoaded(true);
        };
      } else {
        setDuration(audio.duration);
        setIsLoaded(true);
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = (e: any) => {
      console.error('Audio loading error:', e);
      setIsLoaded(false);
    };

    // Set up event listeners
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Preload metadata
    audio.preload = 'metadata';

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [fileUrl]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio || !isLoaded) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch((error) => {
        console.error('Error playing audio:', error);
        setIsPlaying(false);
      });
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || !isFinite(time)) return "0:00";
    
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !isLoaded) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickTime = (clickX / width) * duration;
    
    audio.currentTime = clickTime;
    setCurrentTime(clickTime);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl max-w-xs ${
      isAdmin ? "bg-blue-600" : "bg-gray-100"
    }`}>
      <audio 
        ref={audioRef} 
        src={fileUrl}
      />
      
      {/* Play/Pause Button */}
      <button
        onClick={togglePlayPause}
        disabled={!isLoaded}
        className={`p-2 rounded-full flex-shrink-0 transition-all ${
          isAdmin 
            ? "bg-blue-500 hover:bg-blue-400 text-white" 
            : "bg-gray-200 hover:bg-gray-300 text-gray-700"
        } ${!isLoaded ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {!isLoaded ? (
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : isPlaying ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" />
            <rect x="14" y="4" width="4" height="16" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Audio Info and Progress */}
      <div className="flex-1 min-w-0">
        {/* Progress Bar */}
        <div 
          className={`w-full h-1 rounded-full cursor-pointer mb-2 ${
            isAdmin ? "bg-blue-500" : "bg-gray-300"
          }`}
          onClick={handleProgressClick}
        >
          <div 
            className={`h-full rounded-full transition-all duration-100 ${
              isAdmin ? "bg-white" : "bg-blue-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Time Display */}
        <div className={`flex items-center justify-between text-xs font-medium ${
          isAdmin ? "text-blue-100" : "text-gray-600"
        }`}>
          <span>
            {isLoaded ? formatTime(currentTime) : "Loading..."}
          </span>
          <span>
            {isLoaded ? formatTime(duration) : "∞:∞"}
          </span>
        </div>

        {/* Audio Type Label */}
        <div className={`text-xs mt-1 ${
          isAdmin ? "text-blue-200" : "text-gray-500"
        }`}>
          🎵 Audio Message
        </div>
      </div>
    </div>
  );
};

export default AudioMessage;

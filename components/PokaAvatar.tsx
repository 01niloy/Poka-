
import React from 'react';

interface PokaAvatarProps {
  isThinking: boolean;
  status: string;
}

const PokaAvatar: React.FC<PokaAvatarProps> = ({ isThinking, status }) => {
  return (
    <div className="relative flex flex-col items-center justify-center p-8">
      {/* Background Rings */}
      <div className={`absolute w-48 h-48 rounded-full border-4 border-green-200 transition-all duration-700 ${isThinking ? 'scale-125 opacity-40 animate-pulse' : 'scale-100 opacity-20'}`}></div>
      <div className={`absolute w-40 h-40 rounded-full border-2 border-green-400 transition-all duration-500 ${isThinking ? 'scale-110 opacity-30 animate-pulse-slow' : 'scale-100 opacity-10'}`}></div>
      
      {/* Main Avatar Body (Cute Poka Bug Concept) */}
      <div className={`relative w-32 h-32 rounded-full glass flex items-center justify-center shadow-xl border-2 transition-transform duration-300 ${isThinking ? 'scale-110 border-green-500 shadow-green-200/50' : 'border-green-300'}`}>
        <div className="flex flex-col items-center">
          {/* Eyes */}
          <div className="flex gap-4 mb-2">
            <div className={`w-3 h-3 bg-gray-800 rounded-full transition-all duration-300 ${isThinking ? 'h-1 scale-x-125' : 'h-3'}`}></div>
            <div className={`w-3 h-3 bg-gray-800 rounded-full transition-all duration-300 ${isThinking ? 'h-1 scale-x-125' : 'h-3'}`}></div>
          </div>
          {/* Mouth/Expression */}
          <div className={`w-6 h-2 border-b-2 border-gray-800 rounded-full transition-all duration-300 ${isThinking ? 'w-4 border-b-4 translate-y-1' : ''}`}></div>
        </div>
        
        {/* Antennas */}
        <div className="absolute -top-4 left-1/4 w-1 h-6 bg-green-500 rounded-full -rotate-12 origin-bottom"></div>
        <div className="absolute -top-4 right-1/4 w-1 h-6 bg-green-500 rounded-full rotate-12 origin-bottom"></div>
      </div>

      <div className="mt-6 text-center">
        <h2 className="text-2xl font-bold text-green-800">Poka</h2>
        <p className={`text-sm font-medium ${isThinking ? 'text-green-600 animate-pulse' : 'text-gray-500'}`}>
          {status}
        </p>
      </div>
    </div>
  );
};

export default PokaAvatar;

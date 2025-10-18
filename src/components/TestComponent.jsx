import React, { useState, useEffect } from 'react'
import { Button } from "flowbite-react";
import { useNavigate } from 'react-router-dom';

const TestComponent = () => {
  const [response, setResponse] = useState(null);
  const [showJM, setShowJM] = useState(false);
  const navigate = useNavigate();

  // Timer to show "JM?" after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowJM(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleYes = () => {
    setResponse('yes');
    // Navigate to coding problem after a short delay
    setTimeout(() => {
      navigate('/coding-problem');
    }, 10000);
  };

  const handleNo = () => {
    setResponse('no');
  };

  const resetPrompt = () => {
    setResponse(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Glowing Red Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-900 via-red-800 to-red-900">
        {/* Animated glow effect */}
        <div className="absolute inset-0 bg-red-600 opacity-30 animate-pulse"></div>
        <div className="absolute inset-0 bg-gradient-radial from-red-500/20 via-transparent to-transparent"></div>
        
        {/* Additional glow layers */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500 rounded-full opacity-20 animate-ping"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-red-400 rounded-full opacity-15 animate-ping animation-delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-red-300 rounded-full opacity-10 animate-ping animation-delay-2000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-2xl mx-auto">
        {!response ? (
          <div className="space-y-8">
            {/* Main Prompt */}
            <div className="space-y-6">
              <h1 className="text-6xl md:text-8xl font-bold text-white drop-shadow-2xl leading-tight">
                Do you really have what it takes{showJM && <span className="text-white animate-pulse">, JM?</span>}
              </h1>
              <div className="w-24 h-1 bg-white mx-auto rounded-full shadow-lg"></div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Button
                onClick={handleYes}
                size="xl"
                className="bg-green-600 hover:bg-green-700 text-white px-12 py-4 text-2xl font-bold shadow-2xl hover:shadow-green-500/50 transition-all duration-300 transform hover:scale-110 border-2 border-green-400"
              >
                YES
              </Button>
              <Button
                onClick={handleNo}
                size="xl"
                className="bg-red-600 hover:bg-red-700 text-white px-12 py-4 text-2xl font-bold shadow-2xl hover:shadow-red-500/50 transition-all duration-300 transform hover:scale-110 border-2 border-red-400"
              >
                NO
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Response Message */}
            <div className="space-y-6">
              <h2 className="text-5xl md:text-7xl font-bold text-white drop-shadow-2xl">
                {response === 'yes' ? 'Do you really think?!' : 'WISE CHOICE!'}
              </h2>
              <p className="text-2xl md:text-3xl text-white/90 drop-shadow-lg">
                {response === 'yes' 
                  ? 'Na matatangap ka sa Accenture kung nasolve mo ang basic coding problem?. Try This' 
                  : 'Sometimes knowing your limits is the greatest strength.'
                }
              </p>
            </div>

       
          </div>
        )}
      </div>

      {/* Additional glow effects */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-10 left-10 w-4 h-4 bg-red-400 rounded-full animate-ping"></div>
        <div className="absolute top-20 right-20 w-3 h-3 bg-red-300 rounded-full animate-ping animation-delay-500"></div>
        <div className="absolute bottom-20 left-20 w-5 h-5 bg-red-500 rounded-full animate-ping animation-delay-1000"></div>
        <div className="absolute bottom-10 right-10 w-2 h-2 bg-red-400 rounded-full animate-ping animation-delay-1500"></div>
      </div>
    </div>
  );
};

export default TestComponent;

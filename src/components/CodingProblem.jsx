import React, { useState, useEffect } from 'react'
import { Button, Card, Alert, Badge } from "flowbite-react";
import { Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';

const CodingProblem = () => {
  const [userAnswer, setUserAnswer] = useState('');
  const [isCorrect, setIsCorrect] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [code, setCode] = useState(`function frogWays(n) {
  // Your code here
  // Return the number of ways the frog can reach the nth lily
  // The frog can jump 1 or 2 lilies at a time
}`);
  const [testResults, setTestResults] = useState([]);
  const [isCodeSubmitted, setIsCodeSubmitted] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0 && !isSubmitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft, isSubmitted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const checkAnswer = () => {
    const correctAnswer = 233; // Fibonacci sequence: F(12) = 233
    const answer = parseInt(userAnswer);
    
    if (answer === correctAnswer) {
      setIsCorrect(true);
    } else {
      setIsCorrect(false);
    }
    setIsSubmitted(true);
  };

  // Test cases for the coding problem
  const testCases = [
    { input: 1, expected: 1, description: "1 lily - only 1 way (no jumps needed)" },
    { input: 2, expected: 2, description: "2 lilies - 2 ways (1+1 or 2)" },
    { input: 3, expected: 3, description: "3 lilies - 3 ways (1+1+1, 1+2, 2+1)" },
    { input: 4, expected: 5, description: "4 lilies - 5 ways" },
    { input: 5, expected: 8, description: "5 lilies - 8 ways" },
    { input: 12, expected: 233, description: "12 lilies - 233 ways (main problem)" }
  ];

  const runTests = (userCode) => {
    try {
      // Create a safe execution environment
      const func = new Function('n', userCode.replace(/function\s+\w+\s*\([^)]*\)\s*{/, '').replace(/}$/, ''));
      const results = testCases.map(testCase => {
        try {
          const result = func(testCase.input);
          return {
            ...testCase,
            actual: result,
            passed: result === testCase.expected,
            error: null
          };
        } catch (error) {
          return {
            ...testCase,
            actual: null,
            passed: false,
            error: error.message
          };
        }
      });
      return results;
    } catch (error) {
      return testCases.map(testCase => ({
        ...testCase,
        actual: null,
        passed: false,
        error: error.message
      }));
    }
  };

  const submitCode = () => {
    alert("Make it faster and more efficient!. YOUR CODE IS SLOW AS FUCK");

    const results = runTests(code);
    setTestResults(results);
    setIsCodeSubmitted(true);
  };

  const resetCode = () => {
    setCode(`function frogWays(n) {
  // Your code here
  // Return the number of ways the frog can reach the nth lily
  // The frog can jump 1 or 2 lilies at a time
}`);
    setTestResults([]);
    setIsCodeSubmitted(false);
  };


  
  const resetProblem = () => {
    setUserAnswer('');
    setIsCorrect(null);
    setShowHint(false);
    setIsSubmitted(false);
    setTimeLeft(300);
  };

  const getFibonacci = (n) => {
    if (n <= 1) return n;
    let a = 1, b = 1;
    for (let i = 2; i <= n; i++) {
      [a, b] = [b, a + b];
    }
    return b;
  };

  const generateSequence = () => {
    const sequence = [];
    for (let i = 1; i <= 12; i++) {
      sequence.push(getFibonacci(i));
    }
    return sequence;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full opacity-10 animate-ping"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full opacity-10 animate-ping animation-delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500 rounded-full opacity-5 animate-ping animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Problem Description */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-2xl">
            <div className="p-6">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <span className="text-4xl">🧩</span>
                <h1 className="text-4xl font-bold text-gray-800">Coding Challenge</h1>
                <span className="text-4xl">🐸</span>
              </div>
              <Badge color="info" size="lg" className="text-lg px-4 py-2">
                Time: {formatTime(timeLeft)}
              </Badge>
            </div>

            {/* Problem Description */}
            <div className="mb-8">
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-green-500">
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <span className="text-3xl mr-3">🐸</span>
                    Problem Description
                  </h2>
                  <div className="space-y-4 text-lg text-gray-700">
                    <p>
                      A frog sits on the <strong className="text-green-600">1st water lily</strong>.
                    </p>
                    <p>
                      It can jump either <strong className="text-blue-600">1 or 2 lilies</strong> ahead at a time.
                    </p>
                    <p>
                      If there are <strong className="text-purple-600">n lilies</strong>, how many ways can the frog reach the <strong className="text-red-600">12th lily</strong>?
                    </p>
                  </div>
                  
                  {/* Visual Representation */}
                  <div className="mt-6 p-4 bg-white rounded-lg border-2 border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-700 mb-3">Visual Representation:</h3>
                    <div className="flex items-center justify-center space-x-2 flex-wrap">
                      {Array.from({ length: 12 }, (_, i) => (
                        <div key={i} className="flex flex-col items-center">
                          <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                            i === 0 ? 'bg-green-200 border-green-500 text-green-800' : 
                            i === 11 ? 'bg-red-200 border-red-500 text-red-800' : 
                            'bg-blue-100 border-blue-300 text-blue-700'
                          }`}>
                            {i + 1}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {i === 0 ? 'Start' : i === 11 ? 'Goal' : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="text-center mt-3 text-sm text-gray-600">
                      <span className="text-green-600">🐸</span> → Jump 1 or 2 lilies → <span className="text-red-600">🎯</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

           

            {/* Result Display */}
            {isSubmitted && (
              <div className="mb-6">
                <Alert color={isCorrect ? "success" : "failure"} className="text-lg">
                  {isCorrect ? "🎉 Correct! Well done!" : "❌ Incorrect. Try again!"}
                </Alert>
              </div>
            )}

            {/* Reset Button */}
            {isSubmitted && (
              <div className="text-center">
                <Button onClick={resetProblem} color="gray" size="lg">
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </Card>

        {/* Right Column - Code Editor */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl">
          <div className="p-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Code Editor</h2>
              <p className="text-gray-600">Write your solution and test it with our test cases</p>
            </div>

            {/* Code Editor */}
            <div className="mb-4">
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                <Editor
                  height="400px"
                  defaultLanguage="javascript"
                  value={code}
                  onChange={setCode}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </div>
            </div>

            {/* Submit Code Button */}
            <div className="mb-6">
              <div className="flex space-x-4">
                <Button
                  onClick={submitCode}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
                >
                  Run Tests
                </Button>
                <Button
                  onClick={resetCode}
                  color="gray"
                  className="px-6 py-3"
                >
                  Reset
                </Button>
              </div>
            </div>

            {/* Test Results */}
            {isCodeSubmitted && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800">Test Results</h3>
                <div className="space-y-3">
                  {testResults.map((result, index) => (
                    <div key={index} className={`p-4 rounded-lg border-2 ${
                      result.passed 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-800">
                          Test Case {index + 1}: n = {result.input}
                        </span>
                        <span className={`text-sm font-bold ${
                          result.passed ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {result.passed ? '✓ PASSED' : '✗ FAILED'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{result.description}</p>
                      <div className="text-sm">
                        <span className="text-gray-700">Expected: </span>
                        <span className="font-mono bg-gray-100 px-2 py-1 rounded">{result.expected}</span>
                        <span className="text-gray-700 ml-4">Actual: </span>
                        <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                          {result.error ? 'Error' : result.actual}
                        </span>
                      </div>
                      {result.error && (
                        <div className="mt-2 text-sm text-red-600 font-mono bg-red-100 p-2 rounded">
                          Error: {result.error}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Overall Result */}
                <div className={`p-4 rounded-lg border-2 ${
                  testResults.every(r => r.passed) 
                    ? 'bg-green-100 border-green-300' 
                    : 'bg-red-100 border-red-300'
                }`}>
                  <div className="text-center">
                    <h4 className={`text-lg font-bold ${
                      testResults.every(r => r.passed) ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {testResults.every(r => r.passed) 
                        ? '🎉 All Tests Passed! Great job!' 
                        : `❌ ${testResults.filter(r => r.passed).length}/${testResults.length} tests passed`
                      }
                    </h4>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
        </div>
      </div>
    </div>
  );
};

export default CodingProblem;



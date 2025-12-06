import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage.jsx';
import AdminDashboardFinal from './components/AdminDashboardFinal.jsx';
import Login from './components/Login.jsx';
import TestComponent from './components/TestComponent.jsx';
import CodingProblem from './components/CodingProblem.jsx';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = (success, userData = null) => {
    setIsAuthenticated(success);
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/admin" 
          element={
            isAuthenticated ? (
              <AdminDashboardFinal onLogout={handleLogout} user={currentUser} />
            ) : (
              <Login onLogin={handleLogin} />
            )
          } 
        />
        <Route path="/test" element={<TestComponent />} />
        <Route path="/coding-problem" element={<CodingProblem />} />
      </Routes>
    </Router>
  )
}

export default App

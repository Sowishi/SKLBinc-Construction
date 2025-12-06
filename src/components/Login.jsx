import React, { useState } from 'react'
import { Button, Card, Label, TextInput, Alert } from "flowbite-react";
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase.js';
import logo from '../assets/logo.png';

const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Query Firestore for user with matching username
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', credentials.username.trim()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError('Invalid email or password');
        setIsLoading(false);
        return;
      }

      // Get the first matching user
      const userDoc = querySnapshot.docs[0];
      const userData = {
        id: userDoc.id,
        ...userDoc.data()
      };

      // Check if user is active
      if (userData.status !== 'Active') {
        setError('Your account is inactive. Please contact an administrator.');
        setIsLoading(false);
        return;
      }

      // Check password (in production, use proper password hashing like bcrypt)
      // For now, simple comparison (passwords stored as plain text in Firestore)
      if (userData.password !== credentials.password) {
        setError('Invalid username or password');
        setIsLoading(false);
        return;
      }

      // Remove password from user data before passing it
      const { password, ...userWithoutPassword } = userData;
      
      // Successfully authenticated
      onLogin(true, userWithoutPassword);
    } catch (error) {
      console.error('Login error:', error);
      setError('An error occurred during login. Please try again.');
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600"
      style={{
        backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="construction" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="%23fbbf24" opacity="0.1"/><path d="M0 0l20 20M20 0l-20 20" stroke="%23f59e0b" stroke-width="0.5" opacity="0.3"/></pattern></defs><rect width="100" height="100" fill="url(%23construction)"/></svg>')`
      }}
    >
      <div className="max-w-md w-full mx-4">
        <Card className="shadow-2xl">
          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <img src={logo} alt="SKLBinc Logo" className="h-16 w-16 object-contain" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">SKLBinc Construction</h1>
              <p className="text-gray-600">Admin Dashboard Login</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert color="failure" className="mb-4">
                  {error}
                </Alert>
              )}

              <div>
                <Label htmlFor="username" value="Username" className="text-sm font-medium text-gray-700" />
                <TextInput
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Enter your username"
                  value={credentials.username}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  color={error ? 'failure' : 'gray'}
                />
              </div>

              <div>
                <Label htmlFor="password" value="Password" className="text-sm font-medium text-gray-700" />
                <TextInput
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={credentials.password}
                  onChange={handleChange}
                  required
                  className="mt-1"
                  color={error ? 'failure' : 'gray'}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Signing In...
                  </div>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

      

            {/* Back to Landing */}
            <div className="mt-6 text-center">
              <Link 
                to="/" 
                className="text-yellow-600 hover:text-yellow-700 font-medium text-sm transition-colors"
              >
                ← Back to Landing Page
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Login;

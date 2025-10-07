import React from 'react'
import { Button, Navbar, NavbarBrand, NavbarCollapse, NavbarLink, NavbarToggle } from "flowbite-react";
import { Link } from 'react-router-dom';
import bgImage from '../assets/bg.jpg';

const LandingPage = () => {
  return (
    <div 
      className="min-h-screen relative"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Black gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80"></div>
      
      {/* Navigation */}
      <Navbar className="bg-yellow-600/90 backdrop-blur-sm shadow-lg relative z-10">
        <NavbarBrand href="#">
          <span className="self-center whitespace-nowrap text-2xl font-bold text-white">
            SKLBinc Construction
          </span>
        </NavbarBrand>
        <NavbarToggle />
        <NavbarCollapse>
          <NavbarLink href="#" className="text-white hover:text-yellow-200">
            Home
          </NavbarLink>
          <NavbarLink href="#services" className="text-white hover:text-yellow-200">
            Services
          </NavbarLink>
          <NavbarLink href="#about" className="text-white hover:text-yellow-200">
            About
          </NavbarLink>
          <NavbarLink href="#contact" className="text-white hover:text-yellow-200">
            Contact
          </NavbarLink>
        </NavbarCollapse>
      </Navbar>

      {/* Hero Section */}
      <section className="relative py-20 px-4 z-10 ml-20">
        <div className="relative z-10 max-w-4xl">
          <div className="text-left ml-0 md:ml-8">
            <h1 className="text-6xl md:text-8xl font-bold text-yellow-400 mb-6 drop-shadow-2xl">
              SKLBinc Construction Services
            </h1>
            <h2 className="text-3xl md:text-4xl font-semibold text-white mb-8 drop-shadow-lg">
              Construction Management System
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="xl" className="bg-yellow-600 hover:bg-yellow-700 text-white px-8 py-4 text-lg shadow-xl">
                Get Started
              </Button>
              <Button size="xl" color="light" className="text-yellow-600 border-yellow-600 hover:bg-yellow-50 px-8 py-4 text-lg shadow-xl">
                Learn More
              </Button>
              <Link to="/admin">
                <Button 
                  size="xl" 
                  className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-4 text-lg shadow-xl"
                >
                  Admin Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

import React from 'react'
import { Button, Navbar, NavbarBrand, NavbarCollapse, NavbarLink, NavbarToggle, Card, Badge } from "flowbite-react";
import { Link } from 'react-router-dom';
import bgImage from '../assets/bg.jpg';
import logo from '../assets/logo.png';

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section with Background */}
      <div 
        className="min-h-screen relative"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80"></div>
        
        {/* Navigation */}
        <Navbar className="bg-white/95 backdrop-blur-sm shadow-lg sticky top-0 z-50 border-b border-gray-200">
          <NavbarBrand href="#" className="ml-4">
            <div className="flex items-center space-x-2">
              <img src={logo} alt="SKLBinc Logo" className="h-8 w-8 object-contain" />
              <span className="self-center whitespace-nowrap text-2xl font-bold text-gray-900">
                SKLBinc Construction
              </span>
            </div>
          </NavbarBrand>
          <NavbarToggle />
          <NavbarCollapse className="mr-4">
            <NavbarLink href="#" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">
              Home
            </NavbarLink>
            <NavbarLink href="#services" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">
              Services
            </NavbarLink>
            <NavbarLink href="#about" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">
              About
            </NavbarLink>
            <NavbarLink href="#contact" className="text-gray-700 hover:text-yellow-600 font-medium transition-colors">
              Contact
            </NavbarLink>
            <Link to="/admin">
              <Button 
                size="sm" 
                className="bg-gray-800 hover:bg-gray-900 text-white font-medium shadow-md hover:shadow-lg transition-all duration-300"
              >
                Admin Dashboard
              </Button>
            </Link>
          </NavbarCollapse>
        </Navbar>

        {/* Hero Content */}
        <section className="relative py-32 px-4 z-10">
          <div className="max-w-7xl mx-auto">
            <div className="text-center">
              <div className="flex justify-center mb-6">
                <img src={logo} alt="SKLBinc Logo" className="h-20 w-20 md:h-24 md:w-24 object-contain" />
              </div>
              <Badge color="warning" size="lg" className="mb-6 text-lg px-4 py-2">
                Professional Construction Services
              </Badge>
              <h1 className="text-5xl md:text-7xl font-bold text-yellow-400 mb-6 drop-shadow-2xl leading-tight">
                SKLBinc Construction
              </h1>
              <h2 className="text-2xl md:text-4xl font-semibold text-white mb-8 drop-shadow-lg max-w-4xl mx-auto">
                Your Trusted Partner for Quality Construction & Management Solutions
              </h2>
              <p className="text-xl text-gray-200 mb-12 max-w-3xl mx-auto leading-relaxed">
                From residential projects to commercial developments, we deliver excellence in every build with our comprehensive construction management system.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center">
                <Button size="xl" className="bg-yellow-600 hover:bg-yellow-700 text-white px-10 py-4 text-lg shadow-2xl hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-105">
                  Get Started Today
                </Button>
                <Button size="xl" color="light" className="text-yellow-600 border-2 border-yellow-600 hover:bg-yellow-50 px-10 py-4 text-lg shadow-2xl transition-all duration-300 transform hover:scale-105">
                  View Our Work
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Services Section */}
      <section id="services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive construction solutions tailored to meet your specific needs
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white shadow-lg hover:shadow-xl border border-gray-200 transition-all duration-300 transform hover:-translate-y-1">
              <div className="text-center p-8">
                <div className="text-6xl mb-6">🏠</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 text-white">Residential Construction</h3>
                <p className="text-gray-600 mb-6 leading-relaxed text-white">
                  Custom homes, renovations, and residential developments with attention to detail and quality craftsmanship.
                </p>
                <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white">Learn More</Button>
              </div>
            </Card>
            
            <Card className="bg-white shadow-lg hover:shadow-xl border border-gray-200 transition-all duration-300 transform hover:-translate-y-1">
              <div className="text-center p-8">
                <div className="text-6xl mb-6">🏢</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 text-white">Commercial Projects</h3>
                <p className="text-gray-600 mb-6 leading-relaxed text-white">
                  Office buildings, retail spaces, and commercial facilities built to meet business requirements and regulations.
                </p>
                <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white">Learn More</Button>
              </div>
            </Card>
            
            <Card className="bg-white shadow-lg hover:shadow-xl border border-gray-200 transition-all duration-300 transform hover:-translate-y-1">
              <div className="text-center p-8">
                <div className="text-6xl mb-6">⚙️</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4 text-white">Project Management</h3>
                <p className="text-gray-600 mb-6 leading-relaxed text-white">
                  End-to-end project management services ensuring timely delivery and budget compliance.
                </p>
                <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white">Learn More</Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">About SKLBinc Construction</h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                With years of experience in the construction industry, SKLBinc Construction has built a reputation for delivering exceptional projects on time and within budget. Our team of skilled professionals combines traditional craftsmanship with modern technology.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                We pride ourselves on our commitment to quality, safety, and customer satisfaction. Every project we undertake is a testament to our dedication to excellence and our passion for construction.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-2">500+</div>
                  <div className="text-gray-600">Projects Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600 mb-2">15+</div>
                  <div className="text-gray-600">Years Experience</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Why Choose Us?</h3>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <span className="text-2xl mr-3">✓</span>
                  Licensed & Insured
                </li>
                <li className="flex items-center">
                  <span className="text-2xl mr-3">✓</span>
                  Quality Materials
                </li>
                <li className="flex items-center">
                  <span className="text-2xl mr-3">✓</span>
                  On-Time Delivery
                </li>
                <li className="flex items-center">
                  <span className="text-2xl mr-3">✓</span>
                  Competitive Pricing
                </li>
                <li className="flex items-center">
                  <span className="text-2xl mr-3">✓</span>
                  Customer Satisfaction
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Get In Touch</h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Ready to start your next construction project? Contact us today for a free consultation.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-4">📞</span>
                  <div>
                    <div className="font-semibold">Phone</div>
                    <div className="text-gray-300">(555) 123-4567</div>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl mr-4">✉️</span>
                  <div>
                    <div className="font-semibold">Email</div>
                    <div className="text-gray-300">info@sklbinc.com</div>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl mr-4">📍</span>
                  <div>
                    <div className="font-semibold">Address</div>
                    <div className="text-gray-300">123 Construction Ave<br />Building City, BC 12345</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-2xl font-bold mb-6">Send us a Message</h3>
              <form className="space-y-4">
                <div>
                  <input 
                    type="text" 
                    placeholder="Your Name" 
                    className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <input 
                    type="email" 
                    placeholder="Your Email" 
                    className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <textarea 
                    placeholder="Your Message" 
                    rows="4"
                    className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                  ></textarea>
                </div>
                <Button size="lg" className="w-full bg-yellow-600 hover:bg-yellow-700">
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <img src={logo} alt="SKLBinc Logo" className="h-8 w-8 object-contain" />
            <span className="text-lg font-bold">SKLBinc Construction</span>
          </div>
          <p>&copy; 2024 SKLBinc Construction. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

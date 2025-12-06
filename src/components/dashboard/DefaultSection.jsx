import React from 'react';
import { FaHardHat } from 'react-icons/fa';

const DefaultSection = ({ label }) => {
  return (
    <div className="bg-white shadow-lg rounded-lg p-8 text-center">
      <div className="flex justify-center mb-4">
        <FaHardHat className="text-6xl text-gray-400" />
      </div>
      <h3 className="text-2xl font-bold text-gray-800 mb-2">
        {label}
      </h3>
      <p className="text-gray-600">This section is under development. Coming soon!</p>
    </div>
  );
};

export default DefaultSection;


// src/components/Home.js
import React from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('userDetails')); // We'll store this on login

  // Function to handle logout
  const handleLogout = () => {
    localStorage.removeItem('token'); // Throw away the wristband
    localStorage.removeItem('userDetails'); // Throw away user info
    navigate('/login'); // Send them back to the login door
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96 text-center">
        <h1 className="text-3xl font-bold mb-4 text-green-600">
          Welcome to the Clubhouse!
        </h1>
        <p className="text-lg mb-2">
          Hello, <span className="font-semibold">{user?.name}</span>!
        </p>
        <p className="text-gray-600 mb-6">
          Your email is <span className="font-mono">{user?.email}</span>.
        </p>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Log Out
        </button>
      </div>
    </div>
  );
};

export default Home;
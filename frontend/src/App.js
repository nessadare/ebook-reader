// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import BookGallery from "./BookGallery";
import BookDetail from "./BookDetail";
import Navbar from "./components/Navbar";
import SignUp from "./components/SignUp";
import Login from "./components/Login";
import "./App.css";

// Placeholder components for Library and Profile
const Library = () => (
  <div className="container">
    <h1>Library</h1>
    <p>Your personal book collection will appear here.</p>
  </div>
);

const Profile = () => (
  <div className="container">
    <h1>Profile</h1>
    <p>Your reading stats and preferences will appear here.</p>
  </div>
);

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<BookGallery />} />
            <Route path="/library" element={<Library />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/book/:title/page/:pageNum" element={<BookDetail />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

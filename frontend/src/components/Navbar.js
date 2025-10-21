import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { getCookie } from "../utils/csrf";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated. Include credentials so session cookies are sent.
    // Also listen for an "authChanged" event so other components can notify the navbar to re-check.
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/user/status", {
          credentials: "include",
        });
        if (!response.ok) {
          setIsAuthenticated(false);
          return;
        }
        const data = await response.json();
        setIsAuthenticated(!!data.isAuthenticated);
      } catch (error) {
        console.error("Error checking authentication status:", error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();

    const onAuthChanged = () => {
      checkAuth();
    };

    window.addEventListener("authChanged", onAuthChanged);
    return () => window.removeEventListener("authChanged", onAuthChanged);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = async () => {
    try {
      const csrftoken = getCookie("csrftoken");
      const res = await fetch("/api/user/logout/", {
        method: "POST",
        credentials: "include",
        headers: { "X-CSRFToken": csrftoken || "" },
      });
      if (res.ok) {
        // Notify other components and navigate home
        window.dispatchEvent(new Event("authChanged"));
        navigate("/");
      } else {
        console.error("Logout failed");
      }
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/books/?q=${encodeURIComponent(searchQuery)}`
      );
      if (!response.ok) {
        throw new Error("Search failed");
      }
      const data = await response.json();
      navigate(`/?q=${encodeURIComponent(searchQuery)}`); // Navigate to home page with search query
    } catch (error) {
      console.error("Error searching books:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchIconClick = () => {
    setIsSearchFocused(true);
    // Focus the input after a short delay to ensure the CSS transition works
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, 50);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <Link to="/" className="navbar-brand">
            <span className="logo-icon">
              <i className="fa fa-book"></i>
            </span>
            <span className="logo-text">EbookReader</span>
          </Link>
        </div>

        <div className={`navbar-center ${isMenuOpen ? "active" : ""}`}>
          <Link to="/" className="nav-link">
            <span className="nav-icon">
              <i className="fa fa-home"></i>
            </span>
            Home
          </Link>
          <Link to="/library" className="nav-link">
            <span className="nav-icon">
              <i className="fa fa-book"></i>
            </span>
            Library
          </Link>
          {isAuthenticated && (
            <Link to="/profile" className="nav-link">
              <span className="nav-icon">
                <i className="fa fa-user"></i>
              </span>
              Profile
            </Link>
          )}
        </div>

        <div className="navbar-right">
          <form className="search-container" onSubmit={handleSearch}>
            <input
              ref={searchInputRef}
              type="text"
              className={`search-box ${isSearchFocused ? "focused" : ""}`}
              placeholder="Search books..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            <label htmlFor="search-submit" onClick={handleSearchIconClick}>
              <span className="search-icon">
                <i
                  className={`fa ${
                    isSearching ? "fa-spinner fa-spin" : "fa-search"
                  }`}
                ></i>
              </span>
            </label>
            <input type="submit" id="search-submit" />
          </form>

          {!isAuthenticated ? (
            <div className="auth-buttons">
              <Link to="/signup" className="signup-button">
                Sign Up
              </Link>
              <Link to="/login" className="signin-button">
                Sign In
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Link to="/profile" className="profile-button">
                <span className="profile-icon">
                  <i className="fa fa-user"></i>
                </span>
                <span className="profile-text">My Profile</span>
              </Link>
              <button className="signin-button" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}

          <button className="menu-toggle" onClick={toggleMenu}>
            {isMenuOpen ? (
              <i className="fa fa-times"></i>
            ) : (
              <i className="fa fa-bars"></i>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

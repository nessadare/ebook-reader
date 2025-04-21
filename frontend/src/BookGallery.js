// src/BookGallery.js
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './BookGallery.css';

const BookGallery = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Get search query from URL
    const searchParams = new URLSearchParams(location.search);
    const searchQuery = searchParams.get('q');

    // Fetch books from the Django backend
    const fetchBooks = async () => {
      try {
        const url = searchQuery 
          ? `/api/books/?q=${encodeURIComponent(searchQuery)}`
          : '/api/books/';
        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch books');
        }
        const data = await response.json();
        setBooks(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching books:', error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchBooks();
  }, [location.search]); // Re-fetch when search query changes

  const formatTitleForUrl = (title) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  };

  const openBookPanel = (book) => {
    setSelectedBook(book);
    setIsPanelOpen(true);
  };

  const closeBookPanel = () => {
    setIsPanelOpen(false);
  };

  if (loading) {
    return <div className="loading">Loading books...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="book-gallery">
      <header>
        <h1>Book Gallery</h1>
        <p className="subtitle">
          {new URLSearchParams(location.search).get('q')
            ? `Search results for "${new URLSearchParams(location.search).get('q')}"`
            : 'Browse and read your favorite books'}
        </p>
      </header>

      <main className="gallery">
        {books.length > 0 ? (
          books.map((book) => (
            <div className="gallery-item" key={book.id}>
              {book.cover_image_url ? (
                <img 
                  src={book.cover_image_url} 
                  alt={`${book.title} cover`} 
                  loading="lazy"
                />
              ) : (
                <div className="placeholder-cover">
                  <span>{book.title.charAt(0)}</span>
                </div>
              )}
              <div className="book-info">
                <h2>{book.title}</h2>
                {book.description && (
                  <p className="description">
                    {book.description.length > 100 
                      ? `${book.description.substring(0, 100)}...` 
                      : book.description}
                  </p>
                )}
                <div className="book-actions">
                  <button 
                    className="info-button"
                    onClick={() => openBookPanel(book)}
                    aria-label="Book information"
                  >
                    <i className="fa fa-info-circle"></i>
                  </button>
                  {book.pages && book.pages.length > 0 ? (
                    <Link 
                      to={`/book/${formatTitleForUrl(book.title)}/page/1`}
                      className="read-button"
                    >
                      Start Reading
                    </Link>
                  ) : (
                    <span className="no-pages">No pages available</span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <p>No books found.</p>
            <p>Try a different search term or browse all books.</p>
          </div>
        )}
      </main>

      {/* Book Info Side Panel */}
      <div className={`side-panel ${isPanelOpen ? 'open' : ''}`}>
        <button className="close-panel" onClick={closeBookPanel}>
          <i className="fa fa-times"></i>
        </button>
        
        {selectedBook && (
          <div className="panel-content">
            <div className="panel-header">
              <h2>{selectedBook.title}</h2>
              {selectedBook.author && <p className="author">by {selectedBook.author}</p>}
            </div>
            
            <div className="book-stats">
              <div className="stat-item">
                <i className="fa fa-book"></i>
                <div className="stat-info">
                  <span className="stat-label">Pages</span>
                  <span className="stat-value">{selectedBook.pages ? selectedBook.pages.length : 0}</span>
                </div>
              </div>
              
              <div className="stat-item">
                <i className="fa fa-clock"></i>
                <div className="stat-info">
                  <span className="stat-label">Reading Time</span>
                  <span className="stat-value">{selectedBook.reading_time || '~30 min'}</span>
                </div>
              </div>
              
              <div className="stat-item">
                <i className="fa fa-chart-line"></i>
                <div className="stat-info">
                  <span className="stat-label">Progress</span>
                  <span className="stat-value">{selectedBook.progress || 0}%</span>
                </div>
              </div>
            </div>
            
            <div className="book-details">
              <h3>About this book</h3>
              <p>{selectedBook.description || 'No description available.'}</p>
              
              {selectedBook.tags && selectedBook.tags.length > 0 && (
                <div className="book-tags">
                  <h3>Tags</h3>
                  <div className="tags-container">
                    {selectedBook.tags.map((tag, index) => (
                      <span key={index} className="tag">{tag}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="panel-actions">
              {selectedBook.pages && selectedBook.pages.length > 0 ? (
                <Link 
                  to={`/book/${selectedBook.id}/page/${selectedBook.pages[0].id}`} 
                  className="panel-read-button"
                  onClick={closeBookPanel}
                >
                  Start Reading
                </Link>
              ) : (
                <button className="panel-read-button disabled" disabled>
                  No pages available
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Overlay when panel is open */}
      {isPanelOpen && (
        <div className="panel-overlay" onClick={closeBookPanel}></div>
      )}
    </div>
  );
};

export default BookGallery;
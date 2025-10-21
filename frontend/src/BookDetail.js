import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import "./BookDetail.css";

function BookDetail() {
  const { title, pageNum } = useParams();
  const [book, setBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(parseInt(pageNum) || 1);
  const [pageContent, setPageContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBookPanelOpen, setIsBookPanelOpen] = useState(false);
  const [isWordPanelOpen, setIsWordPanelOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState("");
  const [clickCounts, setClickCounts] = useState({});
  const [translations, setTranslations] = useState({});
  const [activeTooltip, setActiveTooltip] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({
    position: "bottom",
    x: 0,
    y: 0,
  });
  const [processedWords, setProcessedWords] = useState(new Set());
  const tooltipRef = useRef(null);
  const pageContentRef = useRef(null);

  const togglePanel = () => {
    setIsBookPanelOpen(!isBookPanelOpen);
    // Close word panel when toggling book panel
    setIsWordPanelOpen(false);
  };

  const openBookPanel = () => {
    setIsBookPanelOpen(true);
    setIsWordPanelOpen(false);
  };

  const closeBookPanel = () => {
    setIsBookPanelOpen(false);
  };

  const openWordPanel = (word) => {
    setSelectedWord(word);
    setIsWordPanelOpen(true);
    setIsBookPanelOpen(false);
  };

  const closeWordPanel = () => {
    setIsWordPanelOpen(false);
  };

  useEffect(() => {
    fetchBookData();
  }, [title]);

  useEffect(() => {
    if (book) {
      fetchPageContent();
    }
  }, [book, currentPage]);

  // Close tooltip when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target) &&
        !event.target.classList.contains("word")
      ) {
        setActiveTooltip(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchBookData = async () => {
    try {
      // First, fetch all books to find the one with the matching title
      const response = await fetch("/api/books/");
      if (!response.ok) throw new Error("Failed to fetch books");
      const books = await response.json();

      // Find the book with the matching title (case-insensitive)
      const matchingBook = books.find(
        (b) =>
          b.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") ===
          title.toLowerCase()
      );

      if (!matchingBook) throw new Error("Book not found");

      setBook(matchingBook);
      setIsLoading(false);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const fetchPageContent = async () => {
    if (!book) return;

    try {
      // Get all pages for the book
      const response = await fetch(`/api/books/${book.id}/pages/`);
      if (!response.ok) throw new Error("Failed to fetch pages");
      const pages = await response.json();

      // Find the page with the matching number
      const page = pages.find((p) => p.number === currentPage);

      if (!page) throw new Error("Page not found");

      setPageContent(page.content);
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      setActiveTooltip(null);
    }
  };

  const handleNextPage = () => {
    if (book && book.pages && currentPage < book.pages.length) {
      setCurrentPage(currentPage + 1);
      setActiveTooltip(null);
    }
  };

  const handleWordClick = async (word, event) => {
    // Toggle tooltip if already active
    if (activeTooltip === word) {
      setActiveTooltip(null);
      return;
    }

    // Get the position of the clicked word
    const rect = event.target.getBoundingClientRect();
    const pageRect = pageContentRef.current.getBoundingClientRect();

    // Calculate position relative to the page content
    const x = rect.left - pageRect.left;
    const y = rect.bottom - pageRect.top;

    // Set active tooltip and position
    setActiveTooltip(word);
    setTooltipPosition({
      position: getTooltipPosition(event).position,
      x: x,
      y: y,
    });

    // Add word to processed set if not already there
    if (!processedWords.has(word)) {
      setProcessedWords((prev) => new Set([...prev, word]));
    }

    try {
      // Get the current page ID from the book's pages
      const currentPageData = book.pages.find((p) => p.number === currentPage);
      if (!currentPageData) {
        throw new Error("Current page not found");
      }

      // Use the correct backend API URL and include credentials + CSRF
      const { getCookie } = await import("./utils/csrf");
      const csrftoken = getCookie("csrftoken");
      const response = await fetch(`/api/word_click/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrftoken || "",
        },
        credentials: "include",
        body: JSON.stringify({
          page_id: currentPageData.id,
          word: word,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Word click response:", data); // Debug log

      setTranslations((prev) => ({
        ...prev,
        [word]: data.translation,
      }));

      setClickCounts((prev) => ({
        ...prev,
        [word]: data.click_count,
      }));
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleWordDoubleClick = (word) => {
    setSelectedWord(word);
    setIsWordPanelOpen(true);
    setIsBookPanelOpen(false); // Ensure book panel is closed
  };

  // Calculate tooltip position
  const getTooltipPosition = (event) => {
    if (!pageContentRef.current || !event) return { position: "bottom" };

    const rect = event.target.getBoundingClientRect();
    const pageRect = pageContentRef.current.getBoundingClientRect();

    // Check if there's enough space below
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const spaceRight = window.innerWidth - rect.right;
    const spaceLeft = rect.left;

    let position = "bottom";

    if (spaceBelow < 100 && spaceAbove > 100) {
      position = "top";
    } else if (spaceRight < 200 && spaceLeft > 200) {
      position = "left";
    } else if (spaceLeft < 200 && spaceRight > 200) {
      position = "right";
    }

    return { position };
  };

  // Get the appropriate class based on click count
  const getWordClass = (word) => {
    const count = clickCounts[word] || 0;
    if (count === 0) return "";
    if (count >= 5) return "clicked-5";
    return `clicked-${count}`;
  };

  if (isLoading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!book) return <div className="error">Book not found</div>;

  const progress = (currentPage / book.total_pages) * 100;
  const readingTime = Math.ceil(book.total_pages * 2); // Assuming 2 minutes per page

  return (
    <div className="book-detail">
      <div className="book-header">
        <h1>{book.title}</h1>
        <button className="info-toggle" onClick={openBookPanel}>
          <i className="fas fa-info-circle"></i>
        </button>
      </div>

      <div className="page-navigation top">
        <button
          className="nav-button prev"
          onClick={handlePrevPage}
          disabled={currentPage === 1}
        >
          Previous Page
        </button>
        <span className="page-info">
          Page {currentPage} of {book.pages.length}
        </span>
        <button
          className="nav-button next"
          onClick={handleNextPage}
          disabled={currentPage === book.pages.length}
        >
          Next Page
        </button>
      </div>

      <div className="page-content" ref={pageContentRef}>
        {pageContent.split(" ").map((word, index) => (
          <span
            key={index}
            className={`word ${getWordClass(word)}`}
            onClick={(e) => handleWordClick(word, e)}
            onDoubleClick={() => handleWordDoubleClick(word)}
          >
            {word}{" "}
          </span>
        ))}

        {/* Tooltip rendered outside the word spans */}
        {activeTooltip && translations[activeTooltip] && (
          <div
            className={`word-tooltip show ${tooltipPosition.position}`}
            ref={tooltipRef}
            style={{
              position: "absolute",
              left: `${tooltipPosition.x}px`,
              top: `${tooltipPosition.y}px`,
              width: translations[activeTooltip].length > 50 ? "300px" : "auto",
            }}
          >
            {translations[activeTooltip]}
          </div>
        )}
      </div>

      <div className="page-navigation bottom">
        <button
          className="nav-button prev"
          onClick={handlePrevPage}
          disabled={currentPage === 1}
        >
          Previous Page
        </button>
        <span className="page-info">
          Page {currentPage} of {book.pages.length}
        </span>
        <button
          className="nav-button next"
          onClick={handleNextPage}
          disabled={currentPage === book.pages.length}
        >
          Next Page
        </button>
      </div>

      <div className={`side-panel ${isBookPanelOpen ? "open" : ""}`}>
        <button className="close-panel" onClick={closeBookPanel}>
          <i className="fas fa-times"></i>
        </button>
        <div className="panel-content">
          <div className="panel-header">
            <h2>{book.title}</h2>
            <p className="author">{book.author}</p>
          </div>

          <div className="book-stats">
            <div className="stat-item">
              <i className="fas fa-book"></i>
              <div className="stat-info">
                <span className="stat-label">Total Pages</span>
                <span className="stat-value">{book.total_pages}</span>
              </div>
            </div>
            <div className="stat-item">
              <i className="fas fa-clock"></i>
              <div className="stat-info">
                <span className="stat-label">Reading Time</span>
                <span className="stat-value">{readingTime} minutes</span>
              </div>
            </div>
            <div className="stat-item">
              <i className="fas fa-chart-line"></i>
              <div className="stat-info">
                <span className="stat-label">Progress</span>
                <span className="stat-value">{Math.round(progress)}%</span>
              </div>
            </div>
          </div>

          <div className="book-details">
            <h3>About the Book</h3>
            <p>{book.description}</p>
          </div>

          {book.tags && book.tags.length > 0 && (
            <div className="book-tags">
              <h3>Tags</h3>
              <div className="tags-container">
                {book.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="panel-actions">
            {book.pages && book.pages.length > 0 ? (
              <Link
                to={`/book/${book.title
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")}/page/${currentPage}`}
                className="panel-read-button"
                onClick={closeBookPanel}
              >
                Continue Reading
              </Link>
            ) : (
              <button className="panel-read-button disabled" disabled>
                No pages available
              </button>
            )}
          </div>
        </div>
      </div>

      {isBookPanelOpen && (
        <div className="panel-overlay" onClick={closeBookPanel} />
      )}

      <div className={`side-panel ${isWordPanelOpen ? "open" : ""}`}>
        <button className="close-panel" onClick={closeWordPanel}>
          <i className="fas fa-times"></i>
        </button>
        <div className="panel-content">
          <div className="panel-header">
            <h2>{selectedWord}</h2>
          </div>

          <div className="word-stats">
            <div className="stat-item">
              <i className="fas fa-book"></i>
              <div className="stat-info">
                <span className="stat-label">Total Times Clicked</span>
                <span className="stat-value">{clickCounts[selectedWord]}</span>
              </div>
            </div>
            <div className="stat-item">
              <i className="fas fa-clock"></i>
              <div className="stat-info">
                <span className="stat-label">Translation</span>
                <span className="stat-value">{translations[selectedWord]}</span>
              </div>
            </div>
            <div className="stat-item">
              <i className="fas fa-chart-line"></i>
              <div className="stat-info">
                <span className="stat-label">Total Appearances</span>
                <span className="stat-value">{book.total_appearances}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isWordPanelOpen && (
        <div className="panel-overlay" onClick={closeWordPanel} />
      )}
    </div>
  );
}

export default BookDetail;

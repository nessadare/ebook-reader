import React, { useEffect, useState } from "react";
import "./MyProfile.css";

const MyProfile = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/user/profile/", {
          credentials: "include",
        });
        if (!res.ok) {
          // Try to parse JSON error body if present
          let body = "";
          try {
            const ct = res.headers.get("content-type") || "";
            if (ct.includes("application/json")) {
              const j = await res.json();
              body = JSON.stringify(j);
            } else {
              body = await res.text();
            }
          } catch (e) {
            body = "Unable to read response body";
          }
          throw new Error(
            `Failed to fetch profile: ${res.status} ${res.statusText} - ${body}`
          );
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message || "Error fetching profile");
      }
    };
    fetchProfile();
  }, []);

  if (error) return <div className="profile-container">Error: {error}</div>;
  if (!data) return <div className="profile-container">Loading...</div>;

  return (
    <div className="profile-container">
      <h1>My Profile</h1>
      <section className="profile-user">
        <h2>{data.user.username}</h2>
        <p>{data.user.email}</p>
      </section>

      <section className="profile-stats">
        <h3>Learning Stats</h3>
        <ul>
          <li>Total books available: {data.stats.total_books}</li>
          <li>
            Total translated words (global): {data.stats.total_translated_words}
          </li>
          <li>Total clicks (global): {data.stats.total_clicks}</li>
        </ul>

        <h4>Top translated words</h4>
        <ol>
          {data.stats.top_words.map((w, idx) => (
            <li key={idx}>
              <strong>{w.word}</strong> — {w.translation} (Clicks:{" "}
              {w.click_count}) — Book: {w.book}
            </li>
          ))}
        </ol>
      </section>

      <section className="profile-books">
        <h3>Books</h3>
        <div className="books-grid">
          {data.books.map((book) => (
            <div key={book.id} className="book-card">
              {book.cover_image_url ? (
                <img src={book.cover_image_url} alt={book.title} />
              ) : (
                <div className="book-placeholder">No cover</div>
              )}
              <div className="book-info">
                <h5>{book.title}</h5>
                <p>{book.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MyProfile;

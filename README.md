# Ebook Reader Website

This is a full-stack ebook reader web application built with Django and React. It allows users to read foreign language (currently French) books and translate individual words by clicking on them.  The application tracks translation history and visually indicates word translation frequency.

## Features

* User authentication (registration, login, logout)
* Curated library of French ebooks (PDF format initially)
* Word-by-word translation using Google Translate API
* Translation history tracking
* Visual indication of word translation frequency (underlining)
* Responsive design for mobile devices

## Technologies Used

* **Backend:** Django, Django REST Framework, PyPDF2, googletrans, MySQL (or your chosen database)
* **Frontend:** React, Axios, React Router, React-PDF (or other PDF rendering library)

## Getting Started

### Prerequisites

* Python 3.7+
* Node.js and npm (or yarn)

### Installation

1. Clone the repository: `git clone <repository_url>`
2. Navigate to the backend directory: `cd backend`
3. Create and activate a virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate  # Linux/macOS
   .venv\Scripts\activate  # Windows
4. Install backend dependencies: pip install -r requirements.txt (create a requirements.txt file listing your Django packages)
5. Navigate to the frontend directory: cd ../frontend
6. Install frontend dependencies: npm install
7. Create .env file in backend directory and add necessary environment variables.
8. Run migrations: python manage.py makemigrations && python manage.py migrate
9. Create a superuser: python manage.py createsuperuser

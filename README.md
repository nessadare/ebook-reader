# E-Book Reader

A modern web application for reading and managing e-books with interactive features like word translations and progress tracking.

## Features

- 📚 Clean, modern interface for reading e-books
- 🎨 Beautiful card gallery for browsing books
- 🔍 Word-level translation support
- 📊 Reading progress tracking
- 📱 Responsive design for all devices
- 🌙 Dark mode interface
- 🔄 Real-time word click tracking
- 📝 Book metadata and statistics

## Tech Stack

### Frontend
- React.js
- CSS3 with modern features
- Font Awesome icons
- Responsive design

### Backend
- Django
- Django REST Framework
- SQLite database
- Custom API endpoints

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend/ebook_reader
   ```

2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```bash
   python manage.py migrate
   ```

5. Start the development server:
   ```bash
   python manage.py runserver
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## Project Structure

```
ebook-reader/
├── backend/
│   └── ebook_reader/
│       ├── main/              # Main Django app
│       │   ├── models.py      # Database models
│       │   ├── views.py       # API views
│       │   └── urls.py        # URL routing
│       └── manage.py
└── frontend/
    ├── src/
    │   ├── components/        # React components
    │   ├── App.js            # Main app component
    │   └── index.js          # Entry point
    └── public/               # Static files
```

## API Endpoints

- `GET /api/books/` - List all books
- `GET /api/books/<id>/` - Get book details
- `GET /api/books/<id>/pages/` - Get book pages
- `POST /api/word_click/` - Track word clicks

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

# TeamPulse — Team Availability Tracker
## 🚀 Live Demo

[Click here to view TeamPulse](https://team-pulse-fdga.onrender.com)

A colourful, modern and responsive full-stack web application to track team member availability in real time.

## Features

- Interactive team member cards
- Online and offline availability indicators
- One-click status updates
- Live availability statistics
- Search by member name
- Availability filtering
- Light and dark mode
- Responsive mobile-friendly design
- SQLite database persistence
- Server-side validation

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML | Website structure |
| CSS | Colourful responsive design |
| JavaScript | Frontend interactivity |
| Python | Backend logic |
| Flask | REST API |
| SQLite | Database |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /members | Retrieve all team members |
| PATCH | /members/&lt;id&gt; | Update member availability |

## Project Structure

```text
team_availability_tracker/
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
├── static/
│   ├── style.css
│   └── script.js
└── templates/
    └── index.html
```

## How to Run

### 1. Create a virtual environment

```bash
python -m venv .venv
```

### 2. Activate the environment (Windows PowerShell)

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the application

```bash
python app.py
```

### 5. Open in browser

http://127.0.0.1:5000

## Screenshots

### Dashboard

![TeamPulse Dashboard](screenshots/dashboard.png)


## Future Improvements

- User authentication
- Team management
- Custom profile pictures
- Shared cloud database
- Automatic availability updates

---

Made with ❤️ using Flask and SQLite.
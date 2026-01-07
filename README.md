# Mini HTTP Server

## About the Project
A lightweight multi-threaded HTTP web server built with Python demonstrating core OS concepts including:
- Client-server model (socket programming)
- File access and I/O operations
- Multi-threading for concurrent client handling
- Request logging with timestamps (also viewable in-browser)

## Live Logs
- Visit the home page and click "View Monitoring Logs" to see server logs in real time.
- Logs are also returned as JSON at `http://localhost:8080/api/logs`.

## Screenshots

### Home Page
![Home Page](www/images/Home.png)

### Live Monitoring Logs
![Live Monitoring](www/images/LiveMonitoring.png)

## Project by
Muhammad Adeel

## How the Project Works
The server listens on port 8080 and serves static files (HTML, CSS, images) from the `www/` directory. Each client connection is handled in a separate thread, allowing multiple users to access the server simultaneously. The server logs all incoming requests with timestamps and handles basic HTTP GET requests.

## How to Execute

1. 
   python server.py

2. **Open in browser:**
   - Navigate to: `http://localhost:8080`
   - Or: `http://127.0.0.1:8080`

3. **Available pages:**
   - Home: `http://localhost:8080/index.html`
   - About: `http://localhost:8080/about.html`

## Expected Terminal Output
```
[2026-01-04 12:00:00] Server running on http://0.0.0.0:8080
[2026-01-04 12:00:00] Serving files from: d:\mini_http_server\Mini_http_server_osProject\www
[2026-01-04 12:00:00] Waiting for connections...
[2026-01-04 12:00:05] Incoming request:
[2026-01-04 12:00:05]   From      : 127.0.0.1:54321
[2026-01-04 12:00:05]   Request   : GET /index.html HTTP/1.1
[2026-01-04 12:00:05]   Header    : Host: localhost:8080
[2026-01-04 12:00:05] Started thread Thread-1 for ('127.0.0.1', 54321)
```

Press `Ctrl+C` to stop the server.

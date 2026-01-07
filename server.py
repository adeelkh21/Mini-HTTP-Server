# server.py
# Mini HTTP Web Server with Browser-Accessible UI
# OS Concepts: file access, client-server model, threading

import socket
import threading
import os
import json
from datetime import datetime
import mimetypes
from collections import deque

HOST = "0.0.0.0"      # Server address (server side of client-server model)
PORT = 8080           # Port number to listen on
DOC_ROOT = os.path.join(os.path.dirname(__file__), "www")
BUFFER_SIZE = 8192

# Store logs in memory (thread-safe with lock)
LOG_STORAGE = deque(maxlen=100)  # Keep last 100 logs
LOG_LOCK = threading.Lock()


def log(message: str) -> None:
    """Print a timestamped log message and store it."""
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_entry = f"[{now}] {message}"
    print(log_entry)
    
    # Store in memory for API access
    with LOG_LOCK:
        LOG_STORAGE.append({
            "timestamp": now,
            "message": message
        })


def build_http_response(status_code: int, status_text: str,
                        headers: dict, body: bytes) -> bytes:
    """Build a raw HTTP response (status line + headers + body)."""
    response_lines = [f"HTTP/1.1 {status_code} {status_text}"]

    default_headers = {
        "Server": "MiniPythonHTTPServer",
        "Content-Length": str(len(body)),
        "Connection": "close",
    }

    all_headers = {**default_headers, **headers}

    for k, v in all_headers.items():
        response_lines.append(f"{k}: {v}")

    response_lines.append("")  # blank line between headers and body
    header_bytes = ("\r\n".join(response_lines) + "\r\n").encode("utf-8")
    return header_bytes + body


def guess_content_type(path: str) -> str:
    """Guess MIME type based on file extension (for HTML, CSS, images)."""
    mime_type, _ = mimetypes.guess_type(path)
    if mime_type is None:
        mime_type = "application/octet-stream"
    return mime_type


def safe_join(base: str, *paths: str) -> str:
    """
    Join path components to DOC_ROOT safely, preventing directory traversal.
    """
    final_path = os.path.normpath(os.path.join(base, *paths))
    if not final_path.startswith(os.path.abspath(base)):
        raise ValueError("Attempted directory traversal.")
    return final_path


def handle_client(client_socket: socket.socket, client_address):
    """
    Handle ONE client connection.
    THREADING: this function runs in a separate thread for each client.
    """
    try:
        request_data = client_socket.recv(BUFFER_SIZE)

        if not request_data:
            client_socket.close()
            return

        # Decode the raw HTTP request
        try:
            request_text = request_data.decode("iso-8859-1")
        except UnicodeDecodeError:
            request_text = request_data.decode("utf-8", errors="replace")

        request_lines = request_text.split("\r\n")
        if len(request_lines) == 0 or request_lines[0].strip() == "":
            client_socket.close()
            return

        request_line = request_lines[0]
        parts = request_line.split()
        if len(parts) < 3:
            client_socket.close()
            return

        method, path, version = parts[0], parts[1], parts[2]

        # ====== LOG OF INCOMING REQUEST (as required) ======
        log("Incoming request:")
        log(f"  From      : {client_address[0]}:{client_address[1]}")
        log(f"  Request   : {request_line}")
        # (Optional) log first few headers
        for header_line in request_lines[1:6]:
            if header_line == "":
                break
            log(f"  Header    : {header_line}")
        # ===================================================

        # Only GET supported
        if method != "GET":
            body = b"<h1>405 Method Not Allowed</h1>"
            response = build_http_response(
                405, "Method Not Allowed",
                {"Content-Type": "text/html; charset=utf-8"},
                body
            )
            client_socket.sendall(response)
            return

        # API Endpoint: /api/logs - Return recent logs as JSON
        if path == "/api/logs":
            with LOG_LOCK:
                logs_list = list(LOG_STORAGE)
            
            json_data = json.dumps({
                "success": True,
                "logs": logs_list,
                "count": len(logs_list)
            })
            body = json_data.encode("utf-8")
            response = build_http_response(
                200, "OK",
                {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*"
                },
                body
            )
            client_socket.sendall(response)
            return

        # Default path -> index.html
        if path == "/":
            path = "/index.html"

        # Remove query params
        if "?" in path:
            path, _ = path.split("?", 1)

        try:
            # ===== FILE ACCESS STARTS HERE =====
            file_path = safe_join(DOC_ROOT, path.lstrip("/"))
        except ValueError:
            body = b"<h1>403 Forbidden</h1>"
            response = build_http_response(
                403, "Forbidden",
                {"Content-Type": "text/html; charset=utf-8"},
                body
            )
            client_socket.sendall(response)
            return

        if os.path.isdir(file_path):
            file_path = os.path.join(file_path, "index.html")

        if not os.path.exists(file_path):
            # 404 Not Found
            body = b"""
                <html>
                    <head><title>404 Not Found</title></head>
                    <body>
                        <h1>404 Not Found</h1>
                        <p>The requested resource was not found on this server.</p>
                    </body>
                </html>
            """
            response = build_http_response(
                404, "Not Found",
                {"Content-Type": "text/html; charset=utf-8"},
                body
            )
            client_socket.sendall(response)
            return

        # Actual FILE ACCESS (reading HTML/CSS/image from disk)
        with open(file_path, "rb") as f:
            body = f.read()
        # ===== FILE ACCESS ENDS HERE =====

        content_type = guess_content_type(file_path)

        response = build_http_response(
            200, "OK",
            {"Content-Type": content_type},
            body
        )
        client_socket.sendall(response)

    except Exception as e:
        log(f"Error while handling client {client_address}: {e}")
        try:
            body = b"<h1>500 Internal Server Error</h1>"
            response = build_http_response(
                500, "Internal Server Error",
                {"Content-Type": "text/html; charset=utf-8"},
                body
            )
            client_socket.sendall(response)
        except Exception:
            pass
    finally:
        client_socket.close()


def start_server():
    """
    Start the HTTP SERVER.
    CLIENT-SERVER MODEL:
        - This code is the SERVER.
        - The web browser (Chrome, Firefox, etc.) is the CLIENT.
    """
    if not os.path.isdir(DOC_ROOT):
        os.makedirs(DOC_ROOT, exist_ok=True)

    # Create TCP socket (server side)
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server_socket:
        server_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        server_socket.bind((HOST, PORT))
        server_socket.listen(5)

        log(f"Server running on http://{HOST}:{PORT}")
        log(f"Serving files from: {DOC_ROOT}")
        log("Waiting for connections...")

        while True:
            # Accept client connection (client-server interaction)
            client_socket, client_address = server_socket.accept()

            # THREADING: create a new thread for each connection
            client_thread = threading.Thread(
                target=handle_client,
                args=(client_socket, client_address),
                daemon=True
            )
            client_thread.start()

            # Extra log to show that multiple clients are possible
            log(f"Started thread {client_thread.name} for {client_address}")


if __name__ == "__main__":
    try:
        start_server()
    except KeyboardInterrupt:
        log("Server shutting down.")

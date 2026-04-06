# Simple URL Metadata Fetcher

A backend service built with Node.js and Express that takes a URL and extracts metadata like title, description, image, and favicon.

## 🚀 Features

-   **Title Detection**: Extracts from `<title>`, `og:title`, or `twitter:title`.
-   **Description Detection**: Extracts from `<meta name="description">`, `og:description`, or `twitter:description`.
-   **Image & Favicon Recovery**: Extracts social sharing images and site icons, converting relative paths to absolute URLs.
-   **Author & Site Name**: Captures additional metadata if available.
-   **Robust Headers**: Uses a custom User-Agent to handle sites that block simple scrapers.

## ⚙️ How it Works (Scraping & Parsing Logic)

The core logic of the fetcher follows a structured approach:

1.  **Request Handling**: The server listens for a `GET` request on the `/fetch` endpoint with a `url` query parameter.
2.  **Validation**: It validates the incoming string to ensure it's a properly formatted URL using the built-in `URL` class.
3.  **HTTP Request**: It makes an asynchronous `GET` request to the target URL using `axios`.
    -   *Custom Headers*: Includes a browser-like `User-Agent` to avoid being blocked by anti-bot measures.
    -   *Timeout*: A 10-second timeout ensures the server doesn't hang on slow responses.
4.  **Parsing**: The HTML response is passed to `cheerio`, which allows for jQuery-like DOM manipulation and selection in a server environment.
5.  **Metadata Extraction**:
    -   **Priority Selection**: It uses a fallback mechanism. For example, it first checks for the standard `<title>` tag, then falls back to Open Graph (`og:title`), then Twitter cards.
    -   **Normalization**: A utility function `toAbsoluteUrl` converts relative URLs (like `/favicon.ico`) into absolute URLs by combining them with the original base URL.
6.  **Response**: The final parsed metadata is returned as a JSON object.

## 📦 Getting Started

### Prerequisites

-   Node.js (v14 or higher)
-   npm

### Installation

1.  Current project is already initialized.
2.  Start the server:
    ```bash
    node server.js
    ```

### Usage

**Request:**
`GET http://localhost:3000/fetch?url=https://github.com`

**Response:**
```json
{
  "title": "GitHub: Let’s build from here · GitHub",
  "description": "GitHub is where over 100 million developers shape the future of software, together...",
  "image": "https://github.githubassets.com/images/modules/open_graph/github-logo.png",
  "favicon": "https://github.githubassets.com/favicons/favicon.svg",
  "author": null,
  "siteName": "GitHub",
  "url": "https://github.com/"
}
```

## 🛠️ Built With

-   [Express](https://expressjs.com/) - Web framework
-   [Axios](https://github.com/axios/axios) - Promise based HTTP client
-   [Cheerio](https://cheerio.js.org/) - Parsing and DOM manipulation

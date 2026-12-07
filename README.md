# Smart Document Assistance

An AI-powered full-stack document management and analysis web application that lets users upload PDF documents, extract text automatically, search across files, and track document analytics through a clean, responsive dashboard.

---

## Features

- **Document Upload & Management:** Upload, view, search, download, and delete PDF documents from a centralized workspace.
- **AI-Powered Text Extraction & Insights:** Leverages Google Gemini Flash models to process uploaded documents and extract structured text.
- **Interactive Analytics Dashboard:** Visualizes document counts and file-type breakdowns with clean charts and smooth UI transitions.
- **Authentication & Protected Routes:** Secure user registration, login, and session handling.
- **Containerized Setup:** Includes Docker Compose configuration for streamlined local development and deployment.

---

## Tech Stack

### Frontend
- **Framework:** Next.js (App Router), React, TypeScript
- **Styling & Animations:** Tailwind CSS, Framer Motion, Lucide Icons
- **HTTP Client:** Axios

### Backend & Infrastructure
- **Runtime & API:** Node.js, Express.js
- **AI Integration:** Google Gemini API (Gemini Flash)
- **Containerization:** Docker & Docker Compose

---

## Project Structure

```text
smart-document-assistance/
├── backend/              # API server, document processing, and Gemini integration
├── frontend/             # Next.js TypeScript client application
├── docker-compose.yml    # Multi-container orchestration
└── .gitignore

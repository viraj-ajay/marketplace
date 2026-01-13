#Nexus Marketplace: Full-Stack E-Commerce Solution

Nexus Marketplace is a high-performance, enterprise-grade e-commerce platform built to demonstrate a modern software development lifecycle (SDLC). It features a decoupled architecture with a **FastAPI** backend, a **React** frontend, and a **PostgreSQL** data layer, fully containerized with **Docker**.

**[[Live Demo Link](https://marketplace-gmjkxv0j9-viraj-ajays-projects.vercel.app/)]**

---

## Key Features

* **Secure Authentication:** State-less identity management using **JSON Web Tokens (JWT)** and Role-Based Access Control (RBAC).
* **Payment Integration:** End-to-end checkout flow using the **Stripe API**, including secure payment intents and server-side webhook validation.
* **Dynamic Cart System:** Real-time state management using **React Context API** and Hooks for a seamless "Add-to-Cart" experience.
* **Automated DevOps:** Fully containerized environment with **Docker Compose** and a **GitHub Actions CI/CD** pipeline for automated testing.
* **Advanced Search:** Efficient product querying and filtering optimized through **SQLAlchemy** and database indexing.

---

## Tech Stack

### Backend

* **Framework:** FastAPI (Python 3.11+)
* **Database:** PostgreSQL (Neon)
* **ORM:** SQLAlchemy with Alembic Migrations
* **Security:** JWT, Passlib (Bcrypt)

### Frontend

* **Library:** React.js (Hooks & Context API)
* **Styling:** Tailwind CSS
* **HTTP Client:** Axios

### DevOps & Infrastructure

* **Containerization:** Docker & Docker Compose
* **Deployment:** Vercel (Frontend), Render (Backend)
* **CI/CD:** GitHub Actions

---

## 📂 Project Structure

```text
├── backend/            # FastAPI source code & Alembic migrations
├── frontend/           # React application (Tailwind CSS)
├── database/           # SQL schema & initial data seeds
├── .github/workflows/  # CI/CD pipeline configuration
└── docker-compose.yml  # Multi-container orchestration

```

---

## Getting Started

### Prerequisites

* [Docker Desktop](https://www.docker.com/products/docker-desktop/)
* Stripe API Test Keys

### Installation & Local Run

1. **Clone the repository:**
```bash
git clone https://github.com/viraj-ajaykumar/nexus-marketplace.git
cd nexus-marketplace

```


2. **Configure environment variables:**
Create a `.env` file in the `backend/` directory using the provided `.env.example`.
3. **Launch with Docker:**
```bash
docker-compose up --build

```


4. **Access the application:**
* Frontend: `http://localhost:3000`
* Interactive API Docs: `http://localhost:8000/docs`



---

## 📈 Engineering Highlights

* **Asynchronous Processing:** Leveraged FastAPI’s `async` capabilities to handle concurrent database requests, reducing latency.
* **Data Integrity:** Implemented **Alembic** to manage database schema evolution, ensuring safe migrations in production.
* **Scalability:** Designed the backend to be stateless, allowing for easy horizontal scaling via container orchestration.

---

### Author

**Viraj Ajaykumar**
[LinkedIn](https://www.google.com/search?q=https://linkedin.com/in/viraj-ajaykumar) | [Portfolio](https://www.google.com/search?q=https://virajajaykumar.com)

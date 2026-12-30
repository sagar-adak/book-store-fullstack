# Book Store

A full-stack e-commerce application built with React, Node.js, Express, and MongoDB. The system implements book discovery, customer authentication, cart management, order processing, Razorpay payment integration, and catalog-grounded recommendations using Google Gemini.

The project focuses on server-side payment verification, transactional database operations, authenticated customer workflows, and practical integration of generative AI into an e-commerce application.

[Live Application](https://book-store-fullstack-gamma.vercel.app/)

> **Implemented:** customer authentication, catalog management, favourites, cart management, Cash on Delivery, Razorpay payments, transactional order processing, administrative order management, and LLM-powered book recommendations.

## System Overview

The application is organized into the following functional modules:

| Module | Responsibility |
|---|---|
| Authentication | Customer registration, password hashing, and JWT-based authentication |
| Catalog | Book discovery, product details, and administrative catalog management |
| Cart | Customer-specific cart management |
| Favourites | Persistent customer book collections |
| Order Management | Order creation, purchase history, and fulfillment status |
| Payment | Razorpay order creation, signature verification, and payment confirmation |
| Recommendation | Natural-language book recommendations using Google Gemini |
| Administration | Catalog management and customer order processing |

The backend is implemented as a modular Express application, with separate routes, database models, and external service integrations.

## Architecture

```mermaid
flowchart TD
    A[Customer / Administrator] --> B[React Application]
    B --> C[Express REST API]
    C --> D[Application Modules]
    D --> E[Authentication Middleware]
    D --> F[(MongoDB)]
    D --> G[Razorpay]
    D --> H[Google Gemini]
```

The frontend manages application state and user interactions, while the backend handles business logic, authentication, database operations, payment verification, and external API communication.

The application follows a client-server architecture with independently deployed frontend and backend components.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| State Management | Redux Toolkit |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Payment Processing | Razorpay |
| Generative AI | Google Gemini API |
| API Communication | Axios, REST |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Payment Processing

The application supports Cash on Delivery and Razorpay-based online payments.

Online payment processing is handled through a server-side verification workflow rather than relying solely on the client-side checkout response.

```mermaid
sequenceDiagram
    participant C as Customer
    participant F as Frontend
    participant B as Backend
    participant R as Razorpay
    participant D as MongoDB

    C->>F: Initiate checkout
    F->>B: Create payment order
    B->>D: Retrieve cart and book prices
    B->>R: Create Razorpay order
    R-->>B: Return order details
    B-->>F: Initialize checkout
    F->>R: Complete payment
    R-->>F: Payment response
    F->>B: Submit payment verification
    B->>B: Validate payment signature
    B->>R: Verify payment details
    B->>D: Execute database transaction
    B-->>F: Confirm order
```

The payment implementation includes:

- Server-side calculation of payable amounts.
- HMAC SHA-256 payment signature verification.
- Timing-safe signature comparison.
- Verification of payment amount, currency, order identity, and capture status.
- Transactional persistence of payment and order records.
- Handling of repeated verification requests for previously recorded payments.

Payment webhook processing and automated reconciliation remain future improvements.

## Order Lifecycle

Orders are associated with authenticated customers and stored independently of the shopping cart.

The application supports the following fulfillment states:

```mermaid
flowchart LR
    A[Order Placed] --> B[Out for Delivery]
    B --> C[Delivered]
    A --> D[Cancelled]
    B --> D
```

The diagram represents the intended fulfillment workflow. The current implementation validates supported status values but does not enforce every state transition.

MongoDB transactions are used during checkout to maintain consistency between order creation, customer order references, payment records where applicable, and cart updates.

### Cash on Delivery

The backend retrieves the authenticated customer's cart, validates book prices, creates order records, updates customer order references, and clears the cart within a database transaction.

### Online Payment

Online orders are created after successful server-side payment verification. Payment records are associated with the corresponding customer orders.

## Generative AI Integration

The recommendation module integrates Google Gemini with the existing MongoDB book catalog.

Rather than generating recommendations without application context, the backend retrieves available book information and supplies it to the language model alongside the customer's natural-language request.

```mermaid
flowchart TD
    A[Customer Query] --> B[Recommendation API]
    B --> C[Retrieve Book Catalog]
    C --> D[Construct Contextual Prompt]
    D --> E[Google Gemini]
    E --> F[Generated Recommendation]
    F --> G[Customer Interface]
```

The recommendation context includes:

- Book titles
- Authors
- Descriptions
- Prices
- Languages

This implementation demonstrates LLM API integration, contextual prompt construction, database-grounded generation, backend orchestration of external AI services, and integration of generated responses into a React application.

The current implementation uses catalog-grounded prompting rather than vector-based retrieval or a separately trained recommendation model. Generated recommendations are not yet validated against individual catalog identifiers.

## Data Model

| Entity | Responsibility |
|---|---|
| User | Account information, role, cart, favourites, and order references |
| Book | Catalog information, pricing, description, and language |
| Order | Customer purchases, recorded prices, and fulfillment status |
| Payment | Payment identifiers, transaction amount, and payment status |

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ PAYMENT : initiates
    ORDER }o--|| BOOK : references
    PAYMENT o|--o{ ORDER : covers
```

MongoDB references are used to associate customer accounts, books, orders, and payment records.

## Engineering Decisions

| Decision | Rationale |
|---|---|
| Server-side price calculation | Avoid trusting client-provided payment amounts |
| Payment signature verification | Validate the authenticity of checkout responses |
| Timing-safe signature comparison | Reduce timing-related signature comparison risks |
| Database transactions | Reduce inconsistent order and payment records |
| Password hashing | Avoid storing plaintext passwords |
| JWT authentication | Authenticate protected API requests |
| Domain-specific API routes | Separate application responsibilities |
| Catalog-grounded AI prompting | Provide the language model with available product information |
| Separate frontend and backend deployments | Allow independent application deployment |

## API Reference

### Authentication and Catalog

| Method | Endpoint | Responsibility |
|---|---|---|
| POST | `/api/v1/Sing-up` | Customer registration |
| POST | `/api/v1/Sing-in` | Customer authentication |
| GET | `/api/v1/get-user-information` | Authenticated customer profile |
| GET | `/api/v1/get-all-books` | Retrieve book catalog |
| GET | `/api/v1/get-recently-books` | Retrieve recently added books |
| GET | `/api/v1/get-book-by-id/:id` | Retrieve book details |

### Cart and Order Management

| Method | Endpoint | Responsibility |
|---|---|---|
| PUT | `/api/v1/add-to-cart` | Add a book to the cart |
| PUT | `/api/v1/get-user-cart` | Retrieve customer cart |
| PUT | `/api/v1/remove-from-cart/:bookid` | Remove a book from the cart |
| GET | `/api/v1/get-Favourites-Book` | Retrieve customer favourites |
| POST | `/api/v1/place-order` | Place a Cash on Delivery order |
| GET | `/api/v1/get-order-history` | Retrieve customer order history |
| GET | `/api/v1/get-all-orders` | Retrieve administrative order list |
| PUT | `/api/v1/update-order-status/:orderId` | Update fulfillment status |

### Payment and Recommendation

| Method | Endpoint | Responsibility |
|---|---|---|
| POST | `/api/payment/create-order` | Create Razorpay payment order |
| POST | `/api/payment/verify-payment` | Verify payment and create associated orders |
| POST | `/api/ai/recommend` | Generate catalog-grounded book recommendations |

Protected endpoints require a valid JWT through the Authorization header.

```http
Authorization: Bearer <access_token>
```

The endpoint names reflect the current implementation, including legacy naming conventions.

### Recommendation Request

```bash
curl -X POST http://localhost:1000/api/ai/recommend \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Recommend an English book under 500 rupees"}'
```

The API retrieves catalog information and returns a generated recommendation based on the supplied request.

## Quick Start

Node.js, npm, and a transaction-capable MongoDB deployment are required. Google Gemini and Razorpay API credentials are required for their respective integrations.

Clone the repository:

```bash
git clone https://github.com/sagar-adak/book-store-fullstack.git
cd book-store-fullstack
```

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

Open a separate terminal from the repository root:

```bash
cd frontend
npm install
npm run dev
```

### Local Services

| Service | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:1000 |
| REST API | http://localhost:1000/api/v1 |
| Recommendation API | http://localhost:1000/api/ai/recommend |

### Environment Configuration

Create a `.env` file inside the backend directory.

```dotenv
PORT=1000
URI=<mongodb_connection_string>
GEMINI_API_KEY=<gemini_api_key>
GEMINI_MODEL=<supported_model_id>
RAZORPAY_KEY_ID=<razorpay_test_key_id>
RAZORPAY_KEY_SECRET=<razorpay_test_key_secret>
```

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| URI | MongoDB connection string |
| GEMINI_API_KEY | Google Gemini authentication |
| GEMINI_MODEL | Gemini model configuration |
| RAZORPAY_KEY_ID | Razorpay API key identifier |
| RAZORPAY_KEY_SECRET | Server-side Razorpay authentication |

Service credentials must not be committed to version control.

Use Razorpay test credentials during local payment development.

MongoDB transactions require a compatible replica set or MongoDB Atlas deployment.

Some frontend components currently reference the deployed backend directly. These references must be updated before running the entire application against a local backend.

### Production Build

From the frontend directory:

```bash
npm run build
```

## Repository Structure

```text
book-store-fullstack/
├── backend/
│   ├── conn/
│   ├── models/
│   │   ├── book.js
│   │   ├── order.js
│   │   ├── payment.js
│   │   └── user.js
│   ├── routes/
│   │   ├── ai.js
│   │   ├── book.js
│   │   ├── cart.js
│   │   ├── favourites.js
│   │   ├── order.js
│   │   ├── payment.js
│   │   ├── user.js
│   │   └── userAuth.js
│   ├── services/
│   │   ├── gemini.js
│   │   └── razorpay.js
│   ├── app.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── componens/
│   │   ├── pages/
│   │   ├── Store/
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

## Source Documentation

| Module | Implementation |
|---|---|
| Application entry point | [app.js](backend/app.js) |
| Database connection | [conn.js](backend/conn/conn.js) |
| Authentication middleware | [userAuth.js](backend/routes/userAuth.js) |
| Customer authentication | [user.js](backend/routes/user.js) |
| Catalog management | [book.js](backend/routes/book.js) |
| Cart management | [cart.js](backend/routes/cart.js) |
| Favourites management | [favourites.js](backend/routes/favourites.js) |
| Order processing | [order.js](backend/routes/order.js) |
| Payment verification | [payment.js](backend/routes/payment.js) |
| Razorpay integration | [razorpay.js](backend/services/razorpay.js) |
| Recommendation API | [ai.js](backend/routes/ai.js) |
| Gemini integration | [gemini.js](backend/services/gemini.js) |
| Frontend application | [App.jsx](frontend/src/App.jsx) |

## Deployment

The frontend and backend are deployed independently.

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

```mermaid
flowchart LR
    A[Client Browser] --> B[Vercel]
    B --> C[Render]
    C --> D[(MongoDB Atlas)]
    C --> E[Razorpay API]
    C --> F[Google Gemini API]
```

External service credentials are configured through backend environment variables.

- [Frontend Application](https://book-store-fullstack-gamma.vercel.app/)
- [Backend Service](https://book-store-fullstack-1-0vro.onrender.com/)

## Implementation Status

| Capability | Status |
|---|---|
| Customer authentication | Implemented |
| Password hashing | Implemented |
| Catalog management | Implemented |
| Cart and favourites | Implemented |
| Cash on Delivery | Implemented |
| Razorpay integration | Implemented |
| Payment signature verification | Implemented |
| Transactional order processing | Implemented |
| AI-powered recommendations | Implemented |
| Administrative order management | Implemented |
| Authorization hardening | Planned |
| Payment webhook reconciliation | Planned |
| Automated integration testing | Planned |
| Continuous integration | Planned |
| Containerized development | Planned |

## Current Limitations

The application demonstrates the core workflows of an AI-integrated e-commerce system. The following areas require further engineering work:

- Centralized server-side authorization for administrative operations.
- Environment-based JWT secret management.
- Removal of authentication token logging from the frontend.
- Consistent environment-driven API configuration.
- Payment webhook processing and reconciliation.
- Automated integration and failure-recovery testing.
- Validation of generated AI recommendations against catalog identifiers.

The current implementation has not undergone a formal security audit or production load testing.

## Engineering Roadmap

The following phases outline planned improvements to the application's security, reliability, maintainability, and operational readiness.

| Phase | Engineering Focus | Status |
|---|---|---|
| P1 | Authentication security and authorization hardening | Planned |
| P2 | Centralized request validation and error handling | Planned |
| P3 | Payment webhooks, reconciliation, and failure recovery | Planned |
| P4 | Automated API and integration testing | Planned |
| P5 | Docker-based development and CI/CD pipelines | Planned |
| P6 | Structured AI responses and catalog validation | Planned |
| P7 | Rate limiting, structured logging, and operational monitoring | Planned |

The current implementation delivers the core e-commerce workflows. The roadmap tracks future engineering improvements toward production readiness.

## Author

**Sagar Adak**

[GitHub](https://github.com/sagar-adak)

# Life Insurance Management System

A full-stack web application designed to manage customers, insurance policies, and claims through a centralized dashboard.

This project was developed as a personal learning project to practice full-stack application development, REST API integration, database management, and CRUD operations.

## Features

### Dashboard
- View total customers, policies, and claims.
- Monitor active insurance policies.
- Display statistics based on database records.

### Customer Management
- View customer records.
- Add new customers.
- Edit customer information.
- Delete customer records.
- Search customers by name, email, or phone number.

### Policy Management
- View insurance policies and associated customers.
- Create, update, and delete policies.
- Search policies by policy number, customer name, or policy type.
- Filter policies by status.

### Claim Management
- View claims and their associated policies and customers.
- Create, update, and delete claims.
- Search claims by claim number, policy number, or customer.
- Filter claims by status.

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Customer Management
![Customers](screenshots/customers.png)

### Policy Management
![Policies](screenshots/policies.png)

### Claim Management
![Claims](screenshots/claims.png)

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Frontend framework |
| TypeScript | Frontend programming language |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| ASP.NET Core Web API (.NET 8) | Backend framework |
| C# | Backend programming language |
| Entity Framework Core | ORM |
| MySQL | Database |
| XAMPP | Local database environment |
| Swagger | API documentation and testing |
| Git & GitHub | Version control |

## Project Structure

```text
LifeInsuranceSystem/
├── backend/
│   ├── Controllers/
│   ├── DTOs/
│   ├── Data/
│   ├── Models/
│   ├── Program.cs
│   └── backend.csproj
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── customers/
│   │   │   ├── policies/
│   │   │   ├── claims/
│   │   │   └── page.tsx
│   │   ├── components/
│   │   ├── lib/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
└── .gitignore
```

## Database Design

The application uses MySQL with three main entities:

- **Customers:** Stores customer information such as name, email, phone number, and address.
- **Policies:** Stores insurance policy details, including policy number, type, premium, status, and coverage dates.
- **Claims:** Stores claim information, including claim number, claim amount, description, status, and claim date.

### Entity Relationships

- One customer can have multiple insurance policies.
- One insurance policy can have multiple claims.

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- .NET 8 SDK
- XAMPP
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/nyhx17/LifeInsuranceSystem.git
cd LifeInsuranceSystem
```

### 2. Set Up the Database

1. Start Apache and MySQL from XAMPP.
2. Open phpMyAdmin at `http://localhost/phpmyadmin`.
3. Create a database named `life_insurance_db`.
4. Create the `customers`, `policies`, and `claims` tables with the required columns and foreign key relationships.

### 3. Configure the Backend

Create `backend/appsettings.Development.json` and configure your local MySQL connection:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=life_insurance_db;User=root;Password="
  }
}
```

Adjust the database credentials if your local MySQL configuration is different.

Run the backend:

```bash
cd backend
dotnet restore
dotnet run
```

Backend API:

`http://localhost:5165`

Swagger documentation:

`http://localhost:5165/swagger/index.html`

### 4. Configure and Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

`http://localhost:3000`

Make sure the backend and MySQL server are running while using the application.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/Customers` | Get all customers |
| GET | `/api/Customers/{id}` | Get customer by ID |
| POST | `/api/Customers` | Create customer |
| PUT | `/api/Customers/{id}` | Update customer |
| DELETE | `/api/Customers/{id}` | Delete customer |
| GET | `/api/Policies` | Get all policies |
| POST | `/api/Policies` | Create policy |
| PUT | `/api/Policies/{id}` | Update policy |
| DELETE | `/api/Policies/{id}` | Delete policy |
| GET | `/api/Claims` | Get all claims |
| POST | `/api/Claims` | Create claim |
| PUT | `/api/Claims/{id}` | Update claim |
| DELETE | `/api/Claims/{id}` | Delete claim |

## Learning Outcomes

Through this project, I practiced:

- Building a full-stack application using Next.js and ASP.NET Core.
- Designing and implementing RESTful APIs.
- Connecting a backend application to a MySQL database using Entity Framework Core.
- Implementing CRUD operations across related database entities.
- Integrating frontend pages with backend API endpoints.
- Handling data validation, API errors, and database relationships.
- Using Git and GitHub for version control.

## Project Status

This project is a personal development project and is currently designed to run in a local development environment.

---

**Developed by Nicholas Lee**  
GitHub: [@nyhx17](https://github.com/nyhx17)

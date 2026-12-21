# \# Aqua Shine Car Wash — Full-Stack Booking \& Management System

# 

# A full-stack car wash booking and management application designed for Aqua Shine Car Wash, Kochi, Kerala. The application provides a customer-facing booking website, a seven-step booking process, WhatsApp booking confirmation and an administrative dashboard for managing business operations.

# 

# \## Project Overview

# 

# Aqua Shine Car Wash simplifies the vehicle cleaning appointment process by allowing customers to select their vehicle type, choose services, check available time slots and create bookings online.

# 

# The administrative dashboard allows administrators to manage bookings, service pricing, business hours, availability and booking statuses.

# 

# This project demonstrates full-stack application development, REST API integration, relational database management, business logic validation and software quality assurance.

# 

# \## Key Features

# 

# \### Customer Website

# 

# \- Modern and responsive user interface

# \- Seven-step online booking process

# \- Multiple vehicle categories

# \- Car wash service selection

# \- Dynamic service pricing

# \- Available date and time slot selection

# \- Customer information collection

# \- Booking confirmation page

# \- Unique booking reference

# \- WhatsApp booking message generation

# \- Server-side booking validation

# 

# \### Admin Dashboard

# 

# \- Secure administrator authentication

# \- Dashboard statistics

# \- Booking management

# \- Booking search and filtering

# \- Booking status management

# \- Service and price management

# \- Business hours configuration

# \- Working day configuration

# \- Holiday and unavailable date management

# \- Break time configuration

# \- WhatsApp number configuration

# \- Revenue overview

# 

# \### Booking Management

# 

# \- Server-side availability calculation

# \- Double-booking prevention using database locking

# \- Dynamic pricing based on vehicle type

# \- Past date validation

# \- Maximum advance booking period of 60 days

# \- Non-working day validation

# \- Configurable simultaneous booking capacity

# \- Pending, Confirmed, Completed and Cancelled booking statuses

# 

# \## Technology Stack

# 

# | Category | Technology |

# |---|---|

# | Frontend | React |

# | Programming Language | TypeScript |

# | Styling | Tailwind CSS |

# | Frontend Build Tool | Vite |

# | Backend | Spring Boot 3 |

# | Backend Language | Java 17+ |

# | Database | MySQL 8 |

# | ORM | Spring Data JPA, Hibernate |

# | Security | Spring Security |

# | Password Hashing | BCrypt |

# | API Architecture | REST API |

# | Build Management | Maven, npm |

# | Version Control | Git |

# | Source Code Hosting | GitHub |

# | External Integration | WhatsApp |

# 

# \## Project Structure

# 

# ```

# aqua-shine-car-wash/

# ├── frontend/

# │   ├── src/

# │   │   ├── components/

# │   │   ├── lib/

# │   │   ├── pages/

# │   │   ├── App.tsx

# │   │   ├── main.tsx

# │   │   └── types.ts

# │   ├── package.json

# │   └── vite.config.ts

# ├── backend/

# │   ├── src/main/java/

# │   │   └── com/aquashine/booking/

# │   │       ├── config/

# │   │       ├── domain/

# │   │       ├── dto/

# │   │       ├── exception/

# │   │       ├── repository/

# │   │       ├── service/

# │   │       └── web/

# │   ├── src/main/resources/

# │   │   └── application.properties

# │   └── pom.xml

# ├── database/

# │   └── create\_database.sql

# ├── .gitignore

# └── README.md

# ```

# 

# \## System Architecture

# 

# ```

# Customer / Administrator

# &#x20;          |

# &#x20;          v

# React + TypeScript Frontend

# &#x20;          |

# &#x20;          | REST API / HTTP

# &#x20;          v

# Spring Boot Backend

# &#x20;          |

# &#x20;          v

# Service and Business Logic

# &#x20;          |

# &#x20;          v

# Spring Data JPA / Hibernate

# &#x20;          |

# &#x20;          v

# MySQL Database

# ```

# 

# \## Prerequisites

# 

# Install the following tools before running the application.

# 

# | Tool | Required Version | Download |

# |---|---|---|

# | Java JDK | 17 or newer | https://adoptium.net |

# | Maven | 3.9+ | https://maven.apache.org/download.cgi |

# | Node.js | 20 or newer | https://nodejs.org |

# | MySQL Server | 8.0+ | https://dev.mysql.com/downloads/installer/ |

# | Git | Recent version | https://git-scm.com |

# 

# Verify the installations:

# 

# ```bash

# java -version

# mvn -version

# node -v

# npm -v

# git --version

# ```

# 

# \## Installation and Setup

# 

# \### 1. Clone the Repository

# 

# ```bash

# git clone https://github.com/akhineshks/aqua-shine-car-wash.git

# cd aqua-shine-car-wash

# ```

# 

# Repository access is required if the repository is private.

# 

# \### 2. Configure the MySQL Database

# 

# Open MySQL Workbench or the MySQL command-line client using an account with the required administrative privileges.

# 

# Open:

# 

# ```

# database/create\_database.sql

# ```

# 

# Replace the password placeholder with a strong, unique password before executing the script.

# 

# The script creates:

# 

# \- Database: `aqua\_shine`

# \- Database user: `aqua\_app`

# 

# The database user receives privileges limited to the application database.

# 

# Do not commit your actual database password to Git.

# 

# \### 3. Configure Environment Variables

# 

# Sensitive configuration values are supplied through environment variables.

# 

# \#### Windows Command Prompt

# 

# ```cmd

# set "DB\_USERNAME=aqua\_app"

# set "DB\_PASSWORD=REPLACE\_WITH\_YOUR\_DATABASE\_PASSWORD"

# set "DB\_URL=jdbc:mysql://localhost:3306/aqua\_shine?useSSL=false\&allowPublicKeyRetrieval=true\&serverTimezone=Asia/Kolkata\&characterEncoding=utf8"

# 

# set "ADMIN\_USERNAME=admin"

# set "ADMIN\_PASSWORD=REPLACE\_WITH\_YOUR\_STRONG\_PASSWORD"

# ```

# 

# \#### Windows PowerShell

# 

# ```powershell

# $env:DB\_USERNAME = "aqua\_app"

# $env:DB\_PASSWORD = "REPLACE\_WITH\_YOUR\_DATABASE\_PASSWORD"

# $env:DB\_URL = "jdbc:mysql://localhost:3306/aqua\_shine?useSSL=false\&allowPublicKeyRetrieval=true\&serverTimezone=Asia/Kolkata\&characterEncoding=utf8"

# 

# $env:ADMIN\_USERNAME = "admin"

# $env:ADMIN\_PASSWORD = "REPLACE\_WITH\_YOUR\_STRONG\_PASSWORD"

# ```

# 

# Important:

# 

# \- Use a strong and unique database password.

# \- The administrator password must contain at least 12 characters.

# \- Administrator environment variables are used to create the initial administrator account when no administrator exists.

# \- Run the backend from the same terminal in which the environment variables were configured.

# \- The example database connection settings are intended for local development.

# \- Never commit actual credentials or environment files to GitHub.

# 

# \### 4. Start the Backend

# 

# From the project root:

# 

# ```bash

# cd backend

# mvn spring-boot:run

# ```

# 

# The backend runs at:

# 

# ```

# http://localhost:8080

# ```

# 

# On the initial startup, the application creates the required database tables, default business settings and starter services.

# 

# Verify the backend API:

# 

# ```bash

# curl.exe http://localhost:8080/api/services

# ```

# 

# \### 5. Start the Frontend

# 

# Open a new terminal from the project root.

# 

# ```bash

# cd frontend

# npm install

# npm run dev

# ```

# 

# The frontend runs at:

# 

# ```

# http://localhost:5173

# ```

# 

# The Vite development server forwards API requests to the backend.

# 

# \### Application URLs

# 

# | Application | URL |

# |---|---|

# | Customer Website | http://localhost:5173 |

# | Admin Login | http://localhost:5173/admin |

# | Backend Server | http://localhost:8080 |

# | Services API | http://localhost:8080/api/services |

# 

# \## Production Build

# 

# \### Frontend

# 

# ```bash

# cd frontend

# npm install

# npm run build

# ```

# 

# The production frontend bundle is generated in:

# 

# ```

# frontend/dist/

# ```

# 

# \### Backend

# 

# ```bash

# cd backend

# mvn clean package

# ```

# 

# The backend build output is generated in:

# 

# ```

# backend/target/

# ```

# 

# Production build verification and public deployment remain separate from local development verification.

# 

# \## Database Design

# 

# The application uses a relational MySQL database.

# 

# | Table | Purpose |

# |---|---|

# | admin\_users | Administrator accounts and password hashes |

# | bookings | Customer booking records |

# | business\_settings | Business configuration and availability rules |

# | customers | Customer information |

# | services | Car wash services and pricing |

# | unavailable\_dates | Holidays and unavailable booking dates |

# | vehicles | Vehicle information |

# 

# The database is managed through Spring Data JPA and Hibernate.

# 

# \## Booking Workflow

# 

# 1\. The customer opens the website.

# 2\. The customer selects the vehicle category and required service.

# 3\. The application retrieves available booking dates and time slots.

# 4\. The customer selects an available appointment.

# 5\. The customer provides the required contact and vehicle information.

# 6\. The backend validates the booking and calculates the final price.

# 7\. The booking is saved and a unique booking reference is generated.

# 8\. The customer can open WhatsApp with a pre-filled booking message.

# 9\. The administrator reviews the booking and manually updates its status.

# 

# The application does not automatically send WhatsApp messages or verify whether the customer has sent a message.

# 

# Bookings remain pending until confirmed by an administrator.

# 

# \## Dynamic Pricing

# 

# The application calculates service pricing on the backend using the selected service price and vehicle multiplier.

# 

# | Vehicle Type | Price Multiplier |

# |---|---|

# | Hatchback | 1.00 |

# | Sedan | 1.10 |

# | SUV | 1.25 |

# | Luxury | 1.50 |

# 

# The backend does not rely on the price supplied by the frontend.

# 

# This helps prevent client-side price manipulation.

# 

# \## Double-Booking Prevention

# 

# The booking system calculates available slots using:

# 

# \- Business opening and closing hours

# \- Service duration

# \- Configured slot duration

# \- Break times

# \- Working days

# \- Holidays

# \- Unavailable dates

# \- Existing bookings

# \- Maximum simultaneous booking capacity

# 

# Booking operations use database locking on the business settings row to reduce concurrency-related booking conflicts.

# 

# The server validates availability again before saving a booking.

# 

# \## REST API Documentation

# 

# \### Public APIs

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/services` | Retrieve active services and prices |

# | GET | `/api/booking-options` | Retrieve booking configuration |

# | GET | `/api/availability` | Retrieve available appointment slots |

# | POST | `/api/bookings` | Create a customer booking |

# 

# Example availability request:

# 

# ```

# GET /api/availability?date=YYYY-MM-DD\&serviceId=1

# ```

# 

# \### Administrator APIs

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | GET | `/api/admin/me` | Verify administrator authentication |

# | GET | `/api/admin/dashboard` | Retrieve dashboard statistics |

# | GET | `/api/admin/bookings` | Retrieve and filter bookings |

# | PATCH | `/api/admin/bookings/{id}/status` | Update booking status |

# | GET | `/api/admin/services` | Retrieve services |

# | PUT | `/api/admin/services/{id}` | Update service details |

# | GET | `/api/admin/settings` | Retrieve business settings |

# | PUT | `/api/admin/settings` | Update business settings |

# | GET | `/api/admin/unavailable-dates` | Retrieve unavailable dates |

# | POST | `/api/admin/unavailable-dates` | Add an unavailable date |

# | DELETE | `/api/admin/unavailable-dates/{id}` | Remove an unavailable date |

# 

# Administrator endpoints require authentication.

# 

# \## Security Implementation

# 

# The application incorporates the following security measures:

# 

# \- Spring Security authentication

# \- HTTP Basic authentication for administrator API requests

# \- BCrypt password hashing with a cost factor of 12

# \- Environment variable-based credential configuration

# \- Minimum administrator password length validation

# \- Protected administrator API endpoints

# \- Server-side booking validation

# \- Server-side price calculation

# \- Database-level concurrency control

# \- Git exclusion rules for sensitive configuration files and generated dependencies

# 

# Administrator authentication information is stored in browser sessionStorage for the current session.

# 

# HTTPS is required before exposing administrator authentication over a public network.

# 

# Additional production security improvements, including login rate limiting and improved authentication session management, are recommended.

# 

# \## Software Testing and Quality Assurance

# 

# The project provides practical opportunities to apply software testing principles to a full-stack application.

# 

# \### Testing Areas

# 

# \- Functional testing

# \- Smoke testing

# \- Regression testing

# \- User interface testing

# \- Responsive design testing

# \- Positive and negative testing

# \- Boundary value analysis

# \- Form validation testing

# \- REST API testing

# \- Database testing

# \- Authentication testing

# \- Authorization testing

# \- End-to-end booking workflow testing

# \- Business logic validation

# \- Error handling verification

# 

# \### Functional Test Scenarios

# 

# | Test ID | Test Scenario | Expected Result |

# |---|---|---|

# | TC-001 | Open the homepage | Homepage loads successfully |

# | TC-002 | Navigate to the services page | Available services are displayed |

# | TC-003 | Select a vehicle type | Vehicle selection is accepted |

# | TC-004 | Select a car wash service | Service details and pricing are displayed |

# | TC-005 | Select a past booking date | Past date selection is rejected |

# | TC-006 | Select a date beyond 60 days | Invalid advance booking date is rejected |

# | TC-007 | Select an available time slot | Time slot can be selected |

# | TC-008 | Submit incomplete required information | Appropriate validation messages are displayed |

# | TC-009 | Submit valid booking information | Booking is created successfully |

# | TC-010 | Complete the booking workflow | Unique booking reference is displayed |

# | TC-011 | Open WhatsApp confirmation | WhatsApp opens with pre-filled booking details |

# | TC-012 | Login with valid administrator credentials | Administrator dashboard opens |

# | TC-013 | Login with invalid credentials | Authentication is rejected |

# | TC-014 | Access protected APIs without authentication | Unauthorized access is rejected |

# | TC-015 | Update a booking status | Booking status is updated successfully |

# | TC-016 | Cancel an existing booking | Booking capacity becomes available again |

# | TC-017 | Update a service price | Updated pricing appears on the customer website |

# | TC-018 | Add an unavailable date | Bookings are prevented on that date |

# | TC-019 | Exceed simultaneous booking capacity | Additional booking is rejected |

# | TC-020 | Modify pricing through the client request | Server-calculated pricing is used |

# 

# These are documented test scenarios, not a claim that every scenario has been executed or passed.

# 

# \### API Testing Scope

# 

# The REST APIs can be tested using Postman or equivalent API testing tools.

# 

# Recommended verification includes:

# 

# \- HTTP request methods

# \- HTTP response status codes

# \- Request and response bodies

# \- Required field validation

# \- Invalid input handling

# \- Authentication and authorization

# \- Booking availability

# \- Duplicate booking prevention

# \- Server-side pricing

# \- API error responses

# 

# \### Database Verification

# 

# SQL queries can be used to verify booking records, customer information, service pricing and booking status updates.

# 

# Example:

# 

# ```sql

# SELECT booking\_code, status, price

# FROM aqua\_shine.bookings;

# ```

# 

# Additional verification areas include:

# 

# \- Data insertion accuracy

# \- Data integrity

# \- Booking status consistency

# \- Customer and vehicle relationships

# \- Service price updates

# \- Booking availability consistency

# 

# Use test data rather than real customer information when performing database verification.

# 

# \## Local Verification Status

# 

# The Spring Boot backend and React frontend have been successfully launched in a local Windows 11 environment with MySQL connectivity.

# 

# | Component | Status |

# |---|---|

# | Frontend startup | Verified locally |

# | Backend startup | Verified locally |

# | MySQL connectivity | Verified locally |

# | Git repository | Configured |

# | GitHub source code upload | Completed |

# | Comprehensive test execution report | Pending documentation |

# | Automated test suite | Not implemented |

# | Production build verification | Pending |

# | Public deployment | Pending |

# 

# \## Project Screenshots

# 

# Screenshots will be added to demonstrate:

# 

# \- Customer homepage

# \- Services page

# \- Vehicle selection

# \- Seven-step booking workflow

# \- Booking confirmation page

# \- Administrator login

# \- Administrator dashboard

# \- Booking management

# \- Service and pricing management

# 

# Only demonstration data should be used in publicly shared screenshots.

# 

# \## Configuration Before Going Live

# 

# The following placeholder content must be replaced before production deployment.

# 

# | Configuration | Location |

# |---|---|

# | Business WhatsApp number | Admin dashboard settings |

# | Service prices | Admin dashboard services |

# | Business address and contact information | Frontend components and homepage |

# | Customer reviews | Frontend content configuration |

# | Promotional offers | Frontend content configuration |

# | Service and vehicle images | Frontend public images directory |

# | Administrator credentials | Secure environment configuration |

# 

# Use only images and customer reviews for which appropriate permissions have been obtained.

# 

# \## Changing the Administrator Password

# 

# The initial administrator account is created only when the administrator table is empty.

# 

# Changing the `ADMIN\_PASSWORD` environment variable alone does not update an existing administrator account.

# 

# For a disposable local development database, an authorized database administrator can remove the existing test administrator account, configure a new password through environment variables and restart the backend.

# 

# Do not delete production administrator accounts without an appropriate backup and recovery procedure.

# 

# A dedicated secure password-change feature is planned as a future improvement.

# 

# \## Known Limitations

# 

# \- The application is currently configured for local development.

# \- Public production deployment has not been completed.

# \- Automated unit and integration tests are not yet implemented.

# \- Administrator authentication currently uses HTTP Basic authentication.

# \- Login rate limiting is not implemented.

# \- Online payment integration is not available.

# \- WhatsApp messages require manual customer interaction.

# \- Booking confirmation requires manual administrator approval.

# \- Production security and performance testing remain pending.

# 

# \## Future Enhancements

# 

# \- Automated unit testing with JUnit

# \- Integration testing with Spring Boot Test

# \- API automation using Postman and Newman

# \- UI automation using Selenium or Playwright

# \- Performance testing using Apache JMeter

# \- Improved administrator authentication

# \- Login rate limiting

# \- Secure password management

# \- Customer account management

# \- Online payment integration

# \- Automated booking notifications

# \- Advanced reporting and analytics

# \- Cloud deployment

# \- CI/CD integration using GitHub Actions

# 

# \## Developer

# 

# \*\*Akhinesh K S\*\*

# 

# Software Test Engineer | BCA Graduate

# 

# Interested in software quality assurance, manual testing, API testing, database testing, automation testing and full-stack application development.

# 

# \- GitHub: https://github.com/akhineshks

# \- Portfolio: https://akhineshks.github.io/

# 

# \## Project Purpose

# 

# This project was developed as a practical full-stack application to demonstrate application development, database integration, REST API implementation, business logic validation and software testing concepts.

# 

# It serves as a portfolio project for demonstrating technical knowledge and practical software quality assurance skills.

# 

# \## Disclaimer

# 

# This project is intended for educational, demonstration and portfolio purposes. Production deployment requires additional security configuration, testing, infrastructure setup and verification.

# 

# \---

# 

# \*\*Aqua Shine Car Wash — Full-Stack Booking \& Management System\*\*

# 

# Developed by Akhinesh K S.


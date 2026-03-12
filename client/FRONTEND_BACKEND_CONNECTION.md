# Frontend-Backend Connection Guide

This document outlines how the frontend connects to the backend API.

## API Base URL

The API base URL is configured in `client/src/services/api.js`:
- Default: `http://localhost:8080/api/v1`
- Can be overridden with environment variable: `VITE_API_BASE_URL`

## Authentication

### Login
- **Endpoint**: `POST /api/v1/auth/login`
- **Body**: `{ email: string, password: string }`
- **Response**: `{ accessToken, refreshToken, user }`
- **Storage**: Tokens stored in localStorage

### Register
- **Endpoint**: `POST /api/v1/auth/register`
- **Body**: `{ username, email, password, phone, dateOfBirth }`
- **Response**: User data (may require OTP verification)

### Logout
- **Endpoint**: `POST /api/v1/auth/logout`
- **Body**: `{ refreshToken }`

## Services

All API calls are organized into service modules:

### Auth Service (`services/authService.js`)
- `login(credentials)` - Login user
- `register(userData)` - Register new user
- `logout()` - Logout user
- `verifyOtp(userId, otp)` - Verify OTP
- `getCurrentUser()` - Get current user from localStorage
- `isAuthenticated()` - Check if user is authenticated

### Yacht Service (`services/yachtService.js`)
- `getAllYachts(params)` - Get all yachts (public)
- `getYachtById(id)` - Get yacht by ID (public)
- `createYacht(yachtData)` - Create yacht (admin)
- `updateYacht(id, yachtData)` - Update yacht (admin)
- `updateYachtStatus(id, status)` - Update yacht status (admin)
- `deleteYacht(id)` - Delete yacht (admin)

### Booking Service (`services/bookingService.js`)
- `createBooking(bookingData)` - Create booking (authenticated)
- `getMyBookings()` - Get user's bookings (authenticated)
- `cancelBooking(bookingId)` - Cancel booking (authenticated)
- `getAllBookings()` - Get all bookings (admin)
- `updateBookingStatus(bookingId, status)` - Update booking status (admin)

### Payment Service (`services/paymentService.js`)
- `pay(paymentData)` - Process payment (authenticated)
- `getMyPayments()` - Get user's payments (authenticated)
- `getPaymentByBooking(bookingId)` - Get payment for booking (authenticated)
- `getAllPayments()` - Get all payments (admin)
- `refundPayment(paymentId, reason)` - Refund payment (admin)
- `confirmPayment(paymentId)` - Confirm payment (system/admin)
- `failPayment(paymentId)` - Fail payment (system/admin)

### Contact Service (`services/contactService.js`)
- `createContact(contactData)` - Create contact message (public/authenticated)
- `getMyContacts()` - Get user's contacts (authenticated)
- `getAllContacts()` - Get all contacts (admin)
- `getContactById(contactId)` - Get contact by ID (admin/owner)
- `updateContactStatus(contactId, status)` - Update contact status (admin)
- `respondToContact(contactId, responseData)` - Respond to contact (admin)
- `deleteContact(contactId)` - Delete contact (admin)

### User Service (`services/userService.js`)
- `getMe()` - Get current user profile (authenticated)
- `updateMe(userData)` - Update current user profile (authenticated)
- `getAllUsers()` - Get all users (admin)
- `getUserById(userId)` - Get user by ID (admin)
- `updateUserRole(userId, role)` - Update user role (admin)

## Connected Pages

### Public Pages
- ✅ **Login** (`/login`) - Connected to `/api/v1/auth/login`
- ✅ **SignUp** (`/signup`) - Connected to `/api/v1/auth/register`
- ✅ **Fleet** (`/fleet`) - Connected to `/api/v1/yachts`
- ✅ **YachtDetails** (`/fleet/:slug`) - Connected to `/api/v1/yachts/:id` and `/api/v1/bookings`
- ✅ **Contact** (`/contact`) - Connected to `/api/v1/contacts`

### Admin Pages
- ✅ **Bookings** (`/dashboard/bookings`) - Connected to `/api/v1/bookings/all`
- ✅ **Payments** (`/dashboard/payments`) - Connected to `/api/v1/payments`
- ⚠️ **Yachts** (`/dashboard/yachts`) - Structure ready, needs API integration
- ⚠️ **Dashboard** (`/dashboard`) - Needs statistics aggregation from API
- ⚠️ **Messages** (`/dashboard/messages`) - Connected to `/api/v1/contacts` (admin view)
- ⚠️ **Customers** (`/dashboard/customers`) - Can use `/api/v1/users` (admin)

## Environment Variables

Create a `.env` file in the `client` directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Error Handling

All API calls use axios interceptors to:
- Add Authorization header with JWT token
- Handle token refresh automatically
- Redirect to login on 401 errors
- Display error messages to users

## Authentication Context

The `AuthContext` provides:
- `user` - Current user object
- `login(credentials)` - Login function
- `register(userData)` - Register function
- `logout()` - Logout function
- `isAuthenticated` - Boolean indicating auth status
- `loading` - Boolean indicating loading state

Usage:
```jsx
import { useAuth } from '../contexts/AuthContext';

const MyComponent = () => {
  const { user, login, logout, isAuthenticated } = useAuth();
  // ...
};
```

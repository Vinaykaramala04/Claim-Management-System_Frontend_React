# Claims Management System - Frontend

A modern React TypeScript application for managing insurance and expense claims.

## 🚀 Features

- **Authentication & Authorization** - JWT-based login system
- **Claims Management** - Create, view, and track claims
- **Approval Workflow** - Multi-level approval process
- **Document Management** - Upload and manage claim documents
- **Real-time Notifications** - In-app notifications and alerts
- **Dashboard & Analytics** - Comprehensive reporting and insights
- **Responsive Design** - Mobile-friendly interface

## 🛠️ Tech Stack

- **React 18** with TypeScript
- **Redux Toolkit** for state management
- **React Router v6** for navigation
- **Ant Design** for UI components
- **Tailwind CSS** for styling
- **Axios** for API calls
- **React Hook Form** for form handling
- **Vite** for build tooling

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Page components
├── store/              # Redux store and slices
├── services/           # API services
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
├── constants/          # App constants and configurations
├── utils/              # Utility functions
└── styles/             # Global styles
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on `https://localhost:7001`

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd Claims_Management_System_Frontend
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=https://localhost:7001/api
VITE_APP_NAME=Claims Management System
```

### API Integration

The frontend is configured to work with the Claims Management API backend. Make sure the backend is running on the configured URL.

## 📱 Pages & Features

### Authentication
- **Login** - JWT-based authentication
- **Protected Routes** - Route guards for authenticated users

### Dashboard
- **Statistics Cards** - Key metrics and KPIs
- **Recent Claims** - Latest claim activities
- **Quick Actions** - Shortcuts to common tasks

### Claims Management
- **Claims List** - View all claims with filtering and sorting
- **Create Claim** - Submit new expense claims
- **Claim Details** - Detailed view with comments and documents
- **My Claims** - Personal claims tracking

### Approvals
- **Pending Approvals** - Claims awaiting approval
- **Approval History** - Past approval decisions

### Notifications
- **Notification Center** - In-app notifications
- **Real-time Updates** - Live notification updates

## 🎨 UI/UX Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Dark/Light Theme** - Theme switching capability
- **Loading States** - Smooth loading indicators
- **Error Handling** - User-friendly error messages
- **Form Validation** - Client-side validation with helpful messages

## 🔒 Security Features

- **JWT Token Management** - Automatic token refresh
- **Route Protection** - Authentication guards
- **API Error Handling** - Proper error responses
- **Input Validation** - XSS protection

## 📊 State Management

The application uses Redux Toolkit for state management with the following slices:

- **authSlice** - Authentication state
- **claimsSlice** - Claims data and operations
- **approvalsSlice** - Approval workflows
- **notificationsSlice** - Notification management
- **dashboardSlice** - Dashboard data

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## 🏗️ Build & Deployment

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Development Guidelines

### Code Style
- Use TypeScript for type safety
- Follow React best practices
- Use functional components with hooks
- Implement proper error boundaries

### Component Structure
- Keep components small and focused
- Use custom hooks for business logic
- Implement proper prop types
- Follow naming conventions

### State Management
- Use Redux for global state
- Keep local state for component-specific data
- Implement proper async actions
- Handle loading and error states

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.
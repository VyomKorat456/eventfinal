# AdminEvent - Admin Panel

This is the admin panel for the Event Management System, built with React + Vite + Tailwind CSS.

## Features

- **Dashboard Overview**: Complete overview of events, users, revenue, and statistics
- **User Management**: Manage all registered users and their activities
- **Event Management**: Create, edit, and manage all events
- **Payment Management**: Track and manage all payment transactions
- **Ticket Release**: Manage ticket types and availability for events

## Technology Stack

- **React 19.1.0**: Latest React with modern features
- **Vite 7.0.4**: Fast build tool and development server
- **Tailwind CSS 4.1.11**: Utility-first CSS framework
- **React Router DOM 6.23.1**: Client-side routing

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Navigate to the AdminEvent directory:
   ```bash
   cd AdminEvent
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
AdminEvent/
├── public/                 # Static assets
├── src/
│   ├── components/        # React components
│   │   └── Dashboard.jsx  # Main dashboard component
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── tailwind.css      # Tailwind CSS styles
├── index.html            # HTML template
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
└── eslint.config.js      # ESLint configuration
```

## Features Overview

### Dashboard Sections

1. **Overview**: Statistics cards, recent events, and recent users
2. **Manage Users**: User table with edit/delete actions
3. **Manage Events**: Event table with full CRUD operations
4. **Manage Payments**: Payment tracking and approval system
5. **Ticket Release**: Ticket management and availability tracking

### Design Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Theme**: Consistent black, white, and gray color scheme
- **Hover Effects**: Smooth transitions and interactive elements
- **Modern UI**: Clean, professional admin interface
- **Accessibility**: Proper contrast ratios and keyboard navigation

## Customization

The admin panel uses a consistent color scheme:
- **Primary**: Black (#000000) and White (#FFFFFF)
- **Secondary**: Various shades of Gray
- **Accent**: Blue for interactive elements
- **Status Colors**: Green (success), Red (danger), Yellow (warning)

## Demo Access

The admin panel includes a simple demo access system. Click "Access Admin Dashboard" to enter the admin interface.

## Contributing

This is part of the Event Management System miniproject. The admin panel is designed to work alongside the UserEvent panel for a complete event management solution.

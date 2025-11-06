# DairyLink - Milk Supply Chain Management System

A comprehensive web application for managing milk collection and processing across Cooperative Societies (CS), Bulk Milk Coolers (BMCs), and Processing Units (PU).

## Features

### Role-Based Access Control
- **Cooperative Societies (CS)**: Track milk collection, manage entries, and view daily trends
- **Bulk Milk Coolers (BMC)**: Process CS entries, monitor density, and manage quality control
- **Processing Units (PU)**: Perform quality analysis, track fat distribution, and oversee the entire supply chain

### Dashboard Capabilities

#### CS Dashboard
- Enter milk collection data (slot, quantity, cans, truck details)
- View today's entries by default
- Search history by date, month, or slot
- Visualize daily quantity trends with bar charts
- Full CRUD access to own entries

#### BMC Dashboard
- View all linked CS entries
- Enter processing data (density, in/out times, truck details)
- Filter by slot, date, and CS
- Track milk quantity vs density trends
- Access to CS data with edit rights for BMC fields only

#### PU Dashboard
- Comprehensive quality analysis entry
- Track fat percentage, SNF percentage, and fat categories
- View all BMCs and linked CSs
- Advanced filtering (date, month, BMC, CS, slot, fat category)
- Sort by quantity, density, or fat percentage
- Visualize fat distribution and quality trends
- Complete oversight of the supply chain

### Security Features
- Email/password authentication via Supabase
- Row Level Security (RLS) policies
- Role-based data access restrictions
- Secure session management

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Authentication**: Supabase Auth
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   The `.env` file is already configured with Supabase credentials.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Database Schema

### Users Table
Stores user profiles and role information with links to BMCs and PUs.

### CS Entries Table
Records milk collection data from cooperative societies including quantity, cans, and truck details.

### BMC Entries Table
Tracks processing at bulk milk coolers with density measurements and quantity data.

### PU Entries Table
Contains quality analysis results including fat percentage, SNF, and categorization.

## User Roles

1. **Cooperative Society (CS)**
   - Registers with linked BMC
   - Creates milk collection entries
   - Views own data only

2. **Bulk Milk Cooler (BMC)**
   - Registers with linked PU
   - Views linked CS data
   - Creates processing entries
   - Edits own BMC fields

3. **Processing Unit (PU)**
   - Registers independently
   - Views all BMCs and CSs
   - Creates quality analysis entries
   - Has full oversight capabilities

## Key Features

- Real-time data synchronization
- Interactive charts and visualizations
- Advanced filtering and sorting
- Responsive design for all devices
- Secure authentication and authorization
- Data integrity with RLS policies

## Future Enhancements

- AI-based predictions for milk quality
- Geo-location tracking for trucks
- Route optimization via Google Maps
- Mobile app support
- Real-time notifications and alerts
- Export functionality for reports

## License

MIT License
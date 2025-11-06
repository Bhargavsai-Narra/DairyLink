# DairyLink Setup Guide

## Quick Start

Your DairyLink application is now ready to use! The database has been configured and all necessary tables have been created.

## What's Been Set Up

### 1. Database Schema
The following tables have been created in your Supabase database:
- **users** - Stores user profiles and role information
- **cs_entries** - Milk collection entries from Cooperative Societies
- **bmc_entries** - Processing entries from Bulk Milk Coolers
- **pu_entries** - Quality analysis entries from Processing Units

### 2. Authentication System
- Email/password authentication using Supabase
- Role-based access control (CS, BMC, PU)
- Secure session management

### 3. Security (Row Level Security)
All tables have RLS policies configured to ensure:
- Users can only access data they're authorized to see
- CS users can only view/edit their own entries
- BMC users can view linked CS data
- PU users have oversight of all data

## First Steps

### 1. Create Your First User

To get started, you'll need to create users for each role:

1. **Create a Processing Unit (PU)** first
   - Go to `/register`
   - Select "Processing Unit" as role
   - Fill in the required information
   - Submit registration

2. **Create a Bulk Milk Cooler (BMC)**
   - Register as "Bulk Milk Cooler"
   - Link to the PU you just created
   - Complete registration

3. **Create a Cooperative Society (CS)**
   - Register as "Cooperative Society"
   - Link to the BMC you created
   - Complete registration

### 2. Start Using the Application

Once registered, you can:

**As a CS user:**
- Log in and go to your dashboard
- Create milk collection entries
- View your collection history
- Track daily quantity trends

**As a BMC user:**
- View all linked CS entries
- Create processing entries with density measurements
- Monitor milk quality
- Track collection vs density trends

**As a PU user:**
- View all BMCs and their linked CSs
- Create quality analysis entries
- Track fat distribution
- Monitor quality trends across the supply chain

## Environment Configuration

Your Supabase credentials are already configured in the `.env` file:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

**Important:** Never commit the `.env` file to version control. It's already added to `.gitignore`.

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run type checking
npm run typecheck

# Run linter
npm run lint
```

## Features Overview

### Data Entry
- **CS Dashboard**: Enter slot (Morning/Evening), quantity, cans, truck details
- **BMC Dashboard**: Record density, processing times, truck information
- **PU Dashboard**: Quality analysis with fat percentage, SNF, categorization

### Filtering & Sorting
- Filter by date, month, slot
- Filter by linked organizations (CS/BMC)
- Sort by quantity, density, fat percentage
- Advanced multi-criteria filtering

### Visualizations
- **CS**: Bar charts showing daily quantity trends
- **BMC**: Line charts comparing quantity vs density
- **PU**: Pie charts for fat distribution, line charts for quality trends

### Data Access
- **CS**: Full access to own entries only
- **BMC**: View CS data, edit BMC entries
- **PU**: View all data, edit PU entries only

## Troubleshooting

### Can't Log In
- Ensure you've registered an account first
- Check that your email and password are correct
- Verify your internet connection

### Data Not Showing
- Check your filters - you might be filtering out data
- Ensure you're linked to the correct organizations
- Verify entries were saved successfully

### Registration Issues
- For CS: Ensure a BMC exists before registering
- For BMC: Ensure a PU exists before registering
- Check all required fields are filled

## Support

For issues or questions:
1. Check this setup guide
2. Review the README.md file
3. Check the database schema in Supabase dashboard
4. Verify RLS policies are correctly applied

## Next Steps

Consider implementing:
- Export functionality for reports
- Email notifications for new entries
- Advanced analytics and predictions
- Mobile app integration
- Real-time collaboration features

Your DairyLink application is production-ready and can be deployed immediately!
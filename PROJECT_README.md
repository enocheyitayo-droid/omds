# Low Income Organizations - Real Estate Portal

A professional, elegant real estate web application designed to help Low Income Organizations showcase affordable housing listings across Canada.

## 🎯 Features

### Public-Facing Features
- **Landing Page**: Hero section with search bar, featured listings grid, and professional branding
- **15 Canadian Listings**: Pre-populated with real affordable housing options across major cities
- **Listing Details**: Full property information with image galleries, amenities, and contact CTAs
- **Availability Status**: Visual badges distinguishing "available" and "taken" properties
- **Contact Form**: Visitor inquiry form with admin notifications
- **AI Chatbot**: Floating widget providing instant answers about listings and services

### Admin Features
- **Hidden Admin Panel**: Accessible via 3 rapid clicks on the logo (no visible login)
- **Listing Management**: Create, edit, delete, and toggle availability for properties
- **Image Upload**: Support for both local file uploads and image URL links
- **Contact Submissions**: View all visitor inquiries and contact attempts
- **Real-time Notifications**: Admin receives alerts for every new contact submission

## 🚀 Quick Start

### Installation
```bash
cd low-income-realestate
pnpm install
```

### Development
```bash
pnpm dev
```
Server runs on `http://localhost:3000`

### Testing
```bash
pnpm test
```
All 13 tests verify core functionality including CRUD operations, validation, and security.

## 🔐 Admin Access

**Hidden Admin Panel**: Click the "Low Income Organizations" logo 3 times rapidly to unlock the admin panel. No visible login required.

Admin credentials are managed through the database. Contact your system administrator to be promoted to admin role.

## 📊 Database Schema

### Listings Table
- Address, City, Province, Postal Code
- Price (monthly rent), Bedrooms, Bathrooms, Square Footage
- Description, Availability (available/taken), Images (JSON array)

### Contact Submissions Table
- Name, Email, Message
- Timestamp, Status

## 🎨 Design System

- **Typography**: Poppins (headings), Inter (body)
- **Color Palette**: Professional teal-blue theme with accent orange
- **Responsive**: Mobile-first design, fully responsive across all devices
- **Animations**: Smooth transitions and hover effects

## 📱 Technology Stack

- **Frontend**: React 19, Tailwind CSS 4, shadcn/ui components
- **Backend**: Express 4, tRPC 11
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth
- **Testing**: Vitest

## 🔧 Key Procedures (tRPC)

### Listings
- `listings.list()` - Get all listings
- `listings.get(id)` - Get single listing
- `listings.create()` - Create new listing (admin only)
- `listings.update(id, data)` - Update listing (admin only)
- `listings.delete(id)` - Delete listing (admin only)

### Contact
- `contact.submit(name, email, message)` - Submit contact form
- `contact.listSubmissions()` - View submissions (admin only)

## 📝 Seeding Data

The project includes 15 pre-seeded Canadian listings. To re-seed:
```bash
node seed-db.mjs
```

## 🌐 Deployment

The application is ready for deployment on Manus platform. Click the "Publish" button in the Management UI after creating a checkpoint.

## 📞 Support

For issues or feature requests, contact the development team or submit through the contact form on the site.

---

**Built with ❤️ for Low Income Organizations**

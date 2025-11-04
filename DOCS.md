# Proposal Project: Sistem Booking Lapangan Mini Soccer

## 1. Ringkasan
Mengembangkan platform booking lapangan mini soccer dengan sistem "first-pay-first-served" menggunakan Next.js, Better Auth, dan Drizzle ORM dengan database MySQL.

## 2. Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Authentication**: Better Auth
- **Database**: MySQL
- **ORM**: Drizzle ORM
- **Styling**: Tailwind CSS
- **Cache**: Redis

## 3. Fitur Utama

### 3.1 Sistem Autentikasi
- **Admin**: Kelola lapangan, lihat semua booking, konfirmasi pembayaran manual
- **User**: Booking lapangan, upload bukti pembayaran, riwayat booking

### 3.2 Booking System
- Pilih lapangan tersedia
- Pilih tanggal dan jam
- Sistem real-time availability
- Konfirmasi booking dengan pembayaran manual

### 3.3 Manual Payment Confirmation
- User mengupload bukti pembayaran
- Admin memverifikasi dan mengkonfirmasi pembayaran
- Status booking berubah menjadi 'confirmed' setelah pembayaran diverifikasi
- Sistem "first-pay-first-served"
- Status booking pending sampai pembayaran
- Otomatis batalkan booking unpaid setelah timeout (15 menit)

## 4. Database Schema (Drizzle)

```sql
-- Users table
users:
- id (string, primary key)
- email (string, unique)
- name (string)
- role (enum: 'admin', 'client')
- phone (string, optional)
- created_at (timestamp)

-- Fields table  
fields:
- id (string, primary key)
- name (string)
- description (text)
- price_per_hour (integer)
- is_available (boolean)
- image_url (string)
- created_at (timestamp)

-- Bookings table
bookings:
- id (string, primary key)
- user_id (string, foreign key)
- field_id (string, foreign key)
- booking_date (date)
- start_time (time)
- end_time (time)
- total_price (integer)
- status (enum: 'pending', 'confirmed', 'cancelled', 'completed')
- payment_status (enum: 'pending', 'confirmed', 'rejected')
- payment_proof_url (string) -- untuk bukti pembayaran manual
- expires_at (datetime) -- waktu kedaluwarsa booking
- created_at (timestamp)

-- Payments table
payments:
- id (string, primary key)
- booking_id (string, foreign key)
- amount (integer)
- payment_method (enum: 'bank_transfer', 'e_wallet', 'cash')
- status (enum: 'pending', 'completed', 'failed', 'refunded')
- proof_url (string)
- verified_by (string, foreign key) -- admin yang memverifikasi
- verified_at (datetime)
- created_at (timestamp)
```

### 4.1 Database Indexes & Performance

**Primary Indexes:**
```sql
-- User performance indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Booking performance indexes
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_field_id ON bookings(field_id);
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);

-- Composite indexes for complex queries
CREATE INDEX idx_bookings_availability ON bookings(field_id, booking_date, start_time, end_time, status);
```

### 4.2 Database relationship 
```mermaid
erDiagram
    users {
        string id PK "Primary Key"
        string email UK "Unique"
        string name
        enum role "admin | client"
        string phone
        timestamp created_at
    }

    fields {
        string id PK "Primary Key"
        string name
        text description
        integer price_per_hour
        boolean is_available
        string image_url
        timestamp created_at
    }

    bookings {
        string id PK "Primary Key"
        string user_id FK "Foreign Key to users"
        string field_id FK "Foreign Key to fields"
        date booking_date
        time start_time
        time end_time
        integer total_price
        enum status "pending | confirmed | cancelled | completed"
        enum payment_status "pending | confirmed | rejected"
        string payment_proof_url
        datetime expires_at
        timestamp created_at
    }

    payments {
        string id PK "Primary Key"
        string booking_id FK "Foreign Key to bookings"
        integer amount
        enum payment_method "bank_transfer | e_wallet | cash"
        enum status "pending | completed | failed | refunded"
        string proof_url
        string verified_by FK "Foreign Key to users (admin)"
        datetime verified_at
        timestamp created_at
    }

    users ||--o{ bookings : "user membuat"
    fields ||--o{ bookings : "lapangan dibooking"
    bookings ||--o| payments : "memiliki pembayaran"
    users ||--o{ payments : "admin memverifikasi"
```
## 5. System Architecture Overview

```
Client Layer (Next.js Frontend) 
    ↓
API Gateway (Next.js API Routes + Authentication Middleware)
    ↓
Application Layer
    ├── Auth Service
    ├── Booking Service
    ├── Payment Service
    ├── Notification Service
    └── Field Management Service
    ↓
Data Layer
    ├── MySQL Database
    └── Redis Cache
```

## 6. Flowchart Sistem Booking

```mermaid
flowchart TD
    A[User Access] --> B{Login Status}
    B -->|Not Logged In| C[Login/Register]
    B -->|Logged In| D[Role Check]
    
    C --> D
    
    D -->|Client| E[Dashboard Client]
    D -->|Admin| F[Dashboard Admin]
    
    %% Client Flow
    E --> G[Lihat Lapangan Tersedia]
    G --> H[Pilih Lapangan & Jadwal]
    H --> I{Check Availability}
    
    I -->|Available| J[Create Booking Pending]
    I -->|Not Available| K[Tampilkan Error]
    J --> L[Upload Bukti Pembayaran]
    L --> M{Admin Verifikasi}
    
    M -->|Valid| N[Konfirmasi Booking]
    M -->|Tidak Valid| O[Reject Booking]
    
    N --> P[Booking Berhasil]
    O --> Q[Booking Dibatalkan]
    
    %% Timeout Flow
    R[Background Job] --> S{Check Expired Bookings}
    S -->|Expired| T[Auto Cancel Booking]
    S -->|Not Expired| R
    
    %% Admin Flow
    F --> U[Kelola Lapangan]
    F --> V[Lihat Semua Booking]
    F --> W[Konfirmasi Pembayaran Manual]
```

## 7. API Endpoints Structure

```typescript
// Auth routes
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout

// Booking routes
GET /api/fields - List lapangan tersedia
POST /api/bookings - Create booking
GET /api/bookings/my-bookings - Riwayat booking user
POST /api/bookings/:id/cancel - Batalkan booking

// Payment routes
POST /api/payments/:id/upload-proof - Upload bukti pembayaran
GET /api/payments/:id/status - Check status pembayaran

// Admin routes
GET /api/admin/fields - Kelola lapangan
GET /api/admin/bookings - Semua bookings
POST /api/admin/payments/:id/confirm - Konfirmasi pembayaran
POST /api/admin/payments/:id/reject - Tolak pembayaran
PUT /api/admin/bookings/:id/status - Update status booking
```

## 8. Key Business Logic

### 8.1 Availability Check
```typescript
async function checkAvailability(fieldId: string, date: Date, startTime: string, endTime: string) {
  const conflictingBookings = await db.query.bookings.findMany({
    where: and(
      eq(bookings.fieldId, fieldId),
      eq(bookings.bookingDate, date),
      eq(bookings.status, 'confirmed'),
      or(
        and(
          lte(bookings.startTime, startTime),
          gt(bookings.endTime, startTime)
        ),
        and(
          lt(bookings.startTime, endTime),
          gte(bookings.endTime, endTime)
        ),
        and(
          gte(bookings.startTime, startTime),
          lte(bookings.endTime, endTime)
        )
      )
    )
  });
  return conflictingBookings.length === 0;
}
```

### 8.2 Manual Payment Confirmation
```typescript
async function confirmPayment(bookingId: string, adminId: string, action: 'confirm' | 'reject') {
  await db.transaction(async (tx) => {
    // Update booking status
    await tx.update(bookings)
      .set({ 
        status: action === 'confirm' ? 'confirmed' : 'cancelled',
        payment_status: action === 'confirm' ? 'confirmed' : 'rejected'
      })
      .where(eq(bookings.id, bookingId));
    
    // Record payment verification
    await tx.insert(payments)
      .values({
        id: generateId(),
        bookingId,
        verifiedBy: adminId,
        verifiedAt: new Date(),
        status: action === 'confirm' ? 'completed' : 'failed'
      });
  });
}
```

### 8.3 Create Booking dengan Expiry
```typescript
async function createBooking(userId: string, bookingData: any) {
  // Check availability
  const isAvailable = await checkAvailability(
    bookingData.fieldId, 
    bookingData.bookingDate, 
    bookingData.startTime, 
    bookingData.endTime
  );
  
  if (!isAvailable) throw new Error('Lapangan tidak tersedia');

  // Create pending booking
  const booking = await db.insert(bookings).values({
    id: generateId(),
    ...bookingData,
    userId,
    status: 'pending',
    paymentStatus: 'pending',
    expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
  });

  return { booking };
}
```

## 9. File Structure
```
app/
├── (auth)/
│   ├── login/
│   └── register/
├── (client)/
│   ├── dashboard/
│   ├── fields/
│   └── bookings/
├── (admin)/
│   ├── dashboard/
│   ├── fields/
│   └── bookings/
├── api/
│   ├── auth/
│   ├── bookings/
│   ├── payments/
│   └── admin/
lib/
├── auth.ts
├── db.ts
├── utils.ts
└── services/
```
---

**Disiapkan oleh:** Nadhif

**Tanggal:** 2025-11-04

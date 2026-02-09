# ExamSeat Pro

**Automated Exam Seating Arrangement Generator**

A full-stack web application for colleges and universities to automate exam seating arrangements with intelligent allocation algorithms.

## 🚀 Features

- **Smart Seating Algorithm**: Zigzag pattern ensures no same-branch students sit together
- **Admin Dashboard**: Complete management system for blocks, rooms, students, and exams
- **Student Lookup**: Quick seat finder using roll number
- **Modern UI**: Beautiful animations with Framer Motion and modern CSS
- **Responsive Design**: Works seamlessly across all devices

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## 🛠️ Installation

### 1. Clone or Navigate to Project

```bash
cd examseat-pro
```

### 2. Set Up Database

1. Start MySQL server
2. Run the schema SQL file:

```bash
mysql -u root -p < backend/config/schema.sql
```

Or execute the SQL commands in `backend/config/schema.sql` using MySQL Workbench or phpMyAdmin.

### 3. Configure Environment

Update `backend/.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=examseat_db
DB_PORT=3306

PORT=5000
NODE_ENV=development

ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## 🎯 Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📖 Usage

### Admin Access

1. Navigate to `http://localhost:5173`
2. Click "Admin Login"
3. Login with credentials:
   - **Username**: admin
   - **Password**: admin123

### Admin Workflow

1. **Create Blocks**: Add building blocks (e.g., Block A, Block B)
2. **Add Rooms**: Configure rooms with rows and columns
3. **Add Students**: Enter student details (manual or bulk)
4. **Create Exam**: Schedule exam with date, time, and selected blocks
5. **Generate Seating**: Run the algorithm to create arrangements
6. **View Arrangement**: See block-wise, room-wise, or student-wise views

### Student Access

1. Go to "Student Lookup" from homepage
2. Enter roll number
3. View your assigned seat details

## 🏗️ Project Structure

```
examseat-pro/
├── backend/
│   ├── config/
│   │   ├── db.js              # MySQL connection
│   │   └── schema.sql         # Database schema
│   ├── routes/
│   │   ├── auth.js            # Authentication
│   │   ├── blocks.js          # Block management
│   │   ├── rooms.js           # Room management
│   │   ├── students.js        # Student management
│   │   ├── exams.js           # Exam management
│   │   └── seating.js         # Seating generation
│   ├── utils/
│   │   └── seatingAlgorithm.js # Zigzag algorithm
│   ├── server.js              # Express server
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Sidebar.jsx    # Admin sidebar
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── StudentLookup.jsx
    │   │   └── admin/
    │   │       ├── Dashboard.jsx
    │   │       ├── BlockManagement.jsx
    │   │       ├── RoomManagement.jsx
    │   │       ├── StudentManagement.jsx
    │   │       ├── ExamManagement.jsx
    │   │       ├── SeatingGeneration.jsx
    │   │       └── SeatingView.jsx
    │   ├── services/
    │   │   └── api.js         # API calls
    │   ├── utils/
    │   │   └── toast.jsx      # Toast notifications
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css          # Design system
    ├── index.html
    └── package.json
```

## 🧠 Seating Algorithm

The zigzag algorithm ensures:

- **Branch Separation**: Same-branch students don't sit adjacent
- **Alternating Pattern**: A-B-A-B distribution
- **Capacity Validation**: Checks seat availability before allocation
- **Fair Distribution**: Block-wise allocation across selected venues

## 🎨 Tech Stack

**Frontend:**
- React 18
- React Router
- Framer Motion
- Axios
- Modern CSS

**Backend:**
- Node.js
- Express.js
- MySQL2
- CORS

## 🔒 Security Note

⚠️ This is a demo application. For production use:

- Implement proper password hashing (bcrypt)
- Add JWT authentication
- Use environment variables properly
- Implement input sanitization
- Add rate limiting
- Enable HTTPS

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login

### Blocks
- `GET /api/blocks` - Get all blocks
- `POST /api/blocks` - Create block
- `PUT /api/blocks/:id` - Update block
- `DELETE /api/blocks/:id` - Delete block

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Create room
- `DELETE /api/rooms/:id` - Delete room

### Students
- `GET /api/students` - Get all students
- `POST /api/students` - Add student
- `POST /api/students/bulk` - Bulk upload
- `DELETE /api/students/:id` - Delete student

### Exams
- `GET /api/exams` - Get all exams
- `POST /api/exams` - Create exam
- `DELETE /api/exams/:id` - Delete exam

### Seating
- `POST /api/seating/generate` - Generate arrangement
- `GET /api/seating/exam/:examId` - Get arrangement
- `GET /api/seating/student/:rollNumber` - Student lookup

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📄 License

MIT License

## 👨‍💻 Author

Created as an exam management solution for educational institutions.

---

**Happy Seating! 🎓**

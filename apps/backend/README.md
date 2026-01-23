# HR Management System - Backend

## Setup Instructions

### 1. Install Python Dependencies
\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 2. Configure Environment Variables
Create a \`.env\` file in the backend folder with:
\`\`\`
DATABASE_URL=postgresql://username:password@localhost:5432/hr_db
FLASK_SECRET_KEY=your-secret-key-here
FLASK_ENV=development
GMAIL_USER=your-email@gmail.com
GMAIL_PASSWORD=your-app-password
FLASK_DEBUG=True
CORS_ORIGINS=http://localhost:3000
\`\`\`

**Note:** For Gmail, generate an App Password (not your regular password)

### 3. Initialize Database
\`\`\`bash
psql -U postgres -d hr_db -f init_db.sql
\`\`\`

### 4. Run Flask Server
\`\`\`bash
python app.py
\`\`\`

Server runs on http://localhost:5000

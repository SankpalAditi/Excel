// server.js
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const XLSX = require('xlsx');
const path = require('path');
const cors = require('cors'); // Don't forget to install and use cors

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/excel-dashboard-db')
    .then(() => console.log('MongoDB connected...'))
    .catch(err => console.log(err));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // The directory where files will be stored
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage: storage });

// File Upload Route
app.post('/api/upload', upload.single('excelFile'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }

        const filePath = path.join(__dirname, req.file.path);
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // The first row is typically the headers
        const headers = jsonData[0];
        const dataRows = jsonData.slice(1);

        // Here, you would save file metadata and user info to MongoDB
        // For simplicity, we'll just send the data back
        res.status(200).json({ headers, data: dataRows });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error processing file.' });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
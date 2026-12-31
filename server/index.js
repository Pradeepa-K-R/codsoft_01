require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
app.use(express.json());

// Vercel-ல் CORS பிரச்சனை வராமல் தடுக்க
app.use(cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(value => value.trim()) : ["https://codsoft-01.vercel.app", "https://job-portal-mern-lovat.vercel.app", "http://localhost:5173"], // உங்கள் Vercel Link மற்றும் Local link
    methods: ["POST", "GET", "PUT", "DELETE"],
    credentials: true
}));

app.use('/uploads', express.static('uploads'));

// 1. DATABASE CONNECTION 🔗
const databaseUri = process.env.MONGODB_URI;
let connectionPromise;
async function ensureDatabase() {
    if (!databaseUri) return false;
    if (mongoose.connection.readyState === 1) return true;
    if (!connectionPromise) {
        connectionPromise = mongoose.connect(databaseUri, { serverSelectionTimeoutMS: 8000 })
            .then(() => true)
            .catch(error => {
                const category = error?.code === 18 || error?.codeName === 'AuthenticationFailed'
                    ? 'authentication failed'
                    : error?.name === 'MongooseServerSelectionError'
                        ? 'server selection timed out'
                        : 'connection failed';
                console.warn('MongoDB unavailable: ' + category);
                return false;
            })
            .finally(() => { connectionPromise = undefined; });
    }
    return connectionPromise;
}
app.use('/api', async (req, res, next) => {
    if (!await ensureDatabase() || mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Database unavailable. Configure MONGODB_URI and check connectivity.' });
    next();
});

app.get('/api/health', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
        await mongoose.connection.db.admin().ping();
        return res.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
        return res.status(503).json({ status: 'unavailable', database: 'unavailable' });
    }
});

// 2. SCHEMAS & MODELS 📝
const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    pass: String,
    role: String
});
const UserModel = mongoose.model("users", UserSchema);

const JobSchema = new mongoose.Schema({
    title: String,
    company: String,
    location: String,
    description: String,
    postedBy: String,
    postedDate: { type: Date, default: Date.now }
});
const JobModel = mongoose.model("jobs", JobSchema);

const ApplicationSchema = new mongoose.Schema({
    userId: String,
    jobId: String,
    jobTitle: String,
    company: String,
    resume: String,
    appliedDate: { type: Date, default: Date.now },
    status: { type: String, default: 'Pending' }
});
const ApplicationModel = mongoose.model("applications", ApplicationSchema);


// 3. MULTER & EMAIL CONFIG 📂📧
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, '/tmp'), // Vercel-ல் 'uploads' ஃபோல்டரில் எழுத முடியாது, '/tmp' தான் பயன்படுத்த முடியும்
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage: storage });

const transporter = process.env.EMAIL_USER && process.env.EMAIL_PASS ? nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
}) : null;


// 4. API ROUTES (Updated with /api prefix) 🛣️

// --- 🔥 Check Server Status ---
app.get('/', (req, res) => {
    res.json("Server is Running");
});

// --- Auth APIs ---
app.post('/api/register', (req, res) => { // 🔥 Added /api
    UserModel.create(req.body).then(user => res.json({name:user.name,email:user.email,role:user.role})).catch(err => res.json(err));
});

app.post('/api/login', (req, res) => { // 🔥 Added /api
    const { email, pass } = req.body;
    UserModel.findOne({ email: email })
        .then(user => {
            if(user) {
                if(user.pass === pass) {
                    res.json({ status: "Success", name: user.name, email: user.email, role: user.role });
                } else {
                    res.json("Wrong Password");
                }
            } else {
                res.json("User not found");
            }
        });
});

// --- Jobs APIs ---
app.get('/api/getJobs', (req, res) => { JobModel.find().then(jobs => res.json(jobs)).catch(err => res.json(err)); }); // 🔥 Added /api
app.get('/api/getJob/:id', (req, res) => { JobModel.findById({_id: req.params.id}).then(job => res.json(job)).catch(err => res.json(err)); }); // 🔥 Added /api
app.get('/api/myJobs/:email', (req, res) => { JobModel.find({ postedBy: req.params.email }).then(jobs => res.json(jobs)).catch(err => res.json(err)); }); // 🔥 Added /api
app.delete('/api/deleteJob/:id', (req, res) => { JobModel.findByIdAndDelete({_id: req.params.id}).then(response => res.json("Deleted")).catch(err => res.json(err)); }); // 🔥 Added /api
app.post('/api/postJob', (req, res) => { JobModel.create(req.body).then(job => res.json(job)).catch(err => res.json(err)); }); // 🔥 Added /api


// --- Application APIs ---
app.post('/api/applyJob', upload.single('resume'), async (req, res) => { // 🔥 Added /api
    try {
        const { userId, jobId, jobTitle, company, status } = req.body;
        const resumePath = req.file ? req.file.path : null;
        await ApplicationModel.create({ userId, jobId, jobTitle, company, resume: resumePath, status: status || 'Pending' });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: userId,
            subject: `Job Application Received: ${jobTitle}`,
            text: `Hello,\n\nYou have successfully applied for the position of ${jobTitle} at ${company}.\n\nBest Regards,\nJob Portal Team`
        };
        transporter?.sendMail(mailOptions, (error, info) => { if(error) console.log(error); });

        res.json("Applied Successfully");
    } catch (err) { res.status(500).json(err); }
});

app.get('/api/myApplications/:userId', (req, res) => { // 🔥 Added /api
    ApplicationModel.find({ userId: req.params.userId }).then(apps => res.json(apps)).catch(err => res.json(err)); 
});

app.get('/api/getApplicants/:id', (req, res) => { // 🔥 Added /api
    ApplicationModel.find({ jobId: req.params.id }).then(result => res.json(result)).catch(err => res.json(err));
});

app.put('/api/updateStatus/:id', async (req, res) => { // 🔥 Added /api
    const { status } = req.body;
    try {
        const updatedApp = await ApplicationModel.findByIdAndUpdate(req.params.id, { status: status }, { new: true });
        if (!updatedApp) return res.status(404).json("Application not found");

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: updatedApp.userId,
            subject: `Application Status Update: ${updatedApp.jobTitle}`,
            text: `Hello,\n\nYour application for the position of ${updatedApp.jobTitle} at ${updatedApp.company} has been updated to: ${status}.\n\nBest Regards,\nJob Portal Team`
        };
        transporter?.sendMail(mailOptions, (error, info) => { if(error) console.log(error); });

        res.json(updatedApp);
    } catch (err) { res.status(500).json(err); }
});

// Vercel Server Setup
if (require.main === module) {
    app.listen(3001, () => {
        console.log("🔥 Server is running on port 3001");
    });
}

module.exports = app;
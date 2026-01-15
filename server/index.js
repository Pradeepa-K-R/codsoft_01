const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use('/uploads', express.static('uploads'));

// 1. DATABASE CONNECTION 🔗
mongoose.connect('mongodb+srv://pradeepakr2006_db_user:pradeeProject2025@cluster0.pmwfvux.mongodb.net/?appName=Cluster0')
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));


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


// 3. MULTER CONFIG 📂
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage: storage });


// 4. EMAIL CONFIGURATION 📧
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'pradeepakr2006@gmail.com', // உங்கள் ஜிமெயில்
        pass: 'yrrdvawzxdlosgfs'     // உங்கள் App Password
    }
});


// 5. API ROUTES 🛣️

// --- Auth APIs ---
app.post('/register', (req, res) => {
    UserModel.create(req.body).then(user => res.json(user)).catch(err => res.json(err));
});

app.post('/login', (req, res) => {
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

app.delete('/deleteUser/:email', (req, res) => {
    const email = req.params.email;
    UserModel.findOneAndDelete({ email: email })
        .then(result => res.json("User Deleted"))
        .catch(err => res.json(err));
});

// --- Jobs APIs ---
app.get('/getJobs', (req, res) => { JobModel.find().then(jobs => res.json(jobs)).catch(err => res.json(err)); });
app.get('/getJob/:id', (req, res) => { JobModel.findById({_id: req.params.id}).then(job => res.json(job)).catch(err => res.json(err)); });
app.get('/myJobs/:email', (req, res) => { JobModel.find({ postedBy: req.params.email }).then(jobs => res.json(jobs)).catch(err => res.json(err)); });
app.delete('/deleteJob/:id', (req, res) => { JobModel.findByIdAndDelete({_id: req.params.id}).then(response => res.json("Deleted")).catch(err => res.json(err)); });
app.post('/postJob', (req, res) => { JobModel.create(req.body).then(job => res.json(job)).catch(err => res.json(err)); });


// --- Application APIs ---

// 1. Apply for Job (Email Notification)
app.post('/applyJob', upload.single('resume'), async (req, res) => {
    try {
        const { userId, jobId, jobTitle, company, status } = req.body;
        const resumePath = req.file ? req.file.path : null;

        await ApplicationModel.create({ userId, jobId, jobTitle, company, resume: resumePath, status: status || 'Pending' });

        // Email to Candidate
        const mailOptions = {
            from: 'pradeepakr2006@gmail.com',
            to: userId,
            subject: `Job Application Received: ${jobTitle}`,
            text: `Hello,\n\nYou have successfully applied for the position of ${jobTitle} at ${company}.\n\nBest Regards,\nJob Portal Team`
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) console.log("❌ Application Email Error:", error);
            else console.log("✅ Application Email Sent");
        });

        res.json("Applied Successfully");

    } catch (err) { res.status(500).json(err); }
});

// 2. Get My Applications
app.get('/myApplications/:userId', (req, res) => { 
    ApplicationModel.find({ userId: req.params.userId })
        .then(apps => res.json(apps))
        .catch(err => res.json(err)); 
});

// 3. Get Applicants for Employer
app.get('/getApplicants/:id', (req, res) => {
    ApplicationModel.find({ jobId: req.params.id })
        .then(result => res.json(result))
        .catch(err => res.json(err))
});


// 🔥🔥 4. Update Status (Accept/Reject with Email) 🔥🔥
app.put('/updateStatus/:id', async (req, res) => {
    const { status } = req.body; // 'Accepted' or 'Rejected'
    
    try {
        // 1. Update Status in Database
        const updatedApp = await ApplicationModel.findByIdAndUpdate(
            req.params.id, 
            { status: status }, 
            { new: true }
        );

        if (!updatedApp) {
            return res.status(404).json("Application not found");
        }

        // 2. 🔥 Send Email Notification for Status Change 🔥
        const mailOptions = {
            from: 'pradeepakr2006@gmail.com',
            to: updatedApp.userId, // Candidate's Email
            subject: `Application Status Update: ${updatedApp.jobTitle}`,
            text: `Hello,\n\nYour application for the position of ${updatedApp.jobTitle} at ${updatedApp.company} has been updated to: ${status}.\n\nGood luck!\n\nBest Regards,\nJob Portal Team`
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log("❌ Status Email Error:", error);
            } else {
                console.log("✅ Status Email Sent: " + info.response);
            }
        });

        res.json(updatedApp); // Return updated data

    } catch (err) {
        res.status(500).json(err);
    }
});


// Local-ல் ஓடும்போது மட்டும் Port 3001-ல் ஓடும், Vercel-ல் அதுவே பார்த்துக்கொள்ளும்
if (require.main === module) {
    app.listen(3001, () => {
        console.log("🔥 Server is running on port 3001");
    });
}

module.exports = app; // 👈 இதுதான் ரொம்ப முக்கியம்!
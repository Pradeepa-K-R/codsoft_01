const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
    userId: String,         // விண்ணப்பதாரரின் Email
    jobId: String,          // எந்த வேலைக்கு அப்ளை பண்றாங்க
    jobTitle: String,       // வேலை தலைப்பு
    company: String,        // கம்பெனி பெயர்
    resume: String,         // Resume ஃபைல் பாத் (File Path)
    appliedDate: { type: Date, default: Date.now }, // அப்ளை செய்த தேதி
    status: { type: String, default: 'Pending' }    // Status (Pending / Accepted / Rejected)
});

const ApplicationModel = mongoose.model("applications", ApplicationSchema);
module.exports = ApplicationModel;
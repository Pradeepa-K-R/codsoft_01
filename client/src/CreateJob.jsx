import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function CreateJob() {
    const [title, setTitle] = useState('');
    const [company, setCompany] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const navigate = useNavigate();

    // 🔒 PROTECTION: Only Employers can access this page
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            alert("Please Login first!");
            navigate('/login');
        } else if (user.role !== 'employer') {
            alert("Only Employers can Post Jobs! 🚫");
            navigate('/'); // Redirect to Home if not an employer
        }
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const user = JSON.parse(localStorage.getItem('user'));
        // Double Check Logic
        if(!user || user.role !== 'employer') return; 

        axios.post('/api/postJob', { 
            title, 
            company, 
            location, 
            description, 
            postedBy: user.email 
        })
        .then(result => {
            alert("Job Posted Successfully! ✅");
            navigate('/'); // Redirect to Home Page
        })
        .catch(err => console.log(err));
    }

    return (
        <div style={{ padding: '20px', maxWidth: '500px', margin: 'auto' }}>
            {/* 🔥 FIX: Added color '#2c3e50' to make text visible */}
            <h2 style={{ marginBottom: '20px', color: '#2c3e50' }}>Post a New Job 📝</h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                
                <input type="text" placeholder="Job Title" onChange={(e) => setTitle(e.target.value)} required style={{padding:'10px',width:'420px'}}/>
                
                <input type="text" placeholder="Company Name" onChange={(e) => setCompany(e.target.value)} required style={{padding:'10px'}}/>
                
                <input type="text" placeholder="Location" onChange={(e) => setLocation(e.target.value)} required style={{padding:'10px'}}/>
                
                <textarea placeholder="Job Description" onChange={(e) => setDescription(e.target.value)} required style={{padding:'10px', minHeight:'100px'}}></textarea>
                
                <button type="submit" style={{ padding: '10px', background: '#28a745', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '5px', fontSize: '1rem' }}>
                    Post Job
                </button>
            
            </form>
        </div>
    );
}

export default CreateJob;
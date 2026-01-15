import React from 'react';
import { Link } from 'react-router-dom';
import './App.css';

// 🔥 மாற்றம்: { user } என்ற Prop-ஐ உள்ளே வாங்குகிறோம்
function Welcome({ user }) {
    
    // ❌ இங்கே useEffect தேவையில்லை, அதை நீக்கிவிட்டேன்.
    // App.jsx லிருந்து 'user' தானாக வரும்.

    // ----------------------------------------------------
    // 1️⃣ VIEW FOR EMPLOYER (Company) 🏢
    // ----------------------------------------------------
    if (user && user.role === 'employer') {
        return (
            <div className="welcome-container employer-mode">
                <div className="welcome-content">
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '15px', color: '#2c3e50' }}>
                        Hire the <span style={{ color: '#00d2d3' }}>Best Talent</span>
                    </h1>
                    <p style={{ fontSize: '1.2rem', color: '#555', marginBottom: '30px' }}>
                        Post jobs and find the perfect candidate for your company.
                    </p>
                    
                    <Link to="/create">
                        <button style={{ 
                            padding: '15px 40px', fontSize: '1.2rem', background: '#00d2d3', 
                            color: 'white', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer' 
                        }}>
                            Post a New Job 📝
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    // ----------------------------------------------------
    // 2️⃣ VIEW FOR CANDIDATE (Job Seeker) 👨‍💻
    // ----------------------------------------------------
    if (user && user.role === 'candidate') {
        return (
            <div className="welcome-container candidate-mode">
                <div className="welcome-content">
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '15px', color: '#2c3e50' }}>
                        Find Your <span style={{ color: '#00d2d3' }}>Dream Job</span>
                    </h1>
                    <p style={{ fontSize: '1.2rem', color: '#555', marginBottom: '30px' }}>
                        Thousands of jobs are waiting for you. Apply with one click!
                    </p>
                    
                    <Link to="/jobs">
                        <button style={{ 
                            padding: '15px 40px', fontSize: '1.2rem', background: '#00d2d3', 
                            color: 'white', border: 'none', borderRadius: '30px', fontWeight: 'bold', cursor: 'pointer' 
                        }}>
                            Browse Available Jobs 🔍
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    // ----------------------------------------------------
    // 3️⃣ VIEW FOR GUEST (Logout Panna Inga Varum) 👋
    // ----------------------------------------------------
    return (
        <div className="welcome-container">
            <div className="welcome-content">
                <h1>Welcome to <span style={{ color: '#007bff' }}>JobConnect</span> 🚀</h1>
                <p style={{color: 'black'}}>Please login to continue.</p>
                
                <div className="welcome-buttons">
                    <Link to="/login">
                        <button className="secondary-btn">Login / Register</button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Welcome;
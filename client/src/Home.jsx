import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './App.css'; 

function Home() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        axios.get('/api/getJobs')
            .then(result => {
                setJobs(result.data);
                setLoading(false);
            })
            .catch(err => {
                console.log(err);
                setLoading(false);
            });
    }, []);

    const filteredJobs = jobs.filter(job => 
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div style={{ padding: '40px', maxWidth: '900px', margin: 'auto', width: '100%' }}>
            
            {/* 🔥 MODERN HERO SEARCH SECTION 🔥 */}
            <div className="search-container">
                <h1 style={{ textAlign:'center', color:'#1e293b', marginBottom:'20px', fontSize:'2.5rem' }}>
                    Find Your <span style={{color:'#4f46e5'}}>Dream Job</span> 🚀
                </h1>
                
                {/* இங்கே புதிய கிளாஸ் பயன்படுத்துகிறோம் */}
                <input 
                    type="text" 
                    className="hero-search-input"
                    placeholder="🔍 Search by Job Title, Company, or Location..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* JOB LIST */}
            {loading ? (
                <div style={{ textAlign: 'center', marginTop: '50px', fontSize:'1.2rem' }}>Loading Jobs... ⏳</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {filteredJobs.length > 0 ? (
                        filteredJobs.map(job => (
                            <div key={job._id} className="job-card">
                                <div>
                                    <h2 style={{ margin: '0 0 5px 0', color: '#1e293b' }}>{job.title}</h2>
                                    <h4 style={{ margin: '0 0 10px 0', color: '#4f46e5' }}>🏢 {job.company}</h4>
                                    <p style={{ margin: '0', color: '#64748b' }}>📍 {job.location}</p>
                                    <p style={{ margin: '5px 0 0 0', fontSize:'0.85rem', color:'#94a3b8' }}>
                                        📅 Posted: {new Date(job.postedDate).toLocaleDateString()}
                                    </p>
                                </div>
                                <Link to={`/job/${job._id}`}>
                                    <button style={{
                                        padding: '10px 25px', 
                                        background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)', 
                                        color: 'white', 
                                        border: 'none', 
                                        borderRadius: '30px', 
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        boxShadow: '0 4px 10px rgba(79, 70, 229, 0.3)'
                                    }}>
                                        Apply Now ➡️
                                    </button>
                                </Link>
                            </div>
                        ))
                    ) : (
                        <div style={{ textAlign: 'center', color: '#777', marginTop: '20px' }}>
                            <h3>😞 No Jobs Found</h3>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Home;
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function AppliedJobs() {
    const [applications, setApplications] = useState([]);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if (user) {
            axios.get('/api/myApplications/' + user.email)
                .then(result => setApplications(result.data))
                .catch(err => console.log(err));
        }
    }, []);

    if (!user) return <h2>Please Login...</h2>;

    return (
        <div style={{ width: '100%' }}> {/* Full Width Container */}
            <h2 style={{ marginBottom: '20px', color: '#2c3e50' }}>Jobs I Applied For ✅</h2>
            
            {applications.length === 0 ? (
                <h3>No applications found. Start applying! 🚀</h3>
            ) : (
                applications.map(app => (
                    // 🔥 IMPORTANT: className="job-card" is used here for styling
                    <div key={app._id} className="job-card">
                        
                        <h3 style={{color:'black'}}>{app.jobTitle}</h3>
                        <p style={{color:'black'}}><strong>🏢 Company:</strong> {app.company}</p>
                        <p style={{color:'black'}}><strong>📅 Applied on:</strong> {new Date(app.appliedDate).toLocaleDateString()}</p>
                        
                        {/* Link to view job details */}
                        <Link to={`/job/${app.jobId}`}>
                            <button style={{ 
                                marginTop: '10px', 
                                padding: '10px 15px', 
                                background: '#007bff', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: '5px', 
                                cursor: 'pointer' 
                            }}>
                                View Job Details 🔍
                            </button>
                        </Link>
                    </div>
                ))
            )}
        </div>
    );
}

export default AppliedJobs;
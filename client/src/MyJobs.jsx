import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function MyJobs() {
    const [jobs, setJobs] = useState([]);
    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        if(user) {
            axios.get('/api/myJobs/' + user.email)
                .then(result => setJobs(result.data))
                .catch(err => console.log(err));
        }
    }, []);

    const handleDelete = (id) => {
        axios.delete('/api/deleteJob/'+id)
        .then(res => {
            alert("Job Deleted!");
            window.location.reload();
        })
        .catch(err => console.log(err));
    }

    if(!user) return <h2>Please Login...</h2>;

    return (
        <div style={{ width: '100%' }}>
            {/* 🔥 மாற்றம் இங்கே: color: 'black' சேர்த்திருக்கிறேன் */}
            <h2 style={{ marginBottom: '20px', color: '#2c3e50' }}>My Posted Jobs 📂</h2>
            
            {jobs.length === 0 ? (
                <h3>No jobs posted yet.</h3>
            ) : (
                jobs.map(job => (
                    <div key={job._id} className="job-card">
                        <h3 style={{color: 'black'}} >{job.title}</h3>
                        <p style={{color: 'black'}}><strong>🏢 Company:</strong> {job.company}</p>
                        <p style={{color:'black'}}><strong>📍 Location:</strong> {job.location}</p>
                        <p style={{color:'black'}}><strong>📅 Posted on:</strong> {new Date(job.postedDate).toLocaleDateString()}</p>
                        
                        <div style={{ marginTop:'10px', display:'flex', gap:'10px' }}>
                            <Link to={`/job/${job._id}`}>
                                <button style={{ padding:'8px 15px', background:'#007bff', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>View</button>
                            </Link>
                            <button onClick={() => handleDelete(job._id)} style={{ padding:'8px 15px', background:'#dc3545', color:'white', border:'none', borderRadius:'5px', cursor:'pointer' }}>Delete</button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

export default MyJobs;
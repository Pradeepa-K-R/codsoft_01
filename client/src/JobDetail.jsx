import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function JobDetail() {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [applicants, setApplicants] = useState([]); // 🔥 Applicants List
    const [loading, setLoading] = useState(true);
    const [resume, setResume] = useState(null);
    const [hasApplied, setHasApplied] = useState(false);
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        // 1. Get Job Details
        axios.get('/api/getJob/' + id)
            .then(result => {
                setJob(result.data);
                setLoading(false);
            })
            .catch(err => setLoading(false));

        // 2. If Candidate: Check if already applied
        if (user && user.role === 'candidate') {
            axios.get('/api/myApplications/' + user.email)
                .then(res => {
                    const applied = res.data.some(app => app.jobId === id);
                    if (applied) setHasApplied(true);
                })
                .catch(err => console.log(err));
        }

        // 3. 🔥 If Employer: Fetch Applicants List
        if (user && user.role === 'employer') {
            fetchApplicants();
        }

    }, [id]);

    // Function to fetch applicants (Refresh panna use agum)
    const fetchApplicants = () => {
        axios.get('/api/getApplicants/' + id)
            .then(res => setApplicants(res.data))
            .catch(err => console.log(err));
    }

    // 🔥 Handle Accept / Reject
    const handleStatus = (appId, status) => {
        axios.put('/api/updateStatus/' + appId, { status })
            .then(res => {
                alert(`Application ${status}! ✅`);
                fetchApplicants(); // Refresh list to show new status
            })
            .catch(err => console.log(err));
    }

    const handleApply = () => {
        if(!user) { alert("Please Login!"); navigate('/login'); return; }
        if(!resume) { alert("Upload Resume!"); return; }

        const formData = new FormData();
        formData.append('userId', user.email);
        formData.append('jobId', id);
        formData.append('jobTitle', job.title);
        formData.append('company', job.company);
        formData.append('resume', resume);
        formData.append('status', 'Pending'); // Default Status

        axios.post('/api/applyJob', formData)
        .then(res => {
            alert("Applied Successfully! 📧");
            setHasApplied(true);
            navigate('/applied-jobs');
        })
        .catch(err => console.log(err));
    }

    if (loading) return <div style={{textAlign:'center', marginTop:'50px'}}>Loading... ⏳</div>;
    if (!job) return <div style={{textAlign:'center', marginTop:'50px'}}><h2>⚠️ Job Not Found</h2><Link to="/jobs">Back</Link></div>;

    return (
        <div style={{ padding: '40px', maxWidth: '800px', margin: 'auto', border: '1px solid #ddd', borderRadius: '10px', marginTop:'20px', background:'white' }}>
            <Link to={-1} style={{ textDecoration: 'none', color: '#666' }}>← Back</Link>
            
            <h1 style={{ color: '#2c3e50', marginTop: '10px' }}>{job.title}</h1>
            <h3 style={{ color: '#555' }}>🏢 {job.company}</h3>
            <p style={{color: 'black'}}><strong>📍 Location:</strong> {job.location}</p>
            <p style={{color: 'black'}}><strong>📅 Posted:</strong> {new Date(job.postedDate).toLocaleDateString()}</p>
            
            <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />
            <p style={{ lineHeight: '1.6', color: '#444' }}>{job.description}</p>
            
            <div style={{ marginTop: '30px', background:'#f9f9f9', padding:'20px', borderRadius:'10px' }}>
                
                {/* ---------------- EMPLOYER VIEW (Applicants List) ---------------- */}
                {user && user.role === 'employer' ? (
                    <div>
                        <h3 style={{color: 'black', borderBottom:'2px solid #ddd', paddingBottom:'10px'}}>👨‍💻 Applicants ({applicants.length})</h3>
                        
                        {applicants.length === 0 ? <p style={{color: 'black'}}>No applications yet.</p> : (
                            <table style={{width:'100%', borderCollapse:'collapse', marginTop:'15px'}}>
                                <thead>
                                    <tr style={{background:'#eee', textAlign:'left'}}>
                                        <th style={{color: 'black', padding:'10px'}}>Candidate</th>
                                        <th style={{color: 'black', padding:'10px'}}>Applied Date</th>
                                        <th style={{color: 'black', padding:'10px'}}>Resume</th>
                                        <th style={{color: 'black', padding:'10px'}}>Status</th>
                                        <th style={{color: 'black', padding:'10px'}}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applicants.map(app => (
                                        <tr key={app._id} style={{borderBottom:'1px solid #eee'}}>
                                            <td style={{color: 'black', padding:'10px'}}>{app.userId}</td>
                                            <td style={{color: 'black', padding:'10px'}}>{new Date(app.appliedDate).toLocaleDateString()}</td>
                                            <td style={{color: 'black', padding:'10px'}}>
                                                <a href={`http://localhost:3001/${app.resume}`} target="_blank" rel="noopener noreferrer" style={{color:'blue'}}>View Resume</a>
                                            </td>
                                            <td style={{padding:'10px', fontWeight:'bold', 
                                                color: app.status === 'Accepted' ? 'green' : app.status === 'Rejected' ? 'red' : 'orange'
                                            }}>
                                                {app.status || 'Pending'}
                                            </td>
                                            <td style={{padding:'10px'}}>
                                                {/* Buttons only visible if status is Pending */}
                                                {!app.status || app.status === 'Pending' ? (
                                                    <div style={{display:'flex', gap:'5px'}}>
                                                        <button onClick={() => handleStatus(app._id, 'Accepted')} style={{background:'green', color:'white', border:'none', padding:'5px 10px', borderRadius:'5px', cursor:'pointer'}}>Accept</button>
                                                        <button onClick={() => handleStatus(app._id, 'Rejected')} style={{background:'red', color:'white', border:'none', padding:'5px 10px', borderRadius:'5px', cursor:'pointer'}}>Reject</button>
                                                    </div>
                                                ) : (
                                                    <span style={{color: 'black'}}>Completed</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                ) : (
                    // ---------------- CANDIDATE VIEW (Apply Button) ----------------
                    <>
                        {hasApplied ? (
                            <div style={{ textAlign:'center', padding:'10px', background:'#d4edda', color:'#155724', borderRadius:'5px' }}>
                                <h3>✅ You have already applied!</h3>
                            </div>
                        ) : (
                            <>
                                <label style={{display:'block', marginBottom:'10px', fontWeight:'bold'}}>Upload Resume:</label>
                                <input type="file" onChange={(e) => setResume(e.target.files[0])} style={{ marginBottom: '15px' }} />
                                <button onClick={handleApply} style={{ padding: '12px 25px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', width:'100%', cursor:'pointer' }}>
                                    Apply Now 🚀
                                </button>
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default JobDetail;
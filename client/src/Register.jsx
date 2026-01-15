import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [role, setRole] = useState('candidate');
    const navigate = useNavigate();

    // 🔥🔥🔥 FIX: ஏற்கனவே லாகின் செய்திருந்தால் Home-க்கு அனுப்பு 🔥🔥🔥
    useEffect(() => {
        const user = localStorage.getItem('user');
        if(user) {
            navigate('/'); // Redirect to Home
        }
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        axios.post('/api/register', { name, email, pass, role })
            .then(result => {
                alert("Account Created Successfully! 🎉");
                navigate('/login');
            })
            .catch(err => console.log(err));
    }

    return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', marginTop:'50px' }}>
            <div style={{ padding: '30px', width: '400px', background: '#fff', borderRadius: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                <h2 style={{ textAlign: 'center', marginBottom:'20px', color:'#333' }}>Register 📝</h2>
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    
                    <input type="text" placeholder="Enter Name" onChange={(e) => setName(e.target.value)} required />
                   
                    <input type="email" placeholder="Enter Email" onChange={(e) => setEmail(e.target.value)} required />
                    
                    <input type="password" placeholder="Enter Password" onChange={(e) => setPass(e.target.value)} required />
                    
                    
                    <select onChange={(e) => setRole(e.target.value)} value={role} style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc', background:'white', fontSize:'1rem', color:'black' }}>
                        <option value="candidate">Candidate (Job Seeker)</option>
                        <option value="employer">Employer (Company)</option>
                    </select>

                    <button type="submit" style={{ padding: '10px', background: '#007bff', color: 'white', border: 'none', borderRadius:'5px', fontSize:'16px', marginTop:'10px' }}>Register</button>
                </form>
                
                <p style={{ color:'black', textAlign: 'center', marginTop: '15px' }}>
                    Already have an account? <Link to="/login" style={{color:'#007bff'}}>Login</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;

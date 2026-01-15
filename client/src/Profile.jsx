import React from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Profile() {
    const user = JSON.parse(localStorage.getItem('user'));
    
    // 🔥 Handle Account Deletion
    const handleDeleteAccount = () => {
        if(confirm("⚠️ WARNING: Are you sure you want to PERMANENTLY delete your account? This cannot be undone.")) {
            axios.delete('/api/deleteUser/' + user.email)
                .then(res => {
                    alert("Account Deleted Successfully. Bye! 👋");
                    localStorage.removeItem('user'); // Clear data
                    window.location.href = "/login"; // Force redirect
                })
                .catch(err => console.log(err));
        }
    }

    if(!user) return <h2 style={{textAlign:'center', marginTop:'50px'}}>Please Login...</h2>;

    return (
        <div style={{ display:'flex', justifyContent:'center', marginTop:'30px' }}>
            <div style={{ 
                padding: '40px', 
                width: '100%', 
                maxWidth:'400px',
                background: 'white', 
                borderRadius: '10px', 
                boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                textAlign: 'center',
                border: '1px solid #ddd'
            }}>
                <div style={{ fontSize: '3rem', marginBottom: '10px' }}>👤</div>
                <h2 style={{ color: '#2c3e50', marginBottom:'20px' }}>My Profile</h2>
                
                <div style={{ textAlign: 'left', marginBottom: '20px', fontSize:'1rem', color:'#333', lineHeight:'2' }}>
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> <span style={{ textTransform:'capitalize', color: '#007bff', fontWeight:'bold' }}>{user.role}</span></p>
                </div>

                <hr style={{ margin: '20px 0', border:'0', borderTop:'1px solid #eee' }} />

                <button 
                    onClick={handleDeleteAccount}
                    style={{ 
                        padding: '12px', 
                        background: '#dc3545', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '5px', 
                        width: '100%',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        fontSize: '1rem'
                    }}
                >
                    Delete My Account 🗑️
                </button>
            </div>
        </div>
    );
}

export default Profile;
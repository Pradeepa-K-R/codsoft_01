import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './Home';
import CreateJob from './CreateJob';
import Register from './Register';
import Login from './Login';
import JobDetail from './JobDetail';
import MyJobs from './MyJobs';
import AppliedJobs from './AppliedJobs';
import Profile from './Profile';
import Welcome from './Welcome';
import './App.css'; // Importing the new CSS

function AppContent() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/'); 
  }

  return (
    <div className="app-container">
      {/* NAVBAR */}
      <nav>
        <h2>
            <Link to="/">JobConnect 🚀</Link>
        </h2>
        
        <div>
          {(!user || user.role !== 'employer') && <Link to="/jobs">Browse Jobs</Link>}
          
          {user ? (
            <>
              {user.role === 'employer' && (
                <>
                  <Link to="/create">Post Job</Link>
                  <Link to="/myjobs" style={{ color: '#000000' }}>My Jobs</Link>
                </>
              )}
              {user.role === 'candidate' && <Link to="/applied-jobs" style={{ color: '#000000' }}>My Apps</Link>}
              
              <Link to="/profile" style={{ fontWeight:'bold', marginLeft:'10px' }}>👤 {user.name}</Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link to="/login">
                <button style={{ background: '#4f46e5', padding:'10px 25px' }}>Login</button>
            </Link>
          )}
        </div>
      </nav>

      {/* ROUTES */}
      <Routes>
        <Route path="/" element={<Welcome user={user} />} />
        <Route path="/jobs" element={<Home />} />
        <Route path="/create" element={<CreateJob />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/job/:id" element={<JobDetail />} />
        <Route path="/myjobs" element={<MyJobs />} />
        <Route path="/applied-jobs" element={<AppliedJobs />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App;
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Duplicate email registration or invalid credentials');
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
      <div className="card shadow-lg p-5 glass-effect" style={{ width: '400px', borderRadius: '15px' }}>
        <h2 className="text-center mb-4 fw-bold">Register</h2>
        {error && <div className="alert alert-danger p-2">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input type="text" name="name" className="form-control rounded-pill px-3" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" name="email" className="form-control rounded-pill px-3" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-control rounded-pill px-3" value={formData.password} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary w-100 rounded-pill mb-3">Register</button>
        </form>
        <div className="text-center">
          <small>Already have an account? <Link to="/login">Login here</Link></small>
        </div>
      </div>
    </div>
  );
};

export default Register;

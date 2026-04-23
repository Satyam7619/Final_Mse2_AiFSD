import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    type: 'Lost',
    location: '',
    date: '',
    contactInfo: ''
  });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/items');
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search) {
      fetchItems();
      return;
    }
    try {
      const res = await axios.get(`http://localhost:5001/api/items/search?name=${search}`);
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await axios.put(`http://localhost:5001/api/items/${editId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('http://localhost:5001/api/items', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setFormData({
        itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: ''
      });
      setEditId(null);
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving item. Ensure you are authorized.');
    }
  };

  const handleEdit = (item) => {
    if (item.user !== user.id) {
      setError('You are not authorized to edit this item.');
      return;
    }
    setFormData({
      itemName: item.itemName,
      description: item.description,
      type: item.type,
      location: item.location,
      date: item.date.split('T')[0],
      contactInfo: item.contactInfo
    });
    setEditId(item._id);
    setError('');
  };

  const handleDelete = async (id, itemUserId) => {
    if (itemUserId !== user.id) {
      setError('You are not authorized to delete this item.');
      return;
    }
    try {
      await axios.delete(`http://localhost:5001/api/items/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Error deleting item');
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Welcome, {user?.name}</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        {/* Form Section */}
        <div className="col-md-4 mb-4">
          <div className="card shadow-sm p-4">
            <h4>{editId ? 'Edit Item' : 'Add Missing Item'}</h4>
            <form onSubmit={handleSubmit}>
              <div className="mb-2">
                <input type="text" name="itemName" className="form-control" placeholder="Item Name" value={formData.itemName} onChange={handleChange} required />
              </div>
              <div className="mb-2">
                <textarea name="description" className="form-control" placeholder="Description" value={formData.description} onChange={handleChange} required />
              </div>
              <div className="mb-2">
                <select name="type" className="form-select" value={formData.type} onChange={handleChange}>
                  <option value="Lost">Lost</option>
                  <option value="Found">Found</option>
                </select>
              </div>
              <div className="mb-2">
                <input type="text" name="location" className="form-control" placeholder="Location" value={formData.location} onChange={handleChange} required />
              </div>
              <div className="mb-2">
                <input type="date" name="date" className="form-control" value={formData.date} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <input type="text" name="contactInfo" className="form-control" placeholder="Contact Info" value={formData.contactInfo} onChange={handleChange} required />
              </div>
              <button type="submit" className="btn btn-primary w-100">{editId ? 'Update Item' : 'Add Item'}</button>
              {editId && <button type="button" className="btn btn-secondary w-100 mt-2" onClick={() => { setEditId(null); setFormData({ itemName: '', description: '', type: 'Lost', location: '', date: '', contactInfo: '' }); }}>Cancel Edit</button>}
            </form>
          </div>
        </div>

        {/* Display & Search Section */}
        <div className="col-md-8">
          <div className="card shadow-sm p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4>All Items</h4>
              <form onSubmit={handleSearch} className="d-flex">
                <input type="text" className="form-control me-2 rounded-pill" placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <button type="submit" className="btn btn-outline-primary rounded-pill">Search</button>
              </form>
            </div>

            <div className="row">
              {items.map(item => (
                <div key={item._id} className="col-md-6 mb-3">
                  <div className={`card h-100 shadow-sm ${item.type === 'Lost' ? 'border-danger' : 'border-success'}`}>
                    <div className="card-body">
                      <h5 className="card-title fw-bold text-truncate">{item.itemName}</h5>
                      <span className={`badge ${item.type === 'Lost' ? 'bg-danger' : 'bg-success'} mb-2`}>{item.type}</span>
                      <p className="card-text mb-1"><small><strong>Location:</strong> {item.location}</small></p>
                      <p className="card-text mb-1"><small><strong>Date:</strong> {new Date(item.date).toLocaleDateString()}</small></p>
                      <p className="card-text mb-1 text-truncate"><small>{item.description}</small></p>
                      <p className="card-text mb-2"><small><strong>Contact:</strong> {item.contactInfo}</small></p>
                      {user && user.id === item.user && (
                        <div className="mt-auto d-flex gap-2 pt-2 border-top">
                          <button className="btn btn-sm btn-outline-primary w-50" onClick={() => handleEdit(item)}>Edit</button>
                          <button className="btn btn-sm btn-outline-danger w-50" onClick={() => handleDelete(item._id, item.user)}>Delete</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {items.length === 0 && <p className="text-muted text-center w-100 mt-4">No items found.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

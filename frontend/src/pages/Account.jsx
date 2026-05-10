import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Account = () => {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getProfile();
        setUser(data);
        setFormData(data);
      } catch (error) {
        console.error('Failed to fetch user profile', error);
        navigate('/login');
      }
    };
    fetchUser();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSave = async () => {
    try {
      const updatedUser = await updateProfile(formData);
      setUser(updatedUser);
      setEditMode(false);
    } catch (error) {
      console.error('Failed to update profile', error);
      alert('Failed to update profile');
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="account-page">
      <h2>Account Details</h2>
      {editMode ? (
        <div className="edit-form">
          <label>Name:</label>
          <input name="name" value={formData.name || ''} onChange={handleChange} />
          <label>Email:</label>
          <input name="email" value={formData.email || ''} onChange={handleChange} />
          <label>Address:</label>
          <input name="address" value={formData.address || ''} onChange={handleChange} />
          <label>Phone:</label>
          <input name="phone" value={formData.phone || ''} onChange={handleChange} />
          <label>Payment Method:</label>
          <input name="paymentMethod" value={formData.paymentMethod || ''} onChange={handleChange} />
          <label>Shipping Address:</label>
          <input name="shippingAddress" value={formData.shippingAddress || ''} onChange={handleChange} />
          <button onClick={handleSave}>Save</button>
          <button onClick={() => setEditMode(false)}>Cancel</button>
        </div>
      ) : (
        <div className="profile-details">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Address:</strong> {user.address}</p>
          <p><strong>Phone:</strong> {user.phone}</p>
          <p><strong>Payment Method:</strong> {user.paymentMethod}</p>
          <p><strong>Shipping Address:</strong> {user.shippingAddress}</p>
          <button onClick={() => setEditMode(true)}>Edit</button>
        </div>
      )}
    </div>
  );
};

export default Account;

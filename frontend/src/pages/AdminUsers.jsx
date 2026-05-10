import React, { useState, useEffect } from 'react';
import { getAllUsers, updateUserStatus } from '../services/api';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const data = await getAllUsers();
            setUsers(data);
        } catch (err) {
            console.error('Failed to fetch users', err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        try {
            await updateUserStatus(userId, !currentStatus);
            fetchUsers();
        } catch (err) {
            alert('Failed to update user status');
        }
    };

    if (loading) return <div>Loading records...</div>;

    return (
        <div className="admin-users-page">
            <header className="admin-header">
                <h1>User & Seller Management</h1>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Phone</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id}>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>
                                    <span style={{ textTransform: 'capitalize' }}>{user.role}</span>
                                </td>
                                <td>{user.phone || '-'}</td>
                                <td>
                                    <span className={`admin-badge ${user.isActive ? 'badge-active' : 'badge-blocked'}`}>
                                        {user.isActive ? 'Active' : 'Blocked'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        onClick={() => handleToggleStatus(user._id, user.isActive)}
                                        className="admin-btn btn-block"
                                    >
                                        {user.isActive ? 'Block' : 'Unblock'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;

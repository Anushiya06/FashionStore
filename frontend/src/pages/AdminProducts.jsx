import React, { useState, useEffect } from 'react';
import { getAllProductsAdmin, approveProduct, deleteProductAdmin } from '../services/api';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await getAllProductsAdmin();
            setProducts(data);
        } catch (err) {
            console.error('Failed to fetch products', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await approveProduct(id);
            fetchProducts();
        } catch (err) {
            alert('Failed to approve product');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this product?')) return;
        try {
            await deleteProductAdmin(id);
            fetchProducts();
        } catch (err) {
            alert('Failed to delete product');
        }
    };

    if (loading) return <div>Loading catalog...</div>;

    return (
        <div className="admin-products-page">
            <header className="admin-header">
                <h1>Product Inventory</h1>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Seller</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product._id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <img src={product.images[0]} alt={product.name} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                                        <span>{product.name}</span>
                                    </div>
                                </td>
                                <td>{product.seller?.name}</td>
                                <td>₹{product.price.toLocaleString()}</td>
                                <td>
                                    <span className={`admin-badge ${product.isApproved ? 'badge-active' : 'badge-pending'}`}>
                                        {product.isApproved ? 'Approved' : 'Pending'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {!product.isApproved && (
                                            <button onClick={() => handleApprove(product._id)} className="admin-btn btn-approve">
                                                Approve
                                            </button>
                                        )}
                                        <button onClick={() => handleDelete(product._id)} className="admin-btn btn-block">
                                            Remove
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminProducts;

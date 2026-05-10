import React, { useState, useEffect } from 'react';
import { getSellerProducts, addSellerProduct, updateSellerProduct } from '../services/api';
import '../styles/seller-dashboard.css';

const SellerProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: 'men',
        description: '',
        images: [''],
        sizes: [{ size: 'M', stock: 10 }]
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await getSellerProducts();
            setProducts(data);
        } catch (err) {
            console.error('Failed to fetch products', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleStockChange = (index, value) => {
        const newSizes = [...formData.sizes];
        newSizes[index].stock = parseInt(value) || 0;
        setFormData({ ...formData, sizes: newSizes });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await addSellerProduct(formData);
            setShowModal(false);
            fetchProducts();
            setFormData({
                name: '', price: '', category: 'men', description: '', images: [''],
                sizes: [{ size: 'M', stock: 10 }]
            });
        } catch (err) {
            alert('Failed to add product');
        }
    };

    if (loading) return <div className="seller-main">Loading products...</div>;

    return (
        <div className="seller-products-page">
            <header className="seller-header">
                <div>
                    <h1>My Products</h1>
                    <p className="stat-label">Manage your inventory and add new items</p>
                </div>
                <button className="seller-btn btn-primary" onClick={() => setShowModal(true)}>
                    + Add New Product
                </button>
            </header>

            <div className="seller-table-container">
                <table className="seller-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(product => (
                            <tr key={product._id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <img src={product.images[0]} alt="" style={{ width: '40px', height: '40px', borderRadius: '4px' }} />
                                        <span>{product.name}</span>
                                    </div>
                                </td>
                                <td>{product.category}</td>
                                <td>₹{product.price}</td>
                                <td>{product.sizes.reduce((sum, s) => sum + s.stock, 0)}</td>
                                <td>
                                    <span className={`badge ${product.isApproved ? 'badge-success' : 'badge-pending'}`}>
                                        {product.isApproved ? 'Approved' : 'Pending Approval'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="product-form-modal">
                        <h2 style={{ marginBottom: '1.5rem' }}>Add New Product</h2>
                        <form onSubmit={handleSubmit} className="form-grid">
                            <div className="full-width">
                                <label className="stat-label">Product Name</label>
                                <input type="text" name="name" className="stat-card" style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem' }} value={formData.name} onChange={handleInputChange} required />
                            </div>
                            <div>
                                <label className="stat-label">Price</label>
                                <input type="number" name="price" className="stat-card" style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem' }} value={formData.price} onChange={handleInputChange} required />
                            </div>
                            <div>
                                <label className="stat-label">Category</label>
                                <select name="category" className="stat-card" style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem', backgroundColor: 'var(--seller-card)' }} value={formData.category} onChange={handleInputChange}>
                                    <option value="men">Men</option>
                                    <option value="women">Women</option>
                                    <option value="kids">Kids</option>
                                </select>
                            </div>
                            <div className="full-width">
                                <label className="stat-label">Description</label>
                                <textarea name="description" className="stat-card" style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem', minHeight: '80px' }} value={formData.description} onChange={handleInputChange}></textarea>
                            </div>
                            <div className="full-width">
                                <label className="stat-label">Image URL</label>
                                <input type="text" className="stat-card" style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem' }} value={formData.images[0]} onChange={(e) => setFormData({ ...formData, images: [e.target.value] })} placeholder="https://example.com/image.jpg" />
                            </div>
                            <div className="full-width">
                                <label className="stat-label">Initial Stock (Size M)</label>
                                <input type="number" className="stat-card" style={{ width: '100%', padding: '0.75rem', marginTop: '0.25rem' }} value={formData.sizes[0].stock} onChange={(e) => handleStockChange(0, e.target.value)} />
                            </div>
                            <div className="full-width" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="seller-btn btn-primary" style={{ flexGrow: 1 }}>Submit Product</button>
                                <button type="button" className="seller-btn btn-outline" style={{ flexGrow: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellerProducts;

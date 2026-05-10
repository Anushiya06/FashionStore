import React, { useState, useEffect } from 'react';
import { getProducts } from '../services/api';

const ConnectionTest = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <div>Loading products...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h2>Backend Connection Test</h2>
      <p>✅ Successfully connected to backend!</p>
      <h3>Products from Database:</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        {products.map((product) => (
          <div key={product._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
            <h4>{product.name}</h4>
            <p>Price: ₹{product.price}</p>
            <p>Category: {product.category}</p>
            <p>{product.description}</p>
            <p>Sizes: {product.sizes.join(', ')}</p>
            {product.trending && <span style={{ color: 'red', fontWeight: 'bold' }}>🔥 Trending</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConnectionTest;
import React from 'react';
import SellerSidebar from './SellerSidebar';
import '../styles/seller-dashboard.css';

const SellerLayout = ({ children }) => {
    return (
        <div className="seller-dashboard-container">
            <SellerSidebar />
            <main className="seller-main">
                {children}
            </main>
        </div>
    );
};

export default SellerLayout;

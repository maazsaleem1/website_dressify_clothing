import './StaticPage.css';

function Shipping() {
    return (
        <div className="static-page">
            <div className="static-page-container">
                <h1 className="static-page-title">Shipping & Handling</h1>
                <div className="static-page-content">
                    <p>We deliver across Pakistan. Orders are typically processed within 1–2 business days after confirmation.</p>
                    <h2 className="static-page-h2">Free shipping</h2>
                    <p>Enjoy free shipping on orders over Rs. 2,999. Below that threshold, standard delivery charges may apply and will be confirmed when we process your order.</p>
                    <h2 className="static-page-h2">Delivery time</h2>
                    <p>Most metro cities receive orders within 3–5 business days. Remote areas may take longer depending on courier availability.</p>
                    <h2 className="static-page-h2">Cash on delivery</h2>
                    <p>COD is available for eligible areas. Please keep the exact order amount ready for a smooth handover.</p>
                    <h2 className="static-page-h2">Questions</h2>
                    <p>Contact us at support@dressify.com or WhatsApp +92 334 3092263.</p>
                </div>
            </div>
        </div>
    );
}

export default Shipping;

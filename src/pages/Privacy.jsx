import './StaticPage.css';

function Privacy() {
    return (
        <div className="static-page">
            <div className="static-page-container">
                <h1 className="static-page-title">Privacy Policy</h1>
                <div className="static-page-content">
                    <p>Dressify respects your privacy. This policy explains what we collect and how we use it when you shop with us.</p>
                    <h2 className="static-page-h2">Information we collect</h2>
                    <p>We collect details you provide at checkout (name, phone, address, email) and order information needed to fulfill and support your purchase.</p>
                    <h2 className="static-page-h2">How we use it</h2>
                    <p>We use your information to process orders, arrange delivery, send order updates, and improve our storefront. We do not sell your personal data.</p>
                    <h2 className="static-page-h2">Sharing</h2>
                    <p>We may share necessary details with delivery partners and payment channels solely to complete your order.</p>
                    <h2 className="static-page-h2">Contact</h2>
                    <p>For privacy questions, email support@dressify.com.</p>
                </div>
            </div>
        </div>
    );
}

export default Privacy;

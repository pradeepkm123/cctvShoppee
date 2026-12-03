import React from 'react';
import PolicyLayout from '../Components/PolicyLayout';

const SECTIONS = [
  {
    id: 'section1',
    title: '1. General',
    content: (
      <>
        <p className="mb-2"><strong>1.1</strong> CCTV SHOPPEE is an online marketplace and service provider for CCTV cameras, NVR/DVR systems, accessories, and related electronics.</p>
        <p className="mb-2"><strong>1.2</strong> Use of the Platform and all transactions are governed by the laws of India.</p>
        <p className="mb-0"><strong>1.3</strong> We reserve the right to modify, suspend, or discontinue any part of the Platform without prior notice.</p>
      </>
    ),
  },
  {
    id: 'section2',
    title: '2. Eligibility',
    content: (
      <>
        <p className="mb-2"><strong>2.1</strong> Use of this Platform is available only to persons who can form a legally binding contract under the Indian Contract Act, 1872.</p>
        <p className="mb-0"><strong>2.2</strong> If you are under 18 years of age, you may use the Platform only with the involvement of a parent or guardian.</p>
      </>
    ),
  },
  {
    id: 'section3',
    title: '3. Account Registration',
    content: (
      <>
        <p className="mb-2"><strong>3.1</strong> To access certain features, you may be required to register an account by providing accurate and complete details.</p>
        <p className="mb-2"><strong>3.2</strong> You are responsible for maintaining the confidentiality of your login credentials and for all activities under your account.</p>
        <p className="mb-0"><strong>3.3</strong> You agree to notify us immediately of any unauthorized use of your account.</p>
      </>
    ),
  },
  {
    id: 'section4',
    title: '4. Products and Services',
    content: (
      <>
        <p className="mb-2"><strong>4.1</strong> All products listed on the Platform are described and displayed as accurately as possible. However, CCTV SHOPPEE does not guarantee that descriptions, images, or specifications are error-free.</p>
        <p className="mb-2"><strong>4.2</strong> We reserve the right to modify or discontinue products without prior notice.</p>
        <p className="mb-0"><strong>4.3</strong> All product prices are in Indian Rupees (INR) and inclusive/exclusive of applicable taxes as indicated.</p>
      </>
    ),
  },
  {
    id: 'section5',
    title: '5. Pricing and Payment',
    content: (
      <>
        <p className="mb-2"><strong>5.1</strong> Prices and availability of products are subject to change without notice.</p>
        <p className="mb-2"><strong>5.2</strong> We make every effort to ensure accurate pricing; however, in case of any pricing error, we reserve the right to cancel the order.</p>
        <p className="mb-2"><strong>5.3</strong> Payments can be made via debit/credit card, UPI, net banking, wallet, or Cash on Delivery (where available).</p>
        <p className="mb-0"><strong>5.4</strong> All payments are processed through secure, PCI-DSS-compliant payment gateways.</p>
      </>
    ),
  },
  {
    id: 'section6',
    title: '6. Order Acceptance and Cancellation',
    content: (
      <>
        <p className="mb-2"><strong>6.1</strong> Once you place an order, you will receive an order confirmation email or SMS.</p>
        <p className="mb-2"><strong>6.2</strong> Your order constitutes an offer to purchase, and we reserve the right to accept or reject it.</p>
        <p className="mb-2"><strong>6.3</strong> Orders may be cancelled by us due to reasons including stock unavailability, pricing errors, or payment issues.</p>
        <p className="mb-0"><strong>6.4</strong> You may cancel your order before dispatch, as per our Cancellation &amp; Return Policy.</p>
      </>
    ),
  },
  {
    id: 'section7',
    title: '7. Shipping and Delivery',
    content: (
      <>
        <p className="mb-2"><strong>7.1</strong> We aim to dispatch all confirmed orders within the estimated delivery timeline. However, delays may occur due to logistics or unforeseen circumstances.</p>
        <p className="mb-2"><strong>7.2</strong> Title and risk of loss for products pass to you upon delivery.</p>
        <p className="mb-0"><strong>7.3</strong> In case of delayed or failed delivery due to incorrect address or unavailability, re-delivery charges may apply.</p>
      </>
    ),
  },
  {
    id: 'section8',
    title: '8. Returns, Replacements, and Refunds',
    content: (
      <>
        <p className="mb-2"><strong>8.1</strong> Please refer to our separate Cancellation &amp; Return Policy for details on return eligibility and refund processing.</p>
        <p className="mb-0"><strong>8.2</strong> Refunds (if applicable) will be issued to the original payment method within the specified time frame.</p>
      </>
    ),
  },
  {
    id: 'section9',
    title: '9. Warranty and Installation',
    content: (
      <>
        <p className="mb-2"><strong>9.1</strong> All products sold by CCTV SHOPPEE come with standard manufacturer warranty unless otherwise stated.</p>
        <p className="mb-2"><strong>9.2</strong> Warranty coverage is subject to the manufacturer&apos;s terms and may exclude physical damage, misuse, or unauthorized repair.</p>
        <p className="mb-0"><strong>9.3</strong> Installation and configuration services may be provided separately upon request, either by our technicians or authorized partners.</p>
      </>
    ),
  },
  {
    id: 'section10',
    title: '10. User Conduct',
    content: (
      <>
        <p className="mb-2">You agree not to:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li>Use the Platform for unlawful or fraudulent purposes.</li>
          <li>Upload viruses, malware, or harmful scripts.</li>
          <li>Violate intellectual property rights of CCTV SHOPPEE or others.</li>
          <li>Post offensive, abusive, or misleading content.</li>
          <li>Attempt to gain unauthorized access to our systems.</li>
        </ul>
        <p className="mb-0">Violation of these rules may result in suspension or termination of your account.</p>
      </>
    ),
  },
  {
    id: 'section11',
    title: '11. Intellectual Property',
    content: (
      <>
        <p className="mb-2"><strong>11.1</strong> All trademarks, logos, product images, and content on the Platform are the property of CCTV SHOPPEE or their respective owners.</p>
        <p className="mb-0"><strong>11.2</strong> You may not copy, reproduce, or modify any part of the Platform without prior written permission.</p>
      </>
    ),
  },
  {
    id: 'section12',
    title: '12. Third-Party Links',
    content: (
      <p className="mb-0">
        Our Platform may include links to external websites (e.g., courier, payment, or service partners). We are not responsible for the content, reliability, or privacy practices of such third-party sites.
      </p>
    ),
  },
  {
    id: 'section13',
    title: '13. Limitation of Liability',
    content: (
      <>
        <p className="mb-2"><strong>13.1</strong> To the maximum extent permitted by law, CCTV SHOPPEE shall not be liable for any indirect, incidental, or consequential damages arising from the use or inability to use our Platform or products.</p>
        <p className="mb-0"><strong>13.2</strong> Our total aggregate liability shall not exceed the amount paid by you for the specific order that gave rise to the claim.</p>
      </>
    ),
  },
  {
    id: 'section14',
    title: '14. Indemnification',
    content: (
      <p className="mb-0">
        You agree to indemnify and hold harmless CCTV SHOPPEE, its employees, affiliates, and partners from any claims, losses, or damages resulting from your violation of these Terms or misuse of the Platform.
      </p>
    ),
  },
  {
    id: 'section15',
    title: '15. Privacy',
    content: (
      <p className="mb-0">
        Your use of the Platform is also governed by our Privacy Policy, which outlines how your data is collected and used.
      </p>
    ),
  },
  {
    id: 'section16',
    title: '16. Termination',
    content: (
      <p className="mb-0">
        We may suspend or terminate your access if you violate these Terms or engage in fraudulent or unlawful activities. Upon termination, your right to use the Platform will immediately cease.
      </p>
    ),
  },
  {
    id: 'section17',
    title: '17. Governing Law and Jurisdiction',
    content: (
      <p className="mb-0">
        These Terms are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the courts in Chennai, Tamil Nadu, India.
      </p>
    ),
  },
  {
    id: 'section18',
    title: '18. Contact Information',
    content: (
      <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px' }}>
        <p className="mb-1"><strong>CCTV SHOPPEE</strong></p>
        <p className="mb-1">Email: <a href="mailto:support@cctvshoppee.com" style={{ color: '#2874F0', textDecoration: 'none' }}>support@cctvshoppee.com</a></p>
        <p className="mb-1">Phone: <a href="tel:+917418667333" style={{ color: '#2874F0', textDecoration: 'none' }}>+91 7418667333</a></p>
        <p className="mb-0">Address: 173, New Military Road, Kannigapuram, TNHB MIG V Block, Avadi, Tamil Nadu - 600054</p>
      </div>
    ),
  },
];

export default function TermsAndConditions() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      badge="Legal Agreement"
      lastUpdated="November 2025"
      currentPath="/term-conditions"
      intro={
        <>
          <p className="mb-2">
            Welcome to CCTV SHOPPEE (&quot;Company,&quot; &quot;we,&quot; &quot;our,&quot; &quot;us&quot;). These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to and use of our website <strong>www.cctvshoppee.com</strong>, mobile site, or mobile application (collectively referred to as the &quot;Platform&quot;).
          </p>
          <p className="mb-0">
            By accessing or using the Platform, you agree to be bound by these Terms. Please read them carefully before using our services. If you do not agree, you may not access or use our Platform.
          </p>
        </>
      }
      sections={SECTIONS}
    />
  );
}

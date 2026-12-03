import React from 'react';
import PolicyLayout from '../Components/PolicyLayout';

const SECTIONS = [
  {
    id: 'section1',
    title: '1. Collection of Your Information',
    content: (
      <>
        <p className="mb-2">
          When you use our Platform, we collect information that you provide from time to time. Once you share personal data, you are not anonymous to us. You always have the option not to provide certain information by choosing not to use a specific service or feature.
        </p>
        <p className="mb-2">We collect and store:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li><strong>Personal Information:</strong> name, phone number, email address, billing and shipping address, payment method details, and any communication you share with us.</li>
          <li><strong>Automatically Collected Information:</strong> your device type, browser, IP address, location, pages visited, and cookies for session management and analytics.</li>
          <li><strong>Communication Data:</strong> messages, emails, or feedback shared with our support team.</li>
          <li><strong>Order &amp; Transaction Data:</strong> information about items purchased, payment mode, and delivery preferences.</li>
        </ul>
        <p className="mb-0">
          We may analyze your data (such as purchase history, browsing patterns, and preferences) to improve your shopping experience and personalize our offers.
        </p>
      </>
    ),
  },
  {
    id: 'section2',
    title: '2. Use of Your Information',
    content: (
      <>
        <p className="mb-2">We use your personal data to:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li>Process and fulfill your orders, and deliver products or services.</li>
          <li>Communicate about orders, shipments, offers, and promotions.</li>
          <li>Improve our Platform, user interface, and customer service.</li>
          <li>Detect and prevent fraud, unauthorized access, or illegal activities.</li>
          <li>Provide technical support and resolve disputes.</li>
          <li>Comply with legal and regulatory obligations.</li>
        </ul>
        <p className="mb-0">
          With your consent, we may send you marketing or promotional communications. You can opt out at any time.
        </p>
      </>
    ),
  },
  {
    id: 'section3',
    title: '3. Cookies and Tracking Technologies',
    content: (
      <>
        <p className="mb-2">
          We use cookies and similar tools to improve user experience, measure website performance, and remember your preferences.
        </p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li><strong>Session Cookies</strong> help you stay logged in and expire when you close your browser.</li>
          <li><strong>Analytical Cookies</strong> (e.g., Google Analytics) help us understand site traffic and improve our services.</li>
        </ul>
        <p className="mb-0">
          You can disable cookies via your browser settings, though some features of the site may not function properly.
        </p>
      </>
    ),
  },
  {
    id: 'section4',
    title: '4. Sharing of Personal Data',
    content: (
      <>
        <p className="mb-2">We do not sell or rent your personal data. We may share limited information with:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li><strong>Delivery &amp; Logistics Partners:</strong> for product shipping and tracking.</li>
          <li><strong>Payment Gateways:</strong> to securely process your transactions.</li>
          <li><strong>Service Providers:</strong> IT support, analytics, and marketing agencies under confidentiality obligations.</li>
          <li><strong>Legal Authorities:</strong> when required to comply with law or prevent fraud.</li>
        </ul>
        <p className="mb-0">
          If our business merges or is acquired, your data may be transferred to the new entity subject to this same Privacy Policy.
        </p>
      </>
    ),
  },
  {
    id: 'section5',
    title: '5. Data Security',
    content: (
      <>
        <p className="mb-2">We use industry-standard measures such as:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li>SSL encryption for all transactions.</li>
          <li>Restricted data access by authorized personnel only.</li>
          <li>Regular system monitoring and firewalls.</li>
        </ul>
        <p className="mb-0">
          While we take all precautions, no system is completely secure, and we cannot guarantee absolute protection against unauthorized access.
        </p>
      </>
    ),
  },
  {
    id: 'section6',
    title: '6. Your Rights & Choices',
    content: (
      <>
        <p className="mb-2">You have the right to:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li>Access, review, and correct your stored information.</li>
          <li>Request deletion of your personal data (except where legally required to retain it).</li>
          <li>Opt out of marketing communications.</li>
          <li>Withdraw previously given consent.</li>
        </ul>
        <p className="mb-0">
          To exercise your rights, please email us at{' '}
          <a href="mailto:privacy@cctvshoppee.com" style={{ color: '#2874F0', textDecoration: 'none' }}>privacy@cctvshoppee.com</a>.
        </p>
      </>
    ),
  },
  {
    id: 'section7',
    title: '7. Retention of Information',
    content: (
      <>
        <p className="mb-2">We retain your data only for as long as necessary to:</p>
        <ul className="mb-2" style={{ paddingLeft: '20px' }}>
          <li>Complete transactions and provide after-sales support.</li>
          <li>Comply with legal, accounting, and warranty obligations.</li>
        </ul>
        <p className="mb-0">After this period, your data is securely deleted or anonymized.</p>
      </>
    ),
  },
  {
    id: 'section8',
    title: '8. Third-Party Links',
    content: (
      <p className="mb-0">
        Our Platform may contain links to external websites such as courier partners or payment gateways. We are not responsible for their privacy practices. Please review their policies before sharing your information.
      </p>
    ),
  },
  {
    id: 'section9',
    title: "9. Children's Information",
    content: (
      <p className="mb-0">
        Our services are intended only for individuals aged 18 and above. We do not knowingly collect personal data from minors. If such data is found, we will delete it immediately.
      </p>
    ),
  },
  {
    id: 'section10',
    title: '10. Advertisements & Marketing',
    content: (
      <p className="mb-0">
        We may partner with third-party service providers to display advertisements or run promotions relevant to your interests. These partners may use cookies but do not receive your personal details like name or contact number. You can opt out of personalized ads through your device or browser settings.
      </p>
    ),
  },
  {
    id: 'section11',
    title: '11. Changes to This Policy',
    content: (
      <p className="mb-0">
        CCTV SHOPPEE reserves the right to modify or update this Privacy Policy at any time. The &quot;Last Updated&quot; date at the top reflects the most recent changes. Continued use of our Platform after updates means you accept the revised terms.
      </p>
    ),
  },
  {
    id: 'section12',
    title: '12. Contact & Grievance Officer',
    content: (
      <>
        <p className="mb-2">
          In compliance with the Information Technology Act, 2000 and applicable rules, our Grievance Officer details are below:
        </p>
        <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px', marginBottom: '12px' }}>
          <p className="mb-1"><strong>CCTV SHOPPEE</strong></p>
          <p className="mb-1">Designation: Privacy &amp; Compliance Officer</p>
          <p className="mb-1">173, New Military Road, Kannigapuram, TNHB MIG V Block, Avadi, Tamil Nadu - 600054</p>
          <p className="mb-1">Email: <a href="mailto:privacy@cctvshoppee.com" style={{ color: '#2874F0', textDecoration: 'none' }}>privacy@cctvshoppee.com</a></p>
          <p className="mb-0">Phone: <a href="tel:+917418667333" style={{ color: '#2874F0', textDecoration: 'none' }}>+91 7418667333</a></p>
        </div>
        <p className="mb-0">
          For product or service-related support, please reach our customer support team at{' '}
          <a href="mailto:support@cctvshoppee.com" style={{ color: '#2874F0', textDecoration: 'none' }}>support@cctvshoppee.com</a>.
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      badge="Data & Privacy"
      lastUpdated="November 2025"
      currentPath="/privacy-policy"
      intro={
        <>
          <p className="mb-2">
            <strong>Disclaimer:</strong> In case of any discrepancy or difference, the English version of this Privacy Policy will take precedence over any translation.
          </p>
          <p className="mb-2">
            We, at CCTV SHOPPEE (&quot;Company&quot;, &quot;we&quot;, &quot;our&quot;, &quot;us&quot;), value the trust you place in us and recognize the importance of secure transactions and information privacy. This Privacy Policy explains how CCTV SHOPPEE and its affiliates collect, use, share, and protect your personal data when you visit or make a purchase through our website <strong>www.cctvshoppee.com</strong>, our mobile application, or any other related platform.
          </p>
          <p className="mb-0">
            By visiting or using our Platform, you agree to this Privacy Policy and the Terms of Use. If you do not agree, please do not use or access our Platform.
          </p>
        </>
      }
      sections={SECTIONS}
    />
  );
}

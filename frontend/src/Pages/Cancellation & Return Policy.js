import React from 'react';
import PolicyLayout from '../Components/PolicyLayout';

const SECTIONS = [
  {
    id: 'cancellation',
    groupLabel: 'Cancellation Policy',
    title: '1. Order Cancellation Before Shipping',
    content: (
      <p className="mb-0">
        You may cancel your order any time before it has been dispatched from our warehouse. Once the order is marked as &quot;Shipped&quot;, cancellation is no longer available via self-service.
      </p>
    ),
  },
  {
    id: 'freeCancellation',
    groupLabel: 'Cancellation Policy',
    title: '2. Free Cancellation Window',
    content: (
      <p className="mb-0">
        Cancellations requested within 24 hours of order placement (and before dispatch) will be processed free of charge.
      </p>
    ),
  },
  {
    id: 'afterCancellation',
    groupLabel: 'Cancellation Policy',
    title: '3. Cancellation After Free Window',
    content: (
      <p className="mb-0">
        If you request cancellation after the free window but before dispatch, a nominal cancellation fee may apply to cover handling, packaging or logistic costs. (This fee will be communicated to you at cancellation request time.)
      </p>
    ),
  },
  {
    id: 'dispatchCancellation',
    groupLabel: 'Cancellation Policy',
    title: '4. Cancellation After Dispatch / On Delivery',
    content: (
      <p className="mb-0">
        After the order has been dispatched or is out for delivery, cancellation via our system is not permitted. You may refuse the delivery when the courier arrives — this will count as a return (see Return Policy below).
      </p>
    ),
  },
  {
    id: 'refunds',
    groupLabel: 'Cancellation Policy',
    title: '5. Refunds for Cancellations',
    content: (
      <>
        <p className="mb-2"><strong>Prepaid orders:</strong> Once cancellation is confirmed, refund will be initiated to the original payment method.</p>
        <p className="mb-2"><strong>Cash on Delivery (COD) orders:</strong> Since no prepaid amount was collected, no refund is needed.</p>
        <p className="mb-0"><strong>Refund processing time:</strong> Generally within 5–7 business days (or 1–2 business days for UPI) depending on your bank or payment provider.</p>
      </>
    ),
  },
  {
    id: 'sellerCancellations',
    groupLabel: 'Cancellation Policy',
    title: '6. Seller / Store-Initiated Cancellations',
    content: (
      <p className="mb-0">
        If we cancel your order (e.g., due to out-of-stock, logistic issues), you will be notified and you will receive a full refund (if prepaid) without any deduction.
      </p>
    ),
  },
  {
    id: 'eligibility',
    groupLabel: 'Return & Exchange Policy',
    title: '7. Eligibility for Returns / Exchanges',
    content: (
      <>
        <p className="mb-2">Items purchased from CCTV SHOPPEE are eligible for return or exchange if any of the following apply:</p>
        <p className="mb-2">The item is defective, damaged in transit, or not as described.</p>
        <p className="mb-0">
          <strong>Note:</strong> Products must be returned in unused condition, with all original packaging, accessories, manuals, and seal (if applicable).
        </p>
      </>
    ),
  },
  {
    id: 'returnWindow',
    groupLabel: 'Return & Exchange Policy',
    title: '8. Return Window',
    content: (
      <>
        <p className="mb-2"><strong>Electronics &amp; CCTV Equipment:</strong> You have 7 calendar days from the date of delivery to initiate a return request.</p>
        <p className="mb-0"><strong>Accessories &amp; Consumables:</strong> We may offer a shorter return window (for example, 3–5 days). The exact window will be clearly specified on the product page/checkout if different.</p>
      </>
    ),
  },
  {
    id: 'nonReturnable',
    groupLabel: 'Return & Exchange Policy',
    title: '9. Non-Returnable Items',
    content: (
      <p className="mb-0">
        Some categories may be non-returnable, for example: items that have been installed, or items marked &quot;non-returnable&quot; on the product page. Please check the product listing before purchase.
      </p>
    ),
  },
  {
    id: 'initiateReturn',
    groupLabel: 'Return & Exchange Policy',
    title: '10. How to Initiate a Return / Exchange',
    content: (
      <>
        <p className="mb-2">1. Log in to your account, go to <strong>My Orders</strong>, select the item, and click <strong>Return / Exchange</strong>.</p>
        <p className="mb-2">2. Provide the reason for return, attach photos showing the defect/damage, and enter your bank details if opting for a refund.</p>
        <p className="mb-0">3. Our team will review your request and schedule a pickup (or instruct you on drop-off) at no extra cost if approved.</p>
      </>
    ),
  },
  {
    id: 'condition',
    groupLabel: 'Return & Exchange Policy',
    title: '11. Condition of Return',
    content: (
      <>
        <p className="mb-2">The product must be in its original condition, with all accessories, manuals, and packaging intact.</p>
        <p className="mb-0">
          If the returned item is found used, missing components, damaged beyond the reported issue, or not in the original packaging, CCTV SHOPPEE reserves the right to reject the return or apply a restocking/conversion fee.
        </p>
      </>
    ),
  },
  {
    id: 'processing',
    groupLabel: 'Return & Exchange Policy',
    title: '12. Refunds / Exchange Processing',
    content: (
      <>
        <p className="mb-2">Once we receive the returned item and inspect it, we will process your refund or dispatch your replacement/exchange.</p>
        <p className="mb-2">Refunds will be credited via the original payment method and typically processed within 5–7 business days after approval.</p>
        <p className="mb-0">If you choose exchange, we will dispatch the replacement once the returned item is approved/received.</p>
      </>
    ),
  },
  {
    id: 'shippingCosts',
    groupLabel: 'Return & Exchange Policy',
    title: '13. Shipping Costs & Restocking Fees',
    content: (
      <>
        <p className="mb-2">If the return is due to our error (wrong item, defective item, damage), we will bear the return shipping cost and no restocking fee will apply.</p>
        <p className="mb-0">If the return is due to &quot;change of mind&quot; (if allowed for that category) or incorrect purchase, you may be responsible for the return shipping and any restocking fee that may apply.</p>
      </>
    ),
  },
];

export default function CancellationAndReturnPolicy() {
  return (
    <PolicyLayout
      title="Cancellation & Return Policy"
      badge="Orders & Refunds"
      lastUpdated="November 2025"
      currentPath="/cancellation-return"
      intro={
        <p className="mb-0">
          At CCTV SHOPPEE, we strive to ensure complete satisfaction with every surveillance purchase. Review our cancellation windows, return eligibility, and refund processing timelines below.
        </p>
      }
      sections={SECTIONS}
    />
  );
}

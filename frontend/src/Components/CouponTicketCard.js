import React, { useState } from 'react';

/**
 * Ticket-style promotional coupon card with a vertical left discount stub,
 * perforated edge notches, green savings highlight, dashed divider, and
 * expandable "+ MORE" terms toggle.
 */
const CouponTicketCard = ({
  code,
  stubLabel,
  title,
  highlightText,
  description,
  moreDetails = [],
  actionLabel,
  onAction,
  actionDisabled = false,
  actionColor = '#FC570B',
  rightHeaderExtra = null,
  notchColor = '#F5F7FA',
  compact = false,
}) => {
  const [expanded, setExpanded] = useState(false);

  const notchPositions = ['24%', '50%', '76%'];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'stretch',
        backgroundColor: '#FFFFFF',
        borderRadius: '14px',
        overflow: 'hidden',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.07)',
        border: '1px solid #EEF2F6',
        width: '100%',
      }}
    >
      {/* Left Vertical Orange Ticket Stub */}
      <div
        style={{
          width: compact ? '38px' : '44px',
          flexShrink: 0,
          backgroundColor: '#FC570B',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px 0',
        }}
      >
        {notchPositions.map((topPos) => (
          <span
            key={topPos}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '-6px',
              top: topPos,
              transform: 'translateY(-50%)',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: notchColor,
            }}
          />
        ))}
        <span
          style={{
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: compact ? '12px' : '14px',
            letterSpacing: '0.8px',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            userSelect: 'none',
          }}
        >
          {stubLabel}
        </span>
      </div>

      {/* Right White Ticket Body */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: compact ? '12px 14px' : '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Top Header Row: Code + Optional Countdown + Action Button */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: compact ? '22px' : '24px',
                  height: compact ? '22px' : '24px',
                  borderRadius: '6px',
                  backgroundColor: '#FFF7ED',
                  border: '1px solid #FED7AA',
                  color: '#FC570B',
                  flexShrink: 0,
                }}
              >
                <i className="las la-tag" style={{ fontSize: compact ? '13px' : '15px' }}></i>
              </span>
              <span
                style={{
                  fontWeight: 800,
                  fontSize: compact ? '15px' : '17px',
                  color: '#1F2937',
                  letterSpacing: '0.4px',
                  wordBreak: 'break-word',
                }}
              >
                {code}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginLeft: 'auto',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
              }}
            >
              {rightHeaderExtra}
              {actionLabel && onAction && (
                <button
                  type="button"
                  onClick={onAction}
                  disabled={actionDisabled}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px 6px',
                    color: actionDisabled ? '#9CA3AF' : actionColor,
                    fontWeight: 800,
                    fontSize: compact ? '12.5px' : '13.5px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    cursor: actionDisabled ? 'not-allowed' : 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {actionLabel}
                </button>
              )}
            </div>
          </div>

          {/* Green Savings Highlight */}
          {highlightText && (
            <div
              style={{
                marginTop: '6px',
                fontSize: compact ? '13px' : '14px',
                fontWeight: 600,
                color: '#16A34A',
                lineHeight: 1.35,
              }}
            >
              {highlightText}
            </div>
          )}

          {/* Dashed Divider */}
          <div
            style={{
              margin: compact ? '10px 0' : '12px 0',
              borderTop: '1px dashed #E2E8F0',
            }}
          />

          {/* Description */}
          {(title || description) && (
            <p
              style={{
                margin: 0,
                fontSize: compact ? '12.5px' : '13.5px',
                color: '#6B7280',
                lineHeight: 1.45,
              }}
            >
              {description || title}
            </p>
          )}
        </div>

        {/* + MORE Toggle & Expandable Details */}
        {moreDetails.length > 0 && (
          <div style={{ marginTop: compact ? '8px' : '10px' }}>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                fontSize: compact ? '11.5px' : '12px',
                fontWeight: 800,
                color: '#374151',
                letterSpacing: '0.4px',
                cursor: 'pointer',
              }}
            >
              {expanded ? '- LESS' : '+ MORE'}
            </button>

            {expanded && (
              <ul
                style={{
                  margin: '8px 0 0',
                  paddingLeft: '16px',
                  fontSize: compact ? '11.5px' : '12.5px',
                  color: '#4B5563',
                  lineHeight: 1.55,
                }}
              >
                {moreDetails.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CouponTicketCard;

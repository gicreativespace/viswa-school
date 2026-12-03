import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import './App.css';

function Footer() {
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [isLongPress, setIsLongPress] = useState(false);
  const pressTimer = useRef(null);

  const handlePressStart = () => {
    setIsLongPress(false);
    pressTimer.current = setTimeout(() => {
      setIsLongPress(true);
      navigate('/super-admin-login'); 
    }, 800);
  };

  const handlePressEnd = () => {
    if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; }
  };

  const handleClick = () => { if (!isLongPress) setShowPopup(true); };

  return (
    <>
      <footer className="footer" onClick={handleClick} onMouseDown={handlePressStart} onMouseUp={handlePressEnd} onMouseLeave={handlePressEnd} onTouchStart={handlePressStart} onTouchEnd={handlePressEnd}>
        <p>@GI Creative Space</p>
      </footer>
      {showPopup && createPortal(
        <div className="popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <p className="popup-text">For your digital needs, contact us.</p>
            <a href="https://wa.me/918985361991" target="_blank" rel="noreferrer" className="whatsapp-btn">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" style={{ marginRight: '10px' }}>
                <path fill="#fff" d="M4.868,43.303l2.694-9.835C5.9,30.59,5.026,27.324,5.027,23.979C5.032,13.514,13.548,5,24.014,5c5.079,0,9.852,1.979,13.438,5.566c3.584,3.588,5.558,8.364,5.559,13.438c-0.004,10.465-8.522,18.98-18.986,18.98c-0.001,0-0.002,0-0.003,0h-0.008c-3.177-0.001-6.3-0.798-9.073-2.311L4.868,43.303z"/>
                <path fill="#25D366" d="M24.014,7c-9.374,0-17,7.626-17,17c0,3.032,0.8,5.95,2.312,8.526l-1.543,5.639l5.818-1.524c2.486,1.375,5.309,2.103,8.213,2.104h0.006c9.374,0,17-7.626,17-17C38.82,14.626,31.4,7,24.014,7z"/>
                <path fill="#fff" d="M18.628,15.064c-0.373-0.83-0.767-0.846-1.122-0.861c-0.291-0.013-0.624-0.012-0.957-0.012c-0.333,0-0.874,0.125-1.332,0.624c-0.458,0.499-1.748,1.707-1.748,4.162c0,2.455,1.79,4.827,2.04,5.161c0.249,0.333,3.469,5.548,8.458,7.542c4.148,1.657,4.99,1.328,5.89,1.245c0.9-0.083,2.905-1.187,3.32-2.335c0.416-1.148,0.416-2.13,0.291-2.336c-0.125-0.207-0.457-0.332-0.957-0.582c-0.5-0.249-2.905-1.434-3.355-1.6c-0.45-0.166-0.78-0.249-1.113,0.249c-0.333,0.5-1.288,1.6-1.58,1.933c-0.291,0.332-0.582,0.374-1.082,0.125c-0.5-0.249-2.111-0.778-4.021-2.481c-1.485-1.322-2.488-2.955-2.779-3.455c-0.291-0.5-0.031-0.77,0.219-1.018c0.223-0.222,0.499-0.582,0.748-0.873c0.249-0.291,0.333-0.499,0.499-0.832c0.166-0.332,0.083-0.624-0.042-0.873C19.003,16.147,18.628,15.064,18.628,15.064z"/>
              </svg>
              WhatsApp Us
            </a>
            <button className="close-popup" onClick={() => setShowPopup(false)}>Close</button>
          </div>
        </div>, document.body
      )}
    </>
  );
}
export default Footer;
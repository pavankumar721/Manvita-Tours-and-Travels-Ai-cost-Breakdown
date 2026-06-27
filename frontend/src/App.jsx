import { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Generator from './pages/Generator';
import Templates from './pages/Templates';
import History from './pages/History';
import HistoryDetail from './pages/HistoryDetail';
import Admin from './pages/Admin';
import Login from './pages/Login';
import Signup from './pages/Signup';

// Ambient Spotlight System (Preserves normal system cursor while maintaining premium background glow)
const CustomCursorAndGlow = () => {
  const glowRef = useRef(null);

  useEffect(() => {
    // Only activate custom spotlight glow on fine-pointer devices (desktops)
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    let targetX = 0;
    let targetY = 0;
    let isMoving = false;
    let rafId = null;

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isMoving) {
        isMoving = true;
        tick();
      }
    };

    const tick = () => {
      // Position background spotlight glow
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate3d(-50%, -50%, 0)`;
        glowRef.current.style.opacity = '1';
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleMouseOver = (e) => {
      const isInteractive = e.target.closest(
        'button, a, input, select, textarea, .template-card, .history-card, .star-rating-star, .tone-btn, .quick-template-pill, .btn-icon-circle, [role="button"], .nav-item'
      );

      if (isInteractive) {
        glowRef.current?.classList.add('hovered');
      } else {
        glowRef.current?.classList.remove('hovered');
      }
    };

    const handleMouseLeave = () => {
      if (glowRef.current) glowRef.current.style.opacity = '0';
      isMoving = false;
      if (rafId) cancelAnimationFrame(rafId);
    };

    const handleMouseEnter = () => {
      if (glowRef.current) glowRef.current.style.opacity = '1';
      if (!isMoving) {
        isMoving = true;
        tick();
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div id="cursor-bg-glow" ref={glowRef} />
  );
};


function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const logged = localStorage.getItem('manivtha_logged_in') === 'true';
    if (logged && !localStorage.getItem('manivtha_username')) {
      localStorage.setItem('manivtha_username', 'admin');
    }
    return logged;
  });
  const [isSigningUp, setIsSigningUp] = useState(false);

  // Sync dark mode class on body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
    }
  }, [darkMode]);



  const handleLogin = (username, password) => {
    // Check default admin account
    if (username === 'admin' && password === 'password') {
      localStorage.setItem('manivtha_logged_in', 'true');
      localStorage.setItem('manivtha_username', 'admin');
      setIsLoggedIn(true);
      return true;
    }

    // Check registered accounts in localStorage
    const storedUsers = localStorage.getItem('manivtha_users');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        const user = users.find(
          (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
        );
        if (user) {
          localStorage.setItem('manivtha_logged_in', 'true');
          localStorage.setItem('manivtha_username', user.username);
          setIsLoggedIn(true);
          return true;
        }
      } catch (err) {
        console.error('Error parsing stored users:', err);
      }
    }
    return false;
  };

  const handleSignup = (username, password) => {
    // Hardcoded check to prevent overwriting 'admin'
    if (username.toLowerCase() === 'admin') {
      return { success: false, message: 'Username "admin" is reserved.' };
    }

    const storedUsers = localStorage.getItem('manivtha_users') || '[]';
    try {
      const users = JSON.parse(storedUsers);
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        return { success: false, message: 'Username is already taken.' };
      }
      users.push({ username, password });
      localStorage.setItem('manivtha_users', JSON.stringify(users));
      return { success: true };
    } catch (err) {
      console.error('Error during signup:', err);
      return { success: false, message: 'Failed to create account.' };
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('manivtha_logged_in');
    localStorage.removeItem('manivtha_username');
    setIsLoggedIn(false);
  };

  return (
    <Router>
      <div className="app-container">
        {/* Background Spotlight and Styled Cursor */}
        <CustomCursorAndGlow />

        {/* Parallax Background Glow Particles */}
        <div className="background-particles">
          <div className="bubble bubble-1"></div>
          <div className="bubble bubble-2"></div>
          <div className="bubble bubble-3"></div>
          <div className="bubble bubble-4"></div>
        </div>

        {!isLoggedIn ? (
          isSigningUp ? (
            <Signup onSignup={handleSignup} onToggle={() => setIsSigningUp(false)} />
          ) : (
            <Login onLogin={handleLogin} onToggle={() => setIsSigningUp(true)} />
          )
        ) : (
          <>
            <Sidebar 
              darkMode={darkMode} 
              setDarkMode={setDarkMode} 
              handleLogout={handleLogout}
            />
            
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Generator />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="/history" element={<History />} />
                <Route path="/history/:id" element={<HistoryDetail />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </>
        )}
      </div>
    </Router>
  );
}

export default App;

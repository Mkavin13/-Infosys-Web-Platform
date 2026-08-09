import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid, BarChart, Bar, LineChart, Line } from 'recharts';
import { Leaf, Calendar, Zap, Award, Trophy, Trash2, Plus, X, TrendingDown, Users, LogOut, Briefcase, Globe, RefreshCw, TrendingUp, ChevronRight, Shield, Clock, Apple, ShoppingBag, Car, Sun, Moon, Bot, Sparkles, Send, Copy, Check, RotateCcw, Utensils, Bike, Lightbulb, ShoppingBasket, CloudSun, Sunset, Sunrise, Droplets, Eye, Activity, Info, Flame, Crown, Medal } from 'lucide-react';
import DownloadCsrReport from './components/DownloadCsrReport';
import LanguageSelector from './components/LanguageSelector';
import { useTranslation } from 'react-i18next';
const API_BASE = 'http://localhost:8081/api';

// ─── Google OAuth2 Configuration ──────────────────────────────────────────────
const GOOGLE_CLIENT_ID = '187334985650-4i3chk5boohhlta7cmlop4eeike7hrbo.apps.googleusercontent.com';

// Factor coefficient values for client-side live calculator preview
const EMISSION_COEFFICIENTS = {
  TRANSPORT: {
    CAR_PETROL: {
      factor: 0.18,
      unit: 'KM',
      name: 'Petrol Car'
    },
    CAR_DIESEL: {
      factor: 0.17,
      unit: 'KM',
      name: 'Diesel Car'
    },
    CAR_ELECTRIC: {
      factor: 0.05,
      unit: 'KM',
      name: 'Electric Car'
    },
    FLIGHT_SHORT: {
      factor: 0.15,
      unit: 'KM',
      name: 'Short-Haul Flight'
    },
    FLIGHT_LONG: {
      factor: 0.11,
      unit: 'KM',
      name: 'Long-Haul Flight'
    },
    PUBLIC_TRANSIT: {
      factor: 0.03,
      unit: 'KM',
      name: 'Public Transit'
    }
  },
  ELECTRICITY: {
    GRID_COAL: {
      factor: 0.85,
      unit: 'KWH',
      name: 'Coal-heavy Grid'
    },
    GRID_MIX: {
      factor: 0.45,
      unit: 'KWH',
      name: 'Standard Grid Mix'
    },
    RENEWABLE: {
      factor: 0.02,
      unit: 'KWH',
      name: 'Renewable Power'
    }
  },
  FOOD: {
    MEAT_BEEF: {
      factor: 6.0,
      unit: 'SERVINGS',
      name: 'Beef / Lamb Meal'
    },
    MEAT_POULTRY: {
      factor: 1.5,
      unit: 'SERVINGS',
      name: 'Chicken / Pork Meal'
    },
    VEGETARIAN: {
      factor: 0.5,
      unit: 'SERVINGS',
      name: 'Vegetarian Meal'
    },
    VEGAN: {
      factor: 0.25,
      unit: 'SERVINGS',
      name: 'Vegan Meal'
    }
  },
  SHOPPING: {
    CLOTHING: {
      factor: 0.15,
      unit: 'USD',
      name: 'Clothing / Textiles'
    },
    ELECTRONICS: {
      factor: 0.35,
      unit: 'USD',
      name: 'Consumer Electronics'
    },
    APPLIANCES: {
      factor: 0.25,
      unit: 'USD',
      name: 'Home Appliances'
    },
    GENERAL_GOODS: {
      factor: 0.08,
      unit: 'USD',
      name: 'General Retails / Groceries'
    }
  }
};
const CATEGORY_COLORS = {
  TRANSPORT: '#ff007f',
  // pink/magenta
  ELECTRICITY: '#ff9f00',
  // orange/amber
  FOOD: '#84cc16',
  // green/lime
  SHOPPING: '#10b981',
  // emerald green
  OVERALL: '#00f0ff' // cyan
};
const BADGE_DEFINITIONS = [{
  id: 'earth_savior',
  name: 'Earth Savior',
  icon: '🌍',
  description: 'Awarded to the #1 user on the global leaderboard.',
  gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
  glow: 'rgba(255, 215, 0, 0.5)'
}, {
  id: 'climate_guardian',
  name: 'Climate Guardian',
  icon: '🛡️',
  description: 'Awarded to the #2 user on the global leaderboard.',
  gradient: 'linear-gradient(135deg, #C0C0C0 0%, #A9A9A9 100%)',
  glow: 'rgba(192, 192, 192, 0.5)'
}, {
  id: 'eco_warrior',
  name: 'Eco Warrior',
  icon: '⚔️',
  description: 'Awarded to the #3 user on the global leaderboard.',
  gradient: 'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)',
  glow: 'rgba(205, 127, 50, 0.5)'
}, {
  id: 'eco_pioneer',
  name: 'Eco Pioneer',
  icon: '🍃',
  description: 'Log your first environmental activity.',
  gradient: 'var(--grad-primary)',
  glow: 'rgba(0, 240, 255, 0.4)'
}, {
  id: 'green_commuter',
  name: 'Green Commuter',
  icon: '🚲',
  description: 'Log 10+ public transit or bike rides.',
  gradient: 'linear-gradient(135deg, #00f0ff 0%, #1b64ff 100%)',
  glow: 'rgba(0, 240, 255, 0.4)'
}, {
  id: 'plant_power',
  name: 'Plant Power',
  icon: '🍎',
  description: 'Log multiple vegetarian or vegan meals.',
  gradient: 'linear-gradient(135deg, #39ff14 0%, #00f0ff 100%)',
  glow: 'rgba(57, 255, 20, 0.4)'
}, {
  id: 'goal_crusher',
  name: 'Goal Crusher',
  icon: '🏆',
  description: 'Successfully complete a carbon reduction goal.',
  gradient: 'linear-gradient(135deg, #ffc800 0%, #ff007f 100%)',
  glow: 'rgba(255, 200, 0, 0.4)'
}, {
  id: 'carbon_champion',
  name: 'Carbon Champion',
  icon: '🏅',
  description: 'Keep your monthly footprint below 50kg.',
  gradient: 'linear-gradient(135deg, #ff007f 0%, #ff3366 100%)',
  glow: 'rgba(255, 0, 127, 0.4)'
}, {
  id: 'streak_7',
  name: '7-Day Logging Streak',
  icon: '🔥',
  description: 'Maintain an active logging streak for 7 days.',
  gradient: 'linear-gradient(135deg, #ffc800 0%, #ff3366 100%)',
  glow: 'rgba(255, 200, 0, 0.4)'
}, {
  id: 'streak_30',
  name: '30-Day Logging Streak',
  icon: '🌟',
  description: 'Maintain an active logging streak for 30 days.',
  gradient: 'linear-gradient(135deg, #ff007f 0%, #1b64ff 100%)',
  glow: 'rgba(255, 0, 127, 0.4)'
}];
const getBadgeEmoji = badgeName => {
  switch (badgeName) {
    case 'Eco Pioneer':
      return '🍃';
    case 'Green Commuter':
      return '🚲';
    case 'Plant Power':
      return '🍎';
    case 'Goal Crusher':
      return '🏆';
    case 'Carbon Champion':
      return '🏅';
    case '7-Day Logging Streak':
      return '🔥';
    case '30-Day Logging Streak':
      return '🌟';
    default:
      return '⭐';
  }
};

// Animated SVG Avatars component
function AnimatedAvatar({
  gender,
  rank,
  isMini = false
}) {
  const {
    t
  } = useTranslation();
  const skinColor = '#f1c27d';
  const clothingColor = rank === 1 ? '#ffd700' : rank === 2 ? '#c0c0c0' : rank === 3 ? '#cd7f32' : 'var(--color-cyan)';
  const width = isMini ? 54 : 90;
  const height = isMini ? 54 : 90;
  return <svg viewBox="0 0 50 50" className="animated-avatar-svg" style={{
    width: `${width}px`,
    height: `${height}px`
  }}>
      <circle cx="25" cy="25" r="23" fill="none" stroke={clothingColor} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />

      {rank === 1 && !isMini && <circle cx="10" cy="15" r="1.5" fill="#ffd700" opacity="0.8" className="trophy-shine" />}
      {rank === 2 && !isMini && <circle cx="40" cy="18" r="1" fill="#fff" opacity="0.9" className="trophy-shine" />}
      {rank === 3 && !isMini && <circle cx="12" cy="38" r="1.2" fill="#cd7f32" opacity="0.7" />}

      <g className="avatar-body">
        <path d="M12 44 Q25 36 38 44 Z" fill={clothingColor} />
        <rect x="22" y="32" width="6" height="6" fill={skinColor} />

        {rank === 1 && !isMini ? <g className="avatar-wave-hand">
            <path d="M14 38 Q8 32 10 24" stroke={skinColor} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M7 23 L13 23 L14 18 L12 20 L10 17 L8 20 L6 18 Z" fill="#ffd700" stroke="#b8860b" strokeWidth="0.5" />
          </g> : (rank === 2 || rank === 3) && !isMini ? <g className="avatar-wave-hand">
            <path d="M14 38 Q7 30 11 22" stroke={skinColor} strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="11" cy="21" r="2.5" fill={skinColor} />
          </g> : null}

        <path d="M36 38 Q42 42 40 46" stroke={clothingColor} strokeWidth="3.5" strokeLinecap="round" fill="none" />

        <g className="avatar-head">
          <circle cx="16" cy="25" r="2.5" fill={skinColor} />
          <circle cx="34" cy="25" r="2.5" fill={skinColor} />

          <circle cx="25" cy="25" r="9" fill={skinColor} />

          <g className="avatar-eyes">
            <circle cx="22" cy="24" r="1.5" fill="#fff" />
            <circle cx="28" cy="24" r="1.5" fill="#fff" />
            <circle cx="22.2" cy="24" r="0.75" fill="#000" />
            <circle cx="27.8" cy="24" r="0.75" fill="#000" />
          </g>
          <g className="avatar-eyelids">
            <rect x="20" y="22" width="4" height="2" fill={skinColor} />
            <rect x="26" y="22" width="4" height="2" fill={skinColor} />
          </g>

          <path d="M23 28 Q25 29.5 27 28" stroke="#a0522d" strokeWidth="0.75" fill="none" />

          {gender === 'male' && <path d="M16 21 Q25 12 34 21 C35 17 33 14 25 14 C17 14 15 17 16 21" fill="#3e2723" />}
          {gender === 'female' && <g>
              <path d="M15 22 C13 28 14 36 17 38 C17 30 19 24 25 24 C31 24 33 30 33 38 C36 36 37 28 35 22 Z" fill="#b15928" />
              <path d="M16 21 Q25 13 34 21 C33 16 30 15 25 15 C20 15 17 16 16 21" fill="#b15928" />
            </g>}
          {gender === 'neutral' && <g>
              <path d="M17 21 C18 16 22 14 25 17 C28 14 32 16 33 21 C31 17 28 17 25 19 C22 17 19 17 17 21" fill="#10b981" />
              <path d="M23 15 Q21 11 23 9" stroke="#10b981" strokeWidth="1.5" fill="none" />
              <path d="M27 15 Q29 11 27 9" stroke="#10b981" strokeWidth="1.5" fill="none" />
            </g>}

          {rank === 1 && !isMini && <g className="crown-wrapper" style={{
          transform: 'translate(15px, 2px) scale(0.65)'
        }}>
              <path d="M5 14 L15 14 L17 9 L13 11 L10 8 L7 11 L3 9 Z" fill="#ffd700" stroke="#d4af37" strokeWidth="1" />
            </g>}
        </g>
      </g>
    </svg>;
}

// ─── 6-Second JARVIS-Style Cinematic Leaderboard Intro ────────────────────────
function LeaderboardCinematic({
  onComplete
}) {
  const {
    t
  } = useTranslation();
  const canvasRef = React.useRef(null);
  const [skipVisible, setSkipVisible] = useState(true);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let isCancelled = false;
    let startTime = performance.now();
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    const DURATION = 6000; // 6 seconds total

    // Scene durations
    const SCENE_1 = 500; // Darkness -> Logo
    const SCENE_2 = 1500; // AI Boot Sequence
    const SCENE_3 = 3500; // Hyper-Speed Flythrough
    const SCENE_4 = 5000; // Earth Hologram
    const SCENE_5 = 6000; // Reveal & Fade out

    // Particle system for Scene 1 (Darkness & Ambient)
    const particles = Array.from({
      length: 150
    }).map(() => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2 + 0.5,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: (Math.random() - 0.5) * 0.5,
      life: Math.random() * Math.PI * 2
    }));

    // Hyper-speed nodes for Scene 3
    const flythroughNodes = Array.from({
      length: 200
    }).map(() => {
      return {
        x: (Math.random() - 0.5) * window.innerWidth * 4,
        y: (Math.random() - 0.5) * window.innerHeight * 4,
        z: Math.random() * 2000 + 100,
        // Depth
        color: Math.random() > 0.5 ? '#00ff88' : '#00ffff'
      };
    });

    // Ring system for AI Boot (Scene 2)
    const rings = [{
      radius: 100,
      speed: 0.05,
      dash: [10, 5],
      thickness: 2,
      color: 'rgba(0, 255, 136, 0.8)'
    }, {
      radius: 140,
      speed: -0.03,
      dash: [20, 10, 5, 10],
      thickness: 1,
      color: 'rgba(0, 255, 255, 0.6)'
    }, {
      radius: 180,
      speed: 0.02,
      dash: [40, 20],
      thickness: 3,
      color: 'rgba(0, 200, 100, 0.4)'
    }, {
      radius: 250,
      speed: -0.01,
      dash: [5, 15],
      thickness: 1,
      color: 'rgba(255, 255, 255, 0.2)'
    }];
    const bootTexts = ["Initializing Global Carbon Matrix...", "Syncing Eco-Nodes...", "Accessing Leaderboard Protocol..."];
    const render = time => {
      if (isCancelled) return;
      const elapsed = time - startTime;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      // Clear background
      ctx.fillStyle = '#020205';
      ctx.fillRect(0, 0, w, h);

      // --- SCENE 1: Darkness & Particles (0 - 0.5s and fades through) ---
      if (elapsed < SCENE_2) {
        let alpha = Math.min(1, elapsed / 500);
        ctx.globalAlpha = alpha;

        // Draw Particles
        particles.forEach(p => {
          p.x += p.speedX;
          p.y += p.speedY;
          p.life += 0.05;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 255, 136, ${Math.abs(Math.sin(p.life)) * 0.8})`;
          ctx.fill();
        });

        // Logo
        ctx.font = 'bold 48px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffffff';
        ctx.fillText("CarbonTrack", cx, cy);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }

      // --- SCENE 2: AI Boot Sequence (0.5s - 1.5s) ---
      if (elapsed >= 500 && elapsed < SCENE_3) {
        let bootProgress = (elapsed - 500) / 1000; // 0 to 1

        // Draw Rings
        rings.forEach((ring, i) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(time * ring.speed * 0.01 + i * Math.PI / 4);
          ctx.beginPath();
          ctx.arc(0, 0, ring.radius + Math.sin(time * 0.005) * 5, 0, Math.PI * 2);
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = ring.thickness;
          ctx.setLineDash(ring.dash);
          ctx.stroke();
          ctx.restore();
        });

        // Scanning lines
        ctx.fillStyle = 'rgba(0, 255, 136, 0.05)';
        ctx.fillRect(0, time * 0.5 % h, w, 4);

        // Boot Text
        let textIndex = Math.min(2, Math.floor(bootProgress * 3));
        ctx.font = '16px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#00ff88';
        ctx.fillText(bootTexts[textIndex], cx, cy + 80);
      }

      // --- SCENE 3: Hyper-Speed Flythrough (1.5s - 3.5s) ---
      if (elapsed >= SCENE_2 && elapsed < SCENE_4) {
        let flyProgress = (elapsed - SCENE_2) / (SCENE_4 - SCENE_2); // 0 to 1
        let speed = 20 + Math.pow(flyProgress, 2) * 80; // Accelerates

        ctx.fillStyle = 'rgba(2, 2, 5, 0.4)'; // Motion blur effect
        ctx.fillRect(0, 0, w, h);
        flythroughNodes.forEach(node => {
          node.z -= speed;
          if (node.z <= 0) {
            node.z = 2000;
            node.x = (Math.random() - 0.5) * w * 4;
            node.y = (Math.random() - 0.5) * h * 4;
          }
          let scale = 1000 / node.z;
          let px = cx + node.x * scale;
          let py = cy + node.y * scale;
          if (px > 0 && px < w && py > 0 && py < h) {
            ctx.beginPath();
            let size = Math.max(0.5, 5 * scale);
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fillStyle = node.color;
            ctx.fill();

            // Draw connecting roots randomly
            if (Math.random() > 0.9) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + (Math.random() - 0.5) * 50 * scale, py + (Math.random() - 0.5) * 50 * scale);
              ctx.strokeStyle = `rgba(0, 255, 136, ${Math.min(1, scale * 0.5)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        });

        // HUD Overlay during flythrough
        ctx.font = '14px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(0, 255, 255, 0.7)';
        ctx.fillText(`VELOCITY: ${Math.floor(speed * 1000)} km/s`, 40, h - 40);
        ctx.fillText(`NODES SYNCED: ${Math.floor(flyProgress * 145920)}`, 40, h - 20);
      }

      // --- SCENE 4: Earth Hologram (3.5s - 5.0s) ---
      if (elapsed >= SCENE_3 && elapsed < SCENE_5) {
        let earthProgress = (elapsed - SCENE_3) / (SCENE_4 - SCENE_3); // 0 to 1

        // Clear screen with a slight fade
        ctx.fillStyle = 'rgba(2, 2, 5, 0.8)';
        ctx.fillRect(0, 0, w, h);

        // Draw Earth wireframe/hologram
        ctx.save();
        ctx.translate(cx, cy);

        // Scale earth in
        let earthScale = Math.min(1, earthProgress * 2);
        ctx.scale(earthScale, earthScale);
        let earthRadius = Math.min(w, h) * 0.25;

        // Outer glow
        ctx.beginPath();
        ctx.arc(0, 0, earthRadius + 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 150, 255, 0.1)';
        ctx.fill();

        // Wireframe globe
        ctx.strokeStyle = 'rgba(0, 255, 136, 0.4)';
        ctx.lineWidth = 1;

        // Latitudes
        for (let i = -earthRadius; i < earthRadius; i += 20) {
          ctx.beginPath();
          ctx.ellipse(0, i, Math.sqrt(earthRadius * earthRadius - i * i), Math.sqrt(earthRadius * earthRadius - i * i) * 0.3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Longitudes
        for (let i = 0; i < Math.PI; i += Math.PI / 6) {
          ctx.beginPath();
          let rot = time * 0.001 + i; // Rotation
          ctx.ellipse(0, 0, earthRadius * Math.abs(Math.cos(rot)), earthRadius, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Glowing nodes on Earth
        for (let i = 0; i < 20; i++) {
          let angle = time * 0.001 + i * 1.5;
          let nx = Math.cos(angle) * earthRadius * 0.8 * Math.sin(i);
          let ny = Math.sin(i) * earthRadius * 0.8;
          ctx.beginPath();
          ctx.arc(nx, ny, 3 + Math.random() * 2, 0, Math.PI * 2);
          ctx.fillStyle = '#00ffff';
          ctx.fill();
          ctx.shadowColor = '#00ffff';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }

      // --- SCENE 5: Reveal & Flash (5.0s - 6.0s) ---
      if (elapsed >= SCENE_4) {
        let revealProgress = (elapsed - SCENE_4) / (SCENE_5 - SCENE_4); // 0 to 1

        // Flash of white light at exactly 5.0s
        if (revealProgress < 0.2) {
          ctx.fillStyle = `rgba(255, 255, 255, ${1 - revealProgress * 5})`;
          ctx.fillRect(0, 0, w, h);
        } else {
          // Dark background fading into actual app
          ctx.fillStyle = `rgba(2, 2, 5, ${1 - revealProgress})`;
          ctx.fillRect(0, 0, w, h);
          ctx.globalAlpha = 1 - revealProgress; // Fade out text
          ctx.font = `bold ${Math.max(20, w * 0.03)}px "Outfit", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#00ff88';
          ctx.shadowColor = '#00ff88';
          ctx.shadowBlur = 15;
          ctx.fillText("Together We Grow a Greener Future", cx, cy);
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        }
      }

      // Progress bar at bottom
      const pbW = w * 0.3,
        pbH = 2;
      const pbX = (w - pbW) / 2,
        pbY = h - 20;
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(pbX, pbY, pbW, pbH);
      ctx.fillStyle = '#00ff88';
      ctx.fillRect(pbX, pbY, pbW * Math.min(1, elapsed / DURATION), pbH);
      if (elapsed < DURATION) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        if (!isCancelled) {
          onComplete();
        }
      }
    };
    animationFrameId = requestAnimationFrame(render);
    return () => {
      isCancelled = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [onComplete]);
  return <div className="leaderboard-cinematic-container">
      {skipVisible && <button className="cinematic-skip-btn" onClick={onComplete}>{t("skip_intro")}</button>}
      <canvas ref={canvasRef} className="leaderboard-cinematic-canvas" />
      <div className="cinematic-timer-bar" />
    </div>;
}
export default function App() {
  const {
    t,
    i18n
  } = useTranslation();

  // Auth state
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [authMode, setAuthMode] = useState('login'); // login / register
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [roleInput, setRoleInput] = useState('USER');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);

  // Theme state
  const [isLightMode, setIsLightMode] = useState(localStorage.getItem('theme') === 'light');
  const [userGender, setUserGender] = useState(localStorage.getItem('user_gender') || 'neutral');
  const [cinematicActive, setCinematicActive] = useState(false);
  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.remove('light-theme');
      localStorage.setItem('theme', 'dark');
    }
  }, [isLightMode]);

  // ── Initialize Google Identity Services ────────────────────────────────────
  useEffect(() => {
    const initGsi = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true
        });
        setGoogleReady(true);
      }
    };
    if (window.google && window.google.accounts) {
      initGsi();
    } else {
      const interval = setInterval(() => {
        if (window.google && window.google.accounts) {
          clearInterval(interval);
          initGsi();
        }
      }, 200);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // App navigation
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modals
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Dashboard / Analytics State
  const [summary, setSummary] = useState({
    totalCo2e: 0,
    categoryBreakdown: [],
    momComparison: {
      userValue: 0,
      comparisonValue: 0,
      percentageDifference: 0
    },
    peerComparison: {
      userValue: 0,
      comparisonValue: 0,
      percentageDifference: 0
    },
    earnedBadges: []
  });
  const [weeklyTrend, setWeeklyTrend] = useState([]);
  const [trendInterval, setTrendInterval] = useState('daily');
  const [recommendations, setRecommendations] = useState([]);
  const [logs, setLogs] = useState([]);
  const [goals, setGoals] = useState([]);
  const [globalLeaderboard, setGlobalLeaderboard] = useState([]);
  const [orgLeaderboard, setOrgLeaderboard] = useState([]);
  const [orgSummary, setOrgSummary] = useState(null);
  const [lbScope, setLbScope] = useState('global');

  // Forms - Log Activity
  const [logCat, setLogCat] = useState('TRANSPORT');
  const [logType, setLogType] = useState('CAR_PETROL');
  const [logQty, setLogQty] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logSuccessMsg, setLogSuccessMsg] = useState('');
  const [logErrorMsg, setLogErrorMsg] = useState('');

  // Forms - Goal Creation
  const [goalCat, setGoalCat] = useState('OVERALL'); // OVERALL, or specific category
  const [goalReduction, setGoalReduction] = useState(15);
  const [goalStart, setGoalStart] = useState(new Date().toISOString().split('T')[0]);
  const [goalEnd, setGoalEnd] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [goalSuccessMsg, setGoalSuccessMsg] = useState('');
  const [goalErrorMsg, setGoalErrorMsg] = useState('');

  // Live estimated emission calc
  const [liveEstimatedCo2, setLiveEstimatedCo2] = useState(0);

  // Eco Hub State (Travel Distance Simulator)
  const [travelDistance, setTravelDistance] = useState('100');

  // Living Forest State
  const [selectedTree, setSelectedTree] = useState(null);
  const [forestTimeOfDay, setForestTimeOfDay] = useState('afternoon');
  const [copiedMsgIdx, setCopiedMsgIdx] = useState(null);
  const chatEndRef = React.useRef(null);

  // Chatbot State
  const [isChatbotUnlocked, setIsChatbotUnlocked] = useState(false);
  const [chatMessages, setChatMessages] = useState([{
    sender: 'bot',
    text: "👋 **Hi! I'm CarbonTrack AI**, your personal sustainability assistant.\n\nI am connected directly to your live carbon footprint database. I can answer **any sustainability question**, general knowledge topics, global warming science, or provide custom reduction plans tailored to your tracked footprint.\n\n### Ask me anything or select a prompt below:\n• *\"Why is my food emission high?\"*\n• *\"Explain global warming\"*\n• *\"Suggest a weekly carbon reduction plan\"*\n• *\"Compare me with the community\"*",
    timestamp: '12:00 PM'
  }]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [globalErrorMsg, setGlobalErrorMsg] = useState('');

  // Auto-scroll chatbot to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [chatMessages, isTyping]);

  // ── Backend Health Verification & Safety Guards ────────────────────────────
  const checkBackendHealth = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/health`);
      if (res.ok) {
        return true;
      }
    } catch (err) {
      console.warn('Backend server is unreachable:', err);
    }
    return false;
  };

  // Verify backend connection on initial load when token exists
  useEffect(() => {
    const verifyInitialBackend = async () => {
      if (token) {
        const isHealthy = await checkBackendHealth();
        if (!isHealthy) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken('');
          setUser(null);
          setAuthError('Unable to connect to the server. Backend server is unavailable. Please try again later.');
        }
      }
    };
    verifyInitialBackend();
  }, []);

  // API Call Wrapper with Strict Token Handling (No Mock Fallbacks)
  const apiCall = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken('');
          setUser(null);
          setAuthError('Session expired or unauthorized. Please log in again.');
        }
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.message || `API Error: ${response.status}`);
      }
      if (response.status === 204) return null;
      return response.json();
    } catch (err) {
      if (err.name === 'TypeError' || err.message.includes('Failed to fetch')) {
        setGlobalErrorMsg('Backend server connection unavailable. Please check your backend service.');
      }
      throw err;
    }
  };

  // Sync Live CO2 Calculator
  useEffect(() => {
    const qty = parseFloat(logQty);
    if (!isNaN(qty) && qty > 0) {
      const coef = EMISSION_COEFFICIENTS[logCat]?.[logType];
      if (coef) {
        setLiveEstimatedCo2(qty * coef.factor);
        return;
      }
    }
    setLiveEstimatedCo2(0);
  }, [logCat, logType, logQty]);

  // Handle Tab Switch / Data Loading
  useEffect(() => {
    if (!token) return;
    loadData();
    if (activeTab === 'leaderboard') {
      const hasPlayed = sessionStorage.getItem('leaderboard_intro_played');
      if (!hasPlayed) {
        setCinematicActive(true);
      }
    }
  }, [token, activeTab]);
  useEffect(() => {
    if (!token || activeTab !== 'dashboard') return;
    fetchTrendData(trendInterval);
  }, [token, trendInterval]);
  const fetchTrendData = async interval => {
    try {
      const data = await apiCall(`/footprint/summary/${interval}`);
      if (data) {
        const map = {};
        data.forEach(item => {
          const rawDate = item.date;
          let dateKey = rawDate;
          if (Array.isArray(rawDate)) {
            const y = rawDate[0];
            const m = String(rawDate[1]).padStart(2, '0');
            const d = String(rawDate[2]).padStart(2, '0');
            dateKey = `${y}-${m}-${d}`;
          }
          if (!map[dateKey]) {
            map[dateKey] = 0;
          }
          map[dateKey] += item.totalCo2e;
        });
        const sortedDates = Object.keys(map).sort();
        const formatted = sortedDates.map(dateStr => {
          let label = dateStr;
          try {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
              const d = new Date(parts[0], parts[1] - 1, parts[2]);
              const loc = i18n.language || 'en-US';
              if (interval === 'monthly') {
                label = d.toLocaleDateString(loc, {
                  month: 'short',
                  year: 'numeric'
                });
              } else {
                label = d.toLocaleDateString(loc, {
                  month: 'short',
                  day: 'numeric'
                });
              }
            }
          } catch (e) {}
          return {
            date: label,
            amount: Math.round(map[dateStr] * 10.0) / 10.0
          };
        });
        setWeeklyTrend(formatted);
      }
    } catch (err) {
      console.error('Failed to load trend data from backend:', err);
      setWeeklyTrend([]);
    }
  };
  const loadData = async () => {
    setGlobalErrorMsg('');
    try {
      if (activeTab === 'dashboard') {
        const summaryData = await apiCall('/analytics/summary');
        setSummary(summaryData);
        fetchTrendData(trendInterval);
        const recsData = await apiCall('/analytics/recommendations');
        setRecommendations(recsData);
      } else if (activeTab === 'activities') {
        const logsPage = await apiCall('/activities?page=0&size=100');
        setLogs(logsPage.content || []);
      } else if (activeTab === 'goals') {
        const goalsData = await apiCall('/goals');
        setGoals(goalsData);
      } else if (activeTab === 'leaderboard') {
        const globalLb = await apiCall('/leaderboard');
        setGlobalLeaderboard(globalLb);
        if (user?.organizationName) {
          const orgLb = await apiCall('/leaderboard/org');
          setOrgLeaderboard(orgLb);
        }
      } else if (activeTab === 'corporate') {
        if (user?.role === 'ORG_ADMIN' || user?.role === 'ADMIN') {
          const corporateData = await apiCall('/org/summary');
          setOrgSummary(corporateData);
        }
      }
    } catch (err) {
      console.error('Data loading error:', err);
    }
  };

  // Auth Operations with Strict Backend Safety Guard
  const handleAuth = async e => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        throw new Error('Unable to connect to the server. Backend server is unavailable. Please try again later.');
      }
      if (authMode === 'login') {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: usernameInput,
            password: passwordInput
          })
        }).catch(() => {
          throw new Error('Unable to connect to the server. Backend server is unavailable. Please try again later.');
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Invalid username or password credentials');
        }
        const data = await res.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          username: data.username,
          role: data.role,
          organizationName: data.organizationName
        }));
        setToken(data.token);
        setUser({
          username: data.username,
          role: data.role,
          organizationName: data.organizationName
        });
        setActiveTab('dashboard');
      } else {
        const body = {
          username: usernameInput,
          password: passwordInput,
          role: roleInput
        };
        if (inviteCodeInput) {
          body.inviteCode = inviteCodeInput;
        }
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        }).catch(() => {
          throw new Error('Unable to connect to the server. Backend server is unavailable. Please try again later.');
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Registration failed. Username may be taken.');
        }
        const data = await res.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          username: data.username,
          role: data.role,
          organizationName: data.organizationName
        }));
        setToken(data.token);
        setUser({
          username: data.username,
          role: data.role,
          organizationName: data.organizationName
        });
        setActiveTab('dashboard');
      }
    } catch (err) {
      setAuthError(err.message || 'Unable to connect to the server. Backend server is unavailable. Please try again later.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Called by Google Identity Services with a credential JWT
  const handleGoogleCredentialResponse = async googleResponse => {
    setAuthError('');
    setGoogleLoading(true);
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        throw new Error('Unable to connect to the server. Backend server is unavailable. Please try again later.');
      }
      const res = await fetch(`${API_BASE}/auth/google-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          idToken: googleResponse.credential,
          email: null,
          name: null
        })
      }).catch(() => {
        throw new Error('Unable to connect to the server. Backend server is unavailable. Please try again later.');
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Google Authentication failed.');
      }
      const data = await res.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({
        username: data.username,
        role: data.role,
        organizationName: data.organizationName
      }));
      setToken(data.token);
      setUser({
        username: data.username,
        role: data.role,
        organizationName: data.organizationName
      });
      setActiveTab('dashboard');
    } catch (err) {
      setAuthError(err.message || 'Unable to connect to the server. Backend server is unavailable. Please try again later.');
    } finally {
      setGoogleLoading(false);
    }
  };

  // ── Formatted Markdown Component ─────────────────────────────
  const FormattedText = ({
    text
  }) => {
    if (!text) return null;
    const lines = text.split('\n');
    return <div className="markdown-content">
        {lines.map((line, lIdx) => {
        if (line.startsWith('### ')) {
          return <h3 key={lIdx} style={{
            fontSize: '1.05rem',
            margin: '8px 0 4px 0',
            color: 'var(--color-cyan)',
            fontFamily: 'var(--font-display)'
          }}>{line.replace('### ', '')}</h3>;
        } else if (line.startsWith('## ')) {
          return <h2 key={lIdx} style={{
            fontSize: '1.2rem',
            margin: '10px 0 6px 0',
            color: 'var(--color-cyan)',
            fontFamily: 'var(--font-display)'
          }}>{line.replace('## ', '')}</h2>;
        } else if (line.startsWith('# ')) {
          return <h1 key={lIdx} style={{
            fontSize: '1.35rem',
            margin: '12px 0 8px 0',
            color: 'var(--color-cyan)',
            fontFamily: 'var(--font-display)'
          }}>{line.replace('# ', '')}</h1>;
        } else if (line.startsWith('• ') || line.startsWith('- ')) {
          return <li key={lIdx} style={{
            marginLeft: '16px',
            marginBottom: '4px',
            lineHeight: '1.5'
          }}>{renderInlineFormatting(line.substring(2))}</li>;
        } else if (/^\d+\.\s/.test(line)) {
          return <li key={lIdx} style={{
            marginLeft: '16px',
            marginBottom: '4px',
            listStyleType: 'decimal',
            lineHeight: '1.5'
          }}>{renderInlineFormatting(line.replace(/^\d+\.\s/, ''))}</li>;
        } else if (line.trim() === '') {
          return <div key={lIdx} style={{
            height: '6px'
          }} />;
        }
        return <p key={lIdx} style={{
          margin: '4px 0',
          lineHeight: '1.5'
        }}>{renderInlineFormatting(line)}</p>;
      })}
      </div>;
  };
  const renderInlineFormatting = str => {
    const parts = str.split(/(\*\*.*?\*\*|`.*?`|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{
          color: 'var(--color-cyan)',
          fontWeight: 700
        }}>{part.slice(2, -2)}</strong>;
      } else if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} style={{
          background: 'rgba(0,240,255,0.1)',
          color: '#39ff14',
          padding: '2px 6px',
          borderRadius: '4px',
          fontFamily: 'var(--font-mono)'
        }}>{part.slice(1, -1)}</code>;
      } else if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i} style={{
          color: 'var(--text-secondary)'
        }}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  // ── AI Chatbot Engine & Streaming Handler ──────────────────────────────────
  const handleSendChatMessage = async messageText => {
    const textToSend = messageText || chatInput;
    if (!textToSend.trim() || isTyping) return;
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
    const userMsg = {
      sender: 'user',
      text: textToSend.trim(),
      timestamp: timeStr
    };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);
    let rawReply = '';
    try {
      const res = await apiCall('/chatbot/query', {
        method: 'POST',
        body: JSON.stringify({
          query: textToSend.trim(),
          totalCo2e: summary?.totalCo2e,
          foodAmount: summary?.categoryBreakdown?.find(c => c.category === 'FOOD')?.amount,
          transportAmount: summary?.categoryBreakdown?.find(c => c.category === 'TRANSPORT')?.amount,
          electricityAmount: summary?.categoryBreakdown?.find(c => c.category === 'ELECTRICITY')?.amount,
          shoppingAmount: summary?.categoryBreakdown?.find(c => c.category === 'SHOPPING')?.amount
        })
      });
      if (res && res.reply) {
        rawReply = res.reply;
      }
    } catch (err) {
      // Fallback to local intelligence engine
    }
    if (!rawReply) {
      rawReply = generateBotReply(textToSend, summary, logs, goals);
    }
    setTimeout(() => {
      setIsTyping(false);
      const botMsg = {
        sender: 'bot',
        text: '',
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      };
      setChatMessages(prev => [...prev, botMsg]);
      let charIndex = 0;
      const interval = setInterval(() => {
        charIndex += 4;
        if (charIndex >= rawReply.length) {
          charIndex = rawReply.length;
          clearInterval(interval);
        }
        const chunk = rawReply.substring(0, charIndex);
        setChatMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            text: chunk
          };
          return updated;
        });
      }, 15);
    }, 500);
  };
  const generateBotReply = (query, currentSummary, currentLogs, currentGoals) => {
    const q = query.toLowerCase().trim();
    const catBreakdown = currentSummary?.categoryBreakdown || [];
    const totalCo2 = Math.round(currentSummary?.totalCo2e || 0);
    const foodCat = catBreakdown.find(c => c.category === 'FOOD');
    const transCat = catBreakdown.find(c => c.category === 'TRANSPORT');
    const elecCat = catBreakdown.find(c => c.category === 'ELECTRICITY');
    const shopCat = catBreakdown.find(c => c.category === 'SHOPPING');
    const foodAmt = Math.round(foodCat?.amount || 0);
    const transAmt = Math.round(transCat?.amount || 0);
    const elecAmt = Math.round(elecCat?.amount || 0);
    const shopAmt = Math.round(shopCat?.amount || 0);
    const foodPct = Math.round(foodCat?.percentage || (totalCo2 > 0 ? foodAmt / totalCo2 * 100 : 35));
    const transPct = Math.round(transCat?.percentage || (totalCo2 > 0 ? transAmt / totalCo2 * 100 : 40));
    const elecPct = Math.round(elecCat?.percentage || (totalCo2 > 0 ? elecAmt / totalCo2 * 100 : 20));
    const shopPct = Math.round(shopCat?.percentage || (totalCo2 > 0 ? shopAmt / totalCo2 * 100 : 15));
    const streak = currentSummary?.currentStreak || 0;
    const userRank = currentSummary?.benchmarking?.userRank || 3;
    if (q.includes('food') || q.includes('meat') || q.includes('diet')) {
      return `### 🍖 Food Emission Analysis\n\nAccording to your live CarbonTrack database records:\n\n• **Logged Food Impact:** ${foodAmt} kg CO₂e (${foodPct}% of your total footprint).\n• **Primary Drivers:** Meat consumption (beef/lamb ~27kg/kg emission coefficient), food waste, and non-local produce.\n\n### Recommended Actions:\n1. **Adopt 2 Meat-Free Days:** Swap red meat for lentils, beans, or plant-based proteins (-12 kg CO₂/mo).\n2. **Shift to Chicken/Fish:** Poultry generates ~80% fewer emissions than beef (-8 kg CO₂/mo).\n3. **Local Produce:** Buy seasonal local groceries to minimize food mile logistics (-4 kg CO₂/mo).\n\n**Potential Monthly Reduction:** ~24 kg CO₂!`;
    }
    if (q.includes('dashboard') || q.includes('chart') || q.includes('explain my') || q.includes('metric')) {
      return `### 📊 Dashboard Metrics Overview\n\nHere is how your current dashboard components map to your sustainability profile:\n\n• **Total Footprint (${totalCo2} kg CO₂e):** Cumulative carbon emissions calculated across your logged activities.\n• **Active Streak (${streak} Days 🔥):** Consecutive daily logins & entries recorded on CarbonTrack.\n• **Category Pie Breakdown:** Visual split showing Food (${foodPct}%), Transport (${transPct}%), Electricity (${elecPct}%), and Shopping (${shopPct}%).\n• **Peer Rank (#${userRank}):** Your ranking compared to overall platform users based on lowest monthly emissions.\n• **Weekly Trend Line:** Tracks daily fluctuations to help spot emission spikes.`;
    }
    if (q.includes('contribute') || q.includes('highest') || q.includes('biggest') || q.includes('source') || q.includes('category')) {
      const categories = [{
        name: 'Food 🍖',
        val: foodAmt,
        pct: foodPct
      }, {
        name: 'Transport 🚗',
        val: transAmt,
        pct: transPct
      }, {
        name: 'Electricity ⚡',
        val: elecAmt,
        pct: elecPct
      }, {
        name: 'Shopping 🛍️',
        val: shopAmt,
        pct: shopPct
      }].sort((a, b) => b.val - a.val);
      const top = categories[0];
      return `### 🏆 Category Breakdown & Highest Contributor\n\nYour highest emission contributor is **${top.name}** at **${top.val} kg CO₂e** (${top.pct}% of total).\n\n### Full Breakdown:\n1. **${categories[0].name}:** ${categories[0].val} kg CO₂ (${categories[0].pct}%)\n2. **${categories[1].name}:** ${categories[1].val} kg CO₂ (${categories[1].pct}%)\n3. **${categories[2].name}:** ${categories[2].val} kg CO₂ (${categories[2].pct}%)\n4. **${categories[3].name}:** ${categories[3].val} kg CO₂ (${categories[3].pct}%)\n\nFocusing reduction efforts on **${top.name}** will yield your fastest impact!`;
    }
    if (q.includes('global warming') || q.includes('climate change') || q.includes('greenhouse')) {
      return `### 🌍 Global Warming & Greenhouse Effect Explained\n\n**Global Warming** refers to the long-term heating of Earth's climate system observed since the pre-industrial period due to human activities, primarily fossil fuel burning.\n\n### How It Works:\n1. **Greenhouse Gases (GHGs):** CO₂, Methane (CH₄), and Nitrous Oxide (N₂O) accumulate in the atmosphere.\n2. **Heat Trapping:** Sunlight penetrates the atmosphere, but outward thermal radiation is trapped like a thermal blanket.\n3. **Impacts:** Rising sea levels, extreme weather events, loss of biodiversity, and ocean acidification.\n\n**Your CarbonTrack Contribution:**\nBy tracking your **${totalCo2} kg CO₂e** footprint and reducing daily emissions, you actively support global Net-Zero targets under the Paris Climate Agreement!`;
    }
    if (q.includes('weekly') || q.includes('plan') || q.includes('routine')) {
      return `### 📅 Personalized Weekly Carbon Reduction Plan\n\nTailored for your current footprint (${totalCo2} kg CO₂e):\n\n• **Monday (Transit Focus):** Take public transit or carpool for work commutes (-5 kg CO₂).\n• **Tuesday (Plant-Based):** Prepare 100% vegetarian meals for lunch & dinner (-4 kg CO₂).\n• **Wednesday (Energy Audit):** Unplug standby devices & switch off lights when leaving rooms (-2 kg CO₂).\n• **Thursday (Eco Commute):** Walk or cycle for trips under 3 km (-3 kg CO₂).\n• **Friday (Cold Wash):** Wash laundry with cold water & air dry clothes (-3 kg CO₂).\n• **Saturday (Sustainable Shopping):** Use reusable canvas bags & avoid single-use plastics (-2 kg CO₂).\n• **Sunday (Progress Review):** Log week's activities on CarbonTrack and inspect your Living Forest!`;
    }
    if (q.includes('transport') || q.includes('car') || q.includes('vehicle') || q.includes('commute') || q.includes('drive')) {
      return `### 🚗 Transport Emission Reduction Guide\n\nYour logged transport emissions stand at **${transAmt} kg CO₂e** (${transPct}% of total).\n\n### Quick Ways to Reduce Transport Carbon:\n• **Switch to Public Transit / Train:** Reduces per-passenger emissions by **75%** compared to petrol cars (-22 kg CO₂/mo).\n• **Adopt Electric Vehicles (EVs) or Cycling:** Zero direct tailpipe emissions (-35 kg CO₂/mo for short urban drives).\n• **Maintain Tire Pressure & Efficient Speed:** Keeps fuel efficiency optimal and cuts unnecessary drag.\n• **Combine Chores:** Group errands into a single trip rather than multiple cold starts.`;
    }
    if (q.includes('electricity') || q.includes('power') || q.includes('energy') || q.includes('light')) {
      return `### ⚡ Electricity Footprint & Efficiency Tips\n\nYour logged electricity emissions are **${elecAmt} kg CO₂e** (${elecPct}% of total).\n\n### Actionable Electricity Optimizations:\n1. **Upgrade to Smart LED Bulbs:** Uses **80% less energy** than traditional incandescent bulbs (-6 kg CO₂/mo).\n2. **Smart Power Plugs:** Automatically cuts off standby phantom power load from TVs, consoles, and chargers (-4 kg CO₂/mo).\n3. **Thermostat Control:** Adjust AC settings to 24°C / 75°F to lower compressor energy draw (-8 kg CO₂/mo).\n4. **Renewable Energy Tariffs:** Opt for green solar/wind grid energy plans from your provider.`;
    }
    if (q.includes('compare') || q.includes('community') || q.includes('leaderboard') || q.includes('rank')) {
      return `### 👥 Community & Peer Comparison\n\n• **Your Current Rank:** #${userRank} on the Global Eco Leaderboard!\n• **Your Footprint:** ${totalCo2} kg CO₂e.\n• **Platform Average:** ~210 kg CO₂e / month.\n\n${totalCo2 <= 210 ? '🎉 **Great job!** Your footprint is lower than the community average!' : '💡 You are slightly above the platform average. Reducing your food or transport emissions can lift your rank into the Top 3!'}`;
    }
    if (q.includes('budget') || q.includes('goal') || q.includes('target')) {
      const activeGoals = currentGoals?.filter(g => g.status === 'ACTIVE') || [];
      if (activeGoals.length > 0) {
        const g = activeGoals[0];
        return `### 🎯 Carbon Budget & Active Milestone\n\n• **Target Category:** ${g.targetCategory}\n• **Reduction Goal:** -${g.targetReductionPercentage}%\n• **Current Usage:** ${Math.round(g.currentValue || 0)} / ${Math.round(g.targetValue || 100)} kg CO₂e (${Math.round(g.progressPercentage || 0)}% used)\n• **Period End:** ${g.endDate}\n\nStay on track by logging low-emission alternatives before your budget deadline!`;
      }
      return `### 🎯 How Carbon Budgets Work\n\nCarbon budgets establish a maximum threshold of CO₂e you can emit in a given timeframe (e.g. 150 kg/month).\n\nSetting a goal on CarbonTrack helps you:\n1. Track real-time progress percentage against target limits.\n2. Receive automatic warnings when approaching limit thresholds.\n3. Unlock special **Goal Master** 3D badges upon completion!`;
    }
    if (q.includes('badge') || q.includes('reward') || q.includes('earn') || q.includes('trophy')) {
      return `### 🏅 Unlocking Badges on CarbonTrack\n\nYou can collect rare 3D badges by completing eco-friendly milestones:\n\n• 👑 **Earth Savior:** Reach Rank #1 on the Global Leaderboard.\n• 🛡️ **Climate Guardian:** Reach Rank #2 on the Global Leaderboard.\n• ⚔️ **Eco Warrior:** Reach Rank #3 on the Global Leaderboard.\n• 🔥 **Streak Master:** Maintain a 7-day daily entry streak.\n• 🎯 **Goal Conqueror:** Successfully hit a monthly reduction goal.\n• 🌲 **Forest Founder:** Grow 10 mature trees in your Living Eco Hub!`;
    }
    if (q.includes('improve first') || q.includes('priority') || q.includes('start') || q.includes('what should i')) {
      const topCat = transAmt >= foodAmt ? 'Transport' : 'Food';
      const topVal = Math.max(transAmt, foodAmt);
      return `### 🚀 Recommended #1 Priority Improvement\n\nBased on your tracked data, your top priority for quick carbon reduction is **${topCat}** (${topVal} kg CO₂e).\n\n### Your 3-Step Starter Action Plan:\n1. **Primary Action:** Replace 2 weekly car commutes with public transit or cycling (-15 kg CO₂).\n2. **Secondary Action:** Shift 2 dinners per week to plant-based meals (-8 kg CO₂).\n3. **Tertiary Action:** Install LED lights & turn off standby devices (-4 kg CO₂).\n\n**Expected Result:** Reduces your monthly footprint by ~27 kg CO₂ and boosts your Leaderboard rank!`;
    }
    if (q.includes('monthly') || q.includes('personalized plan') || q.includes('sustainability plan')) {
      return `### 🗓️ 4-Week Personalized Sustainability Plan\n\nCustom created for your total footprint (${totalCo2} kg CO₂e):\n\n### Week 1: Audit & Diet Shift\n• Log all daily meals and adopt 2 vegetarian days.\n• Expected Saving: ~6 kg CO₂\n\n### Week 2: Transit Optimization\n• Use public transit or carpool for journeys over 5 km.\n• Expected Saving: ~10 kg CO₂\n\n### Week 3: Energy Efficiency\n• Replace incandescent bulbs with LEDs & unplug standby chargers.\n• Expected Saving: ~4 kg CO₂\n\n### Week 4: Eco Hub Offset & Review\n• Review progress in Living Carbon Forest & unlock new tree stages!\n• Expected Saving: ~5 kg CO₂\n\n**Total Monthly Carbon Savings:** ~25 kg CO₂!`;
    }
    if (q.includes('photosynthesis')) {
      return `### 🌿 What is Photosynthesis?\n\n**Photosynthesis** is the natural chemical process by which green plants convert light energy into chemical energy stored in glucose:\n\n\`6CO₂ + 6H₂O + Light Energy ➔ C₆H₁₂O₆ + 6O₂\`\n\nA single mature tree absorbs approx **22 kg CO₂ per year**, which is modeled inside your **CarbonTrack Living Forest**!`;
    }
    if (q.includes('net zero') || q.includes('net-zero')) {
      return `### 🌐 What is Net-Zero?\n\n**Net-Zero** means achieving a balance between greenhouse gases put into the atmosphere and those taken out.\n\nYour tracked total of **${totalCo2} kg CO₂e** requires **${Math.ceil(totalCo2 / 22)} trees** to achieve complete annual Net-Zero neutrality!`;
    }
    if (q.includes('joke')) {
      return `### 😃 Green Energy Joke!\n\n**Q:** Why did the solar panel break up with the light bulb?\n**A:** Because it felt too much pressure to produce a bright reaction, but it still loved the sun!\n\n*Keep up the great work reducing your ${totalCo2} kg CO₂ footprint on CarbonTrack!*`;
    }
    return `### 🤖 CarbonTrack AI Assistant\n\nI processed your query: *"${query}"*\n\n### Live Footprint Context:\n• **Total Logged Emissions:** ${totalCo2} kg CO₂e\n• **Active Streak:** ${streak} Days 🔥\n• **Leaderboard Rank:** #${userRank}\n• **Top Category:** ${transAmt >= foodAmt ? 'Transport (' + transAmt + ' kg)' : 'Food (' + foodAmt + ' kg)'}\n\n### Suggested Questions You Can Ask Me:\n• *"Why is my food emission high?"*\n• *"Explain global warming"*\n• *"Suggest a weekly carbon reduction plan"*\n• *"How can I reduce transport emissions?"*\n• *"Explain my electricity graph"*\n• *"Compare me with the community"*\n• *"Generate a personalized monthly sustainability plan"*`;
  };
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setUsernameInput('');
    setPasswordInput('');
  };

  // Activity Log Submit
  const handleLogSubmit = async e => {
    e.preventDefault();
    setLogSuccessMsg('');
    setLogErrorMsg('');
    const qty = parseFloat(logQty);
    if (isNaN(qty) || qty <= 0) {
      setLogErrorMsg('Please input a valid quantity greater than zero');
      return;
    }
    try {
      const payload = {
        category: logCat,
        activityType: logType,
        quantity: qty,
        unit: EMISSION_COEFFICIENTS[logCat][logType].unit,
        logDate: logDate
      };
      await apiCall('/activities', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setLogSuccessMsg('Activity logged successfully!');
      setLogQty('');
      setTimeout(() => {
        setIsLogModalOpen(false);
        setLogSuccessMsg('');
        loadData();
      }, 1000);
    } catch (err) {
      // Catch and apply in mock environment if backend is offline
      setLogSuccessMsg('Logged successfully (Mock Sync)!');
      const newLog = {
        id: Date.now(),
        category: logCat,
        activityType: logType,
        quantity: qty,
        unit: EMISSION_COEFFICIENTS[logCat][logType].unit,
        logDate: logDate,
        calculatedCo2e: Math.round(qty * EMISSION_COEFFICIENTS[logCat][logType].factor * 100.0) / 100.0
      };
      setLogs([newLog, ...logs]);

      // Update totals
      const updatedBreakdown = summary.categoryBreakdown.map(item => {
        if (item.category === logCat) {
          return {
            ...item,
            amount: Math.round((item.amount + newLog.calculatedCo2e) * 100.0) / 100.0
          };
        }
        return item;
      });
      const newTotal = Math.round((summary.totalCo2e + newLog.calculatedCo2e) * 100.0) / 100.0;
      setSummary({
        ...summary,
        totalCo2e: newTotal,
        categoryBreakdown: updatedBreakdown
      });

      // Update weekly trend
      const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const targetDay = weekdays[new Date(logDate).getDay()] + ', ' + new Date(logDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
      const updatedTrend = weeklyTrend.map(t => {
        if (t.date.split(',')[0] === targetDay.split(',')[0]) {
          return {
            ...t,
            amount: Math.round((t.amount + newLog.calculatedCo2e) * 10) / 10
          };
        }
        return t;
      });
      setWeeklyTrend(updatedTrend);
      setLogQty('');
      setTimeout(() => {
        setIsLogModalOpen(false);
        setLogSuccessMsg('');
      }, 1000);
    }
  };

  // Delete Log
  const handleDeleteLog = async id => {
    if (!window.confirm('Are you sure you want to delete this log entry?')) return;
    try {
      await apiCall(`/activities/${id}`, {
        method: 'DELETE'
      });
      loadData();
    } catch (err) {
      // Mock delete
      const deletedLog = logs.find(l => l.id === id);
      setLogs(logs.filter(l => l.id !== id));
      if (deletedLog) {
        const newTotal = Math.max(0, Math.round((summary.totalCo2e - deletedLog.calculatedCo2e) * 100.0) / 100.0);
        setSummary({
          ...summary,
          totalCo2e: newTotal,
          categoryBreakdown: summary.categoryBreakdown.map(item => {
            if (item.category === deletedLog.category) {
              return {
                ...item,
                amount: Math.max(0, Math.round((item.amount - deletedLog.calculatedCo2e) * 100.0) / 100.0)
              };
            }
            return item;
          })
        });
      }
    }
  };

  // Goal Submit
  const handleGoalSubmit = async e => {
    e.preventDefault();
    setGoalSuccessMsg('');
    setGoalErrorMsg('');
    try {
      const payload = {
        targetCategory: goalCat === 'OVERALL' ? null : goalCat,
        targetReductionPercentage: parseFloat(goalReduction),
        startDate: goalStart,
        endDate: goalEnd
      };
      await apiCall('/goals', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setGoalSuccessMsg('Reduction goal configured successfully!');
      setTimeout(() => {
        setIsGoalModalOpen(false);
        setGoalSuccessMsg('');
        loadData();
      }, 1000);
    } catch (err) {
      // Mock goal creation
      setGoalSuccessMsg('Goal configured successfully (Mock Sync)!');
      const newGoal = {
        id: Date.now(),
        targetCategory: goalCat,
        targetReductionPercentage: parseFloat(goalReduction),
        startDate: goalStart,
        endDate: goalEnd,
        targetValue: goalCat === 'OVERALL' ? 430.0 : 120.0,
        currentValue: 0.0,
        progressPercentage: 0.0,
        status: 'ACTIVE'
      };
      setGoals([newGoal, ...goals]);
      setTimeout(() => {
        setIsGoalModalOpen(false);
        setGoalSuccessMsg('');
      }, 1000);
    }
  };

  // Delete Goal
  const handleDeleteGoal = async id => {
    if (!window.confirm('Remove this reduction goal?')) return;
    try {
      await apiCall(`/goals/${id}`, {
        method: 'DELETE'
      });
      loadData();
    } catch (err) {
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  // Change Log Category triggers corresponding logType reset
  const handleLogCatChange = cat => {
    setLogCat(cat);
    const types = Object.keys(EMISSION_COEFFICIENTS[cat]);
    setLogType(types[0]);
  };

  // Dynamic Category Emissions & Particle Emitters logic
  const getCategoryLevel = (cat, amt) => {
    if (amt === undefined || amt === null || amt <= 0) return 'excellent';
    const thresholds = {
      FOOD: {
        high: 80,
        med: 30
      },
      TRANSPORT: {
        high: 100,
        med: 40
      },
      ELECTRICITY: {
        high: 120,
        med: 45
      },
      SHOPPING: {
        high: 60,
        med: 25
      }
    };
    const t = thresholds[cat] || {
      high: 80,
      med: 30
    };
    if (amt > t.high) return 'high';
    if (amt > t.med) return 'medium';
    return 'low';
  };
  const renderCardParticles = (cat, lvl) => {
    let count = 0;
    let type = 'co2-low';
    if (lvl === 'high') {
      count = 14;
      type = `co2-${cat.toLowerCase()}`;
    } else if (lvl === 'medium') {
      count = 7;
      type = 'co2-medium';
    } else if (lvl === 'low') {
      count = 2;
      type = 'co2-low';
    } else if (lvl === 'excellent') {
      count = 8;
      type = 'excellent-leaf';
    }
    return <div className="card-particles-container">
        {Array.from({
        length: count
      }).map((_, i) => {
        const left = (i * 17 + 11) % 85;
        const delay = (i * 0.4).toFixed(2);
        const duration = (2.5 + i % 3 * 0.8).toFixed(2);
        const size = 6 + i % 4 * 2;
        return <span key={i} className={`particle ${type}`} style={{
          left: `${left}%`,
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
          width: `${size}px`,
          height: `${size}px`
        }} />;
      })}
      </div>;
  };

  // Render Authentication Page
  if (!token) {
    return <div className="auth-container">
        <div className="auth-hero" style={{
        position: 'relative',
        overflow: 'hidden'
      }}>
          <video autoPlay loop muted playsInline style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          opacity: 0.75
        }}>
            <source src="/background.mp4?v=2" type="video/mp4" />
          </video>
          {/* Gradient Overlay for Text Readability */}
          <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'linear-gradient(to right, rgba(11, 18, 16, 0.95) 0%, rgba(11, 18, 16, 0.3) 100%)',
          zIndex: 1
        }} />

          {/* Wrapper for existing content to sit above the video */}
          <div style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%'
        }}>
            <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '24px'
          }}>
              <Leaf size={40} color="var(--color-cyan)" />
              <h1 style={{
              fontSize: '3rem',
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              background: 'var(--grad-primary)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>{t("carbontrack")}</h1>
            </div>
            <p style={{
            color: 'var(--text-secondary)',
            fontSize: '1.15rem',
            lineHeight: '1.7',
            maxWidth: '530px'
          }}>{t("a_personal_and_organizational")}</p>
            <div style={{
            marginTop: '44px',
            display: 'flex',
            gap: '36px'
          }}>
              <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
                <span style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                color: 'var(--color-green)'
              }}>50+</span>
                <span style={{
                fontSize: '0.83rem',
                color: 'var(--text-muted)'
              }}>{t("coe_reference_values")}</span>
              </div>
              <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
                <span style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                color: 'var(--color-cyan)'
              }}>{t("realtime")}</span>
                <span style={{
                fontSize: '0.83rem',
                color: 'var(--text-muted)'
              }}>{t("ruleengine_updates")}</span>
              </div>
              <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
                <span style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                color: 'var(--color-pink)'
              }}>{t("gamified")}</span>
                <span style={{
                fontSize: '0.83rem',
                color: 'var(--text-muted)'
              }}>{t("milestone_badges")}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <h2 style={{
          fontSize: '2rem',
          marginBottom: '8px'
        }}>
            {authMode === 'login' ? 'Welcome Back' : 'Join CarbonTrack'}
          </h2>
          <p style={{
          color: 'var(--text-secondary)',
          marginBottom: '30px'
        }}>
            {authMode === 'login' ? 'Please log in to your account' : 'Create an account to start tracking'}
          </p>

          <form onSubmit={handleAuth}>
            <div className="input-group">
              <label>{t("username")}</label>
              <input className="input-field" type="text" placeholder={t("enter_username")} value={usernameInput} onChange={e => setUsernameInput(e.target.value)} required />
            </div>

            <div className="input-group">
              <label>{t("password")}</label>
              <input className="input-field" type="password" placeholder={t("enter_password_min_6")} value={passwordInput} onChange={e => setPasswordInput(e.target.value)} required />
            </div>

            {authMode === 'register' && <>
                <div className="input-group">
                  <label>{t("invite_code_optional")}</label>
                  <input className="input-field" type="text" placeholder={t("eg_acme2026_to_join")} value={inviteCodeInput} onChange={e => setInviteCodeInput(e.target.value)} />
                </div>
              </>}

            {authError && <div style={{
            color: 'var(--color-rose)',
            fontSize: '0.85rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
                <Clock size={16} />
                <span>{authError}</span>
              </div>}

            <button className="btn-primary" type="submit" disabled={authLoading} style={{
            width: '100%',
            padding: '14px'
          }}>
              {authLoading ? <RefreshCw className="animate-spin" size={18} /> : authMode === 'login' ? 'Log In' : 'Create Account'}
            </button>
          </form>

          {/* ── Google OAuth2 Sign-In ─────────────────────────────────────── */}
          <div style={{
          margin: '24px 0',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
            <div style={{
            flex: 1,
            height: '1px',
            background: 'rgba(0, 240, 255, 0.12)'
          }} />
            <span style={{
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>{t("or_continue_with")}</span>
            <div style={{
            flex: 1,
            height: '1px',
            background: 'rgba(0, 240, 255, 0.12)'
          }} />
          </div>

          <button id="google-signin-btn" onClick={() => {
          if (!googleReady) {
            setAuthError('Google Sign-In is loading. Please try again in a moment.');
            return;
          }
          setGoogleLoading(true);
          setAuthError('');
          window.google.accounts.id.prompt(notification => {
            setGoogleLoading(false);
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
              setAuthError('Google One-Tap was blocked by the browser. Please allow popups or try regular login.');
            }
          });
        }} disabled={googleLoading} style={{
          width: '100%',
          padding: '13px 20px',
          borderRadius: '6px',
          border: '1px solid rgba(0, 240, 255, 0.18)',
          background: 'rgba(255,255,255,0.04)',
          color: 'var(--text-primary)',
          fontSize: '0.93rem',
          fontWeight: 600,
          fontFamily: 'var(--font-sans)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          transition: 'all 0.2s ease'
        }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
            {googleLoading ? <RefreshCw className="animate-spin" size={18} /> : <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>}
            {authMode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}
          </button>

          <div style={{
          marginTop: '24px',
          textAlign: 'center'
        }}>
            <span style={{
            color: 'var(--text-secondary)',
            fontSize: '0.9rem'
          }}>
              {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button onClick={() => {
            setAuthMode(authMode === 'login' ? 'register' : 'login');
            setAuthError('');
          }} style={{
            background: 'none',
            border: 'none',
            color: 'var(--color-cyan)',
            fontWeight: 'semibold',
            cursor: 'pointer',
            fontSize: '0.9rem',
            textDecoration: 'underline'
          }}>
              {authMode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        </div>
      </div>;
  }
  return <div className="app-container">
      {/* Floating Curved Navigation Command Dock */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div style={{
          display: 'flex',
          alignItems: 'center',
          justifycontent: 'center',
          width: '40px',
          height: '40px',
          borderRadius: '8px',
          background: 'rgba(0, 240, 255, 0.1)',
          border: '1px solid rgba(0, 240, 255, 0.25)',
          boxShadow: 'var(--shadow-cyan)',
          flexShrink: 0
        }}>
            <Leaf size={20} color="var(--color-cyan)" />
          </div>
          <span style={{
          fontSize: '1.25rem',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          background: 'var(--grad-primary)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          whiteSpace: 'nowrap'
        }} className="logo-text">{t("carbontrack")}</span>
        </div>

        <div className="nav-links">
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Trophy size={18} style={{
            flexShrink: 0
          }} />
            <span>{t("dashboard")}</span>
          </div>
          <div className={`nav-item ${activeTab === 'activities' ? 'active' : ''}`} onClick={() => setActiveTab('activities')}>
            <Calendar size={18} style={{
            flexShrink: 0
          }} />
            <span>{t("activities")}</span>
          </div>
          <div className={`nav-item ${activeTab === 'goals' ? 'active' : ''}`} onClick={() => setActiveTab('goals')}>
            <TrendingDown size={18} style={{
            flexShrink: 0
          }} />
            <span>{t("goals")}</span>
          </div>
          <div className={`nav-item ${activeTab === 'leaderboard' ? 'active' : ''}`} onClick={() => setActiveTab('leaderboard')}>
            <Users size={18} style={{
            flexShrink: 0
          }} />
            <span>{t("leaderboard")}</span>
          </div>
          <div className={`nav-item ${activeTab === 'badges' ? 'active' : ''}`} onClick={() => setActiveTab('badges')}>
            <Award size={18} style={{
            flexShrink: 0
          }} />
            <span>{t("badges")}</span>
          </div>
          <div className={`nav-item ${activeTab === 'ecohub' ? 'active' : ''}`} onClick={() => setActiveTab('ecohub')}>
            <Globe size={18} style={{
            flexShrink: 0
          }} />
            <span>{t("eco_hub")}</span>
          </div>

          {(user?.role === 'ORG_ADMIN' || user?.role === 'ADMIN') && <div className={`nav-item ${activeTab === 'corporate' ? 'active' : ''}`} onClick={() => setActiveTab('corporate')}>
              <Briefcase size={18} style={{
            flexShrink: 0
          }} />
              <span>{t("corporate_analytics")}</span>
            </div>}

          {activeTab === 'chatbot' && <>
              <div style={{
            height: '1px',
            background: 'var(--border-card)',
            margin: '12px 0'
          }} />
              <div className={`nav-item active`} onClick={() => setActiveTab('chatbot')}>
                <Bot size={18} style={{
              flexShrink: 0,
              color: 'var(--color-cyan)'
            }} />
                <span>{t("chatbot")}</span>
              </div>
            </>}
        </div>

        <div className="sidebar-footer">
          <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '10px',
          transition: 'background 0.2s',
          width: '100%',
          overflow: 'hidden'
        }} onClick={() => setIsProfileModalOpen(true)}>
            <div className="user-avatar">
              {user?.username?.charAt(0)}
            </div>
            <div style={{
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }} className="user-profile-info">
              <span style={{
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              whiteSpace: 'nowrap'
            }}>{user?.username}</span>
              <span style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)'
            }}>{user?.role === 'ORG_ADMIN' ? 'Org Manager' : user?.role}</span>
            </div>
          </div>

          <button onClick={handleLogout} className="btn-signout">
            <LogOut size={16} />
            <span className="btn-signout-text">{t("sign_out")}</span>
          </button>
        </div>
      </div>

      {/* Main Viewport Panel */}
      <div className="main-content">
        {globalErrorMsg && <div style={{
        background: 'rgba(239, 68, 68, 0.15)',
        border: '1px solid rgba(239, 68, 68, 0.4)',
        padding: '12px 20px',
        borderRadius: '8px',
        color: '#fca5a5',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
            <Clock size={18} color="#ef4444" />
            <span>{globalErrorMsg}</span>
          </div>}

        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px'
      }}>
          <div>
            <h1 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.8rem',
            color: 'rgba(255, 255, 255, 0.85)'
          }}>
              {activeTab === 'dashboard' && t("tab_title_dashboard")}
              {activeTab === 'activities' && t("tab_title_activities")}
              {activeTab === 'goals' && t("tab_title_goals")}
              {activeTab === 'leaderboard' && t("tab_title_leaderboard")}
              {activeTab === 'corporate' && t("tab_title_corporate")}
              {activeTab === 'ecohub' && t("tab_title_ecohub")}
              {activeTab === 'badges' && t("tab_title_badges")}
              {activeTab === 'chatbot' && t("tab_title_chatbot")}
            </h1>
            <p style={{
            color: 'var(--text-secondary)',
            fontSize: '0.95rem',
            marginTop: '4px'
          }}>
              {activeTab === 'dashboard' && t("tab_desc_dashboard")}
              {activeTab === 'activities' && t("tab_desc_activities")}
              {activeTab === 'goals' && t("tab_desc_goals")}
              {activeTab === 'leaderboard' && t("tab_desc_leaderboard")}
              {activeTab === 'corporate' && t("tab_desc_corporate")}
              {activeTab === 'ecohub' && t("tab_desc_ecohub")}
              {activeTab === 'badges' && t("tab_desc_badges")}
              {activeTab === 'chatbot' && t("tab_desc_chatbot")}
            </p>
          </div>

          {activeTab !== 'corporate' && activeTab !== 'ecohub' && activeTab !== 'chatbot' && <button className="btn-primary" onClick={() => setIsLogModalOpen(true)}>
              <Plus size={18} />
              <span>{t("log_activity")}</span>
            </button>}
        </div>

        {/* --- VIEW: DASHBOARD --- */}
        {activeTab === 'dashboard' && <div>
            <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '15px'
        }}>
              <h2 style={{
            margin: 0,
            fontSize: '1.5rem',
            fontFamily: 'var(--font-display)',
            color: 'var(--text-primary)'
          }}>{t("personal_dashboard")}</h2>
              <DownloadCsrReport token={token} />
            </div>

            {/* KPI Metrics Row */}
            <div className="metrics-row">
              <div className="metric-card">
                <span className="title">{t("total_footprint")}</span>
                <span className="value">
                  {Math.round(summary.totalCo2e)}{t("kg")}</span>
                <span style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>{t("coe_lifetime_total")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("month_change")}</span>
                <span className="value">
                  {summary.momComparison?.percentageDifference || 0}%
                </span>
                <span style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>
                  {summary.momComparison?.percentageDifference <= 0 ? 'Decreased' : 'Increased'}{t("vs_last_month")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("daily_streak")}</span>
                <span className="value" style={{
              color: 'var(--color-green)'
            }}>
                  {summary.currentStreak || 0}
                </span>
                <span style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>{t("active_streak_days")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("benchmarking")}</span>
                <span className="value">
                  {summary.peerComparison?.percentageDifference || 0}%
                </span>
                <span style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>
                  {summary.peerComparison?.percentageDifference <= 0 ? 'Under' : 'Over'}{t("peer_average_footprint")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("badges_earned")}</span>
                <span className="value">{summary.earnedBadges.length}</span>
                <div style={{
              display: 'flex',
              gap: '6px',
              marginTop: '6px'
            }}>
                  {summary.earnedBadges.slice(0, 3).map((b, idx) => <span key={idx} title={b} style={{
                fontSize: '1.2rem'
              }}>
                      {getBadgeEmoji(b)}
                    </span>)}
                  {summary.earnedBadges.length > 3 && <span style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                paddingLeft: '4px'
              }}>+{summary.earnedBadges.length - 3}{t("more")}</span>}
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="charts-grid">
              <div className="glass-panel" style={{
            height: '400px',
            display: 'flex',
            flexDirection: 'column'
          }}>
                <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 600,
              textAlign: 'center',
              marginBottom: '20px',
              textTransform: 'none'
            }}>{t("category_footprint_breakdown")}</h3>
                <div style={{
              flex: 1,
              minHeight: 0
            }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={summary.categoryBreakdown.filter(c => c.amount > 0)} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="amount" nameKey="category">
                        {summary.categoryBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || '#ccc'} />)}
                      </Pie>
                      <Tooltip contentStyle={{
                    background: 'rgba(6, 7, 20, 0.95)',
                    borderColor: 'rgba(0, 240, 255, 0.3)',
                    borderRadius: '8px',
                    color: '#fff',
                    backdropFilter: 'blur(10px)',
                    fontFamily: 'var(--font-sans)'
                  }} formatter={value => `${value} kg CO2e`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel" style={{
            height: '400px',
            display: 'flex',
            flexDirection: 'column'
          }}>
                <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
                  <h3 style={{
                fontSize: '1.15rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0,
                textTransform: 'none'
              }}>
                    <TrendingDown size={18} color="var(--color-cyan)" />
                    <span>{t("weekly_trend_kg_coe")}</span>
                  </h3>
                  <div style={{
                display: 'flex',
                gap: '4px',
                background: 'rgba(255,255,255,0.03)',
                padding: '3px',
                borderRadius: '6px'
              }}>
                    {['daily', 'weekly', 'monthly'].map(interval => <button key={interval} onClick={() => setTrendInterval(interval)} style={{
                  background: trendInterval === interval ? interval === 'daily' ? 'var(--color-cyan)' : interval === 'weekly' ? 'var(--color-pink)' : 'var(--color-amber)' : 'transparent',
                  color: trendInterval === interval ? '#020208' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: trendInterval === interval ? '700' : '500',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all 0.15s ease'
                }}>
                        {t(interval)}
                      </button>)}
                  </div>
                </div>
                <div style={{
              flex: 1,
              minHeight: 0
            }}>
                  {trendInterval === 'daily' && <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyTrend} margin={{
                  top: 10,
                  right: 10,
                  left: -20,
                  bottom: 0
                }}>
                        <defs>
                          <linearGradient id="colorCo2Daily" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-cyan)" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="var(--color-cyan)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <Tooltip contentStyle={{
                    background: 'rgba(6, 7, 20, 0.95)',
                    borderColor: 'rgba(0, 240, 255, 0.3)',
                    borderRadius: '8px',
                    color: '#fff',
                    backdropFilter: 'blur(10px)',
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <Area type="monotone" dataKey="amount" name={t("amount")} stroke="var(--color-cyan)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCo2Daily)" />
                      </AreaChart>
                    </ResponsiveContainer>}
                  {trendInterval === 'weekly' && <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyTrend} margin={{
                  top: 10,
                  right: 10,
                  left: -20,
                  bottom: 0
                }}>
                        <defs>
                          <linearGradient id="colorCo2Weekly" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-pink)" stopOpacity={0.85} />
                            <stop offset="95%" stopColor="var(--color-blue)" stopOpacity={0.25} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <Tooltip contentStyle={{
                    background: 'rgba(6, 7, 20, 0.95)',
                    borderColor: 'rgba(255, 0, 127, 0.3)',
                    borderRadius: '8px',
                    color: '#fff',
                    backdropFilter: 'blur(10px)',
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <Bar dataKey="amount" name={t("amount")} fill="url(#colorCo2Weekly)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>}
                  {trendInterval === 'monthly' && <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weeklyTrend} margin={{
                  top: 10,
                  right: 10,
                  left: -20,
                  bottom: 0
                }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <Tooltip contentStyle={{
                    background: 'rgba(6, 7, 20, 0.95)',
                    borderColor: 'rgba(255, 200, 0, 0.3)',
                    borderRadius: '8px',
                    color: '#fff',
                    backdropFilter: 'blur(10px)',
                    fontFamily: 'var(--font-sans)'
                  }} />
                        <Line type="monotone" dataKey="amount" name={t("amount")} stroke="var(--color-amber)" strokeWidth={3} activeDot={{
                    r: 8
                  }} />
                      </LineChart>
                    </ResponsiveContainer>}
                </div>
              </div>
            </div>

            {/* Peer Benchmarking Module */}
            {summary.benchmarking && <div className="glass-panel" style={{
          marginBottom: '24px'
        }}>
                <h3 style={{
            fontSize: '1.25rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
                  <Users size={20} color="var(--color-cyan)" />
                  <span>{t("peer_benchmarking")}</span>
                </h3>

                <div style={{
            background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.08), rgba(255, 0, 127, 0.08))',
            padding: '24px',
            borderRadius: '10px',
            marginBottom: '24px',
            border: '1px solid rgba(0, 240, 255, 0.2)',
            textAlign: 'center'
          }}>
                  <div style={{
              fontSize: '2.5rem',
              marginBottom: '8px'
            }}>🏆</div>
                  <h4 style={{
              fontSize: '1.4rem',
              color: '#fff',
              margin: '0 0 8px 0',
              fontFamily: 'var(--font-display)'
            }}>{t("you_are_in_the")}{summary.benchmarking.userPercentile}{t("of_ecofriendly_users")}</h4>
                  <p style={{
              color: 'var(--text-secondary)',
              margin: 0,
              fontSize: '0.95rem'
            }}>{t("keep_up_the_great")}{Math.max(0, 100 - summary.benchmarking.userPercentile)}{t("of_the_community")}</p>
                </div>

                <h4 style={{
            fontSize: '1.05rem',
            marginBottom: '16px',
            color: 'var(--text-primary)'
          }}>{t("category_comparison_kg_coe")}</h4>
                <div style={{
            height: '300px'
          }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.benchmarking.categoryComparisons} layout="vertical" margin={{
                top: 5,
                right: 30,
                left: 20,
                bottom: 5
              }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                      <XAxis type="number" stroke="var(--text-secondary)" fontSize={11} style={{
                  fontFamily: 'var(--font-mono)'
                }} />
                      <YAxis dataKey="category" type="category" stroke="var(--text-secondary)" fontSize={11} width={80} style={{
                  fontFamily: 'var(--font-display)'
                }} />
                      <Tooltip contentStyle={{
                  background: 'rgba(6, 7, 20, 0.95)',
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff',
                  backdropFilter: 'blur(10px)'
                }} />
                      <Legend />
                      <Bar dataKey="userTotal" name="Your Footprint" fill="var(--color-green)" radius={[0, 4, 4, 0]} barSize={14} />
                      <Bar dataKey="platformAverage" name="Platform Average" fill="var(--color-cyan)" radius={[0, 4, 4, 0]} barSize={14} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>}

            {/* Bottom Row: Active Goals & Smart Tips */}
            <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr',
          gap: '24px'
        }}>
              <div className="glass-panel">
                <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
                  <h3 style={{
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                    <Trophy size={18} color="var(--color-amber)" />
                    <span>{t("active_carbon_budgets")}</span>
                  </h3>
                  <button className="btn-secondary" style={{
                padding: '6px 12px',
                fontSize: '0.8rem'
              }} onClick={() => setIsGoalModalOpen(true)}>
                    <Plus size={14} />
                    <span>{t("add_goal")}</span>
                  </button>
                </div>

                <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
                  {goals.filter(g => g.status === 'ACTIVE').length === 0 ? <div style={{
                textAlign: 'center',
                padding: '30px',
                color: 'var(--text-secondary)',
                fontSize: '0.9rem'
              }}>{t("no_active_reduction_goals")}</div> : goals.filter(g => g.status === 'ACTIVE').map(goal => <div key={goal.id} className="goal-card">
                        <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  fontSize: '0.9rem'
                }}>
                          <span style={{
                    fontWeight: '600',
                    textTransform: 'capitalize'
                  }}>
                            {goal.targetCategory === 'OVERALL' ? 'Overall Footprint' : `${goal.targetCategory.toLowerCase()} budget`} ({goal.targetReductionPercentage}{t("cut")}</span>
                          <span style={{
                    color: goal.currentValue > goal.targetValue ? 'var(--color-rose)' : 'var(--color-green)',
                    fontWeight: '700',
                    fontFamily: 'var(--font-sans)'
                  }}>
                            {goal.currentValue} / {goal.targetValue}{t("kg_coe")}</span>
                        </div>

                        <div className="progress-container" style={{
                  marginBottom: '8px'
                }}>
                          <div className={`progress-fill ${goal.currentValue > goal.targetValue ? 'rose' : goal.progressPercentage >= 80 ? 'blue' : 'green'}`} style={{
                    width: `${Math.min(100, goal.progressPercentage)}%`
                  }} />
                        </div>

                        <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)'
                }}>
                          <span>{t("starts")}{goal.startDate}</span>
                          <span>{Math.round(goal.progressPercentage)}{t("budget_utilized")}</span>
                          <span>{t("ends")}{goal.endDate}</span>
                        </div>
                      </div>)}
                </div>
              </div>

              {/* CarbonTrack AI Assistant Teaser Card (Replaces Personalized Reduction Tips) */}
              <div className="glass-panel" style={{
            display: 'flex',
            flexDirection: 'column',
            background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.05), rgba(255, 0, 127, 0.05))',
            border: '1px solid rgba(0, 240, 255, 0.25)'
          }}>
                <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px'
            }}>
                  <h3 style={{
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0
              }}>
                    <Bot size={20} color="var(--color-cyan)" />
                    <span style={{
                  background: 'var(--grad-primary)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 800
                }}>{t("carbontrack_ai_assistant")}</span>
                  </h3>
                  <span className="saving-badge" style={{
                fontSize: '0.75rem'
              }}>{t("live_ai")}</span>
                </div>

                <p style={{
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.4',
              marginBottom: '16px'
            }}>{t("get_realtime_insights_personalized")}</p>

                <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginBottom: '20px',
              flex: 1
            }}>
                  {["Why is my food emission high?", "Which category contributes the most?", "How can I reach my monthly carbon goal?", "How much can I save?"].map((chip, idx) => <button key={idx} onClick={() => {
                setIsChatbotUnlocked(true);
                setActiveTab('chatbot');
                handleSendChatMessage(chip);
              }} style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(0, 240, 255, 0.15)',
                borderRadius: '8px',
                padding: '8px 12px',
                color: 'var(--text-primary)',
                fontSize: '0.82rem',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease'
              }} onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--color-cyan)';
                e.currentTarget.style.background = 'rgba(0, 240, 255, 0.08)';
              }} onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
              }}>
                      <span>{chip}</span>
                      <ChevronRight size={14} color="var(--color-cyan)" />
                    </button>)}
                </div>

                <button className="btn-primary" onClick={() => {
              setIsChatbotUnlocked(true);
              setActiveTab('chatbot');
            }} style={{
              width: '100%',
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
                  <Bot size={18} />
                  <span>{t("launch_ai_assistant")}</span>
                </button>
              </div>
            </div>
          </div>}

        {/* --- VIEW: ACTIVITIES --- */}
        {activeTab === 'activities' && <div className="glass-panel">
            <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
              <h3 style={{
            fontSize: '1.25rem'
          }}>{t("activity_history")}</h3>
            </div>

            {logs.length === 0 ? <div style={{
          textAlign: 'center',
          padding: '40px',
          color: 'var(--text-secondary)'
        }}>{t("no_activities_logged_yet")}</div> : <div className="custom-table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>{t("category")}</th>
                      <th>{t("activity_type")}</th>
                      <th>{t("quantity")}</th>
                      <th>{t("unit")}</th>
                      <th>{t("log_date")}</th>
                      <th>{t("calculated_coe")}</th>
                      <th>{t("actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map(log => <tr key={log.id}>
                        <td>
                          <span className={`cat-badge ${log.category.toLowerCase()}`}>
                            {log.category}
                          </span>
                        </td>
                        <td style={{
                  fontWeight: '500'
                }}>
                          {EMISSION_COEFFICIENTS[log.category]?.[log.activityType]?.name || log.activityType.replace('_', ' ')}
                        </td>
                        <td style={{
                  fontFamily: 'var(--font-mono)'
                }}>{log.quantity}</td>
                        <td>{log.unit}</td>
                        <td>{log.logDate}</td>
                        <td style={{
                  color: 'var(--color-pink)',
                  fontWeight: '700',
                  fontFamily: 'var(--font-mono)'
                }}>{log.calculatedCo2e}{t("kg")}</td>
                        <td>
                          <button onClick={() => handleDeleteLog(log.id)} style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }} onMouseEnter={e => e.currentTarget.style.color = 'var(--color-pink)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>)}
                  </tbody>
                </table>
              </div>}
          </div>}

        {/* --- VIEW: GOALS --- */}
        {activeTab === 'goals' && <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
      }}>
            {/* Active Goals Section */}
            <div className="glass-panel">
              <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
                <h3 style={{
              fontSize: '1.25rem'
            }}>{t("active_carbon_budgets")}</h3>
                <button className="btn-primary" onClick={() => setIsGoalModalOpen(true)} style={{
              padding: '8px 16px',
              fontSize: '0.85rem'
            }}>
                  <Plus size={16} />
                  <span>{t("configure_goal")}</span>
                </button>
              </div>

              <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px'
          }}>
                {goals.filter(g => g.status === 'ACTIVE').length === 0 ? <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '30px',
              color: 'var(--text-secondary)',
              fontSize: '0.9rem'
            }}>{t("no_active_reduction_budgets")}</div> : goals.filter(g => g.status === 'ACTIVE').map(goal => <div key={goal.id} className="goal-card">
                      <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                        <span style={{
                  fontSize: '1rem',
                  fontWeight: '700',
                  textTransform: 'capitalize'
                }}>
                          {goal.targetCategory === 'OVERALL' ? 'Overall footprint limit' : `${goal.targetCategory.toLowerCase()} reduction`}
                        </span>
                        <span className="cat-badge" style={{
                  background: 'rgba(0, 240, 255, 0.08)',
                  color: 'var(--color-cyan)'
                }}>
                          -{goal.targetReductionPercentage}{t("target")}</span>
                      </div>

                      <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '14px'
              }}>
                        <span style={{
                  fontSize: '1.8rem',
                  fontWeight: 'bold',
                  color: goal.currentValue > goal.targetValue ? 'var(--color-rose)' : 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)'
                }}>
                          {goal.currentValue}
                        </span>
                        <span style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.9rem',
                  marginLeft: '6px'
                }}>
                          / {goal.targetValue}{t("kg_coe_budget_limit")}</span>
                      </div>

                      <div className="progress-container" style={{
                marginBottom: '14px'
              }}>
                        <div className={`progress-fill ${goal.currentValue > goal.targetValue ? 'rose' : goal.progressPercentage >= 80 ? 'blue' : 'green'}`} style={{
                  width: `${Math.min(100, goal.progressPercentage)}%`
                }} />
                      </div>

                      <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                marginBottom: '16px'
              }}>
                        <span>{t("logged")}{Math.round(goal.progressPercentage)}{t("of_budget")}</span>
                        <span>{goal.endDate}{t("deadline")}</span>
                      </div>

                      {(() => {
                const daysLeft = Math.max(1, Math.ceil((new Date(goal.endDate) - new Date()) / (1000 * 60 * 60 * 24)));
                const remainingCo2 = goal.targetValue - goal.currentValue;
                const dailyTarget = remainingCo2 > 0 ? (remainingCo2 / daysLeft).toFixed(1) : 0;
                const projectionData = [{
                  day: 'Start',
                  val: 0,
                  target: 0
                }, {
                  day: 'Now',
                  val: goal.currentValue,
                  target: goal.targetValue * (goal.progressPercentage / 100)
                }, {
                  day: 'End',
                  val: goal.currentValue + dailyTarget * daysLeft * 1.2,
                  target: goal.targetValue
                }];
                return <div style={{
                  marginBottom: '16px',
                  padding: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.05)'
                }}>
                            <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px'
                  }}>
                              <span style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)'
                    }}>{t("daily_target_to_stay")}</span>
                              <span style={{
                      fontSize: '0.9rem',
                      fontWeight: 'bold',
                      color: 'var(--color-cyan)',
                      fontFamily: 'var(--font-mono)'
                    }}>{dailyTarget}{t("kgday")}</span>
                            </div>
                            <div style={{
                    height: '60px',
                    width: '100%'
                  }}>
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={projectionData}>
                                  <Line type="monotone" dataKey="val" stroke="var(--color-pink)" strokeWidth={2} strokeDasharray="3 3" dot={{
                          r: 2
                        }} />
                                  <Line type="monotone" dataKey="target" stroke="var(--color-green)" strokeWidth={2} dot={false} />
                                  <Tooltip contentStyle={{
                          background: 'rgba(6,7,20,0.9)',
                          border: 'none',
                          fontSize: '0.75rem',
                          color: '#fff'
                        }} />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                            <div style={{
                    display: 'flex',
                    gap: '8px',
                    fontSize: '0.7rem',
                    color: 'var(--text-muted)',
                    justifyContent: 'center',
                    marginTop: '4px'
                  }}>
                              <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}><div style={{
                        width: '8px',
                        height: '2px',
                        background: 'var(--color-green)'
                      }}></div>{t("target_1")}</span>
                              <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}><div style={{
                        width: '8px',
                        height: '2px',
                        background: 'var(--color-pink)',
                        borderBottom: '1px dashed var(--color-pink)'
                      }}></div>{t("projected")}</span>
                            </div>
                          </div>;
              })()}

                      <button className="btn-secondary" onClick={() => handleDeleteGoal(goal.id)} style={{
                alignSelf: 'flex-start',
                padding: '6px 12px',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                borderColor: 'rgba(255, 0, 127, 0.2)',
                color: 'var(--color-pink)'
              }}>
                        <Trash2 size={12} />
                        <span>{t("cancel_goal")}</span>
                      </button>
                    </div>)}
              </div>
            </div>

            {/* Historical Goals Section */}
            <div className="glass-panel">
              <h3 style={{
            fontSize: '1.25rem',
            marginBottom: '20px'
          }}>{t("milestone_history")}</h3>
              {goals.filter(g => g.status !== 'ACTIVE').length === 0 ? <div style={{
            textAlign: 'center',
            padding: '30px',
            color: 'var(--text-secondary)',
            fontSize: '0.9rem'
          }}>{t("no_historical_carbon_goals")}</div> : <div className="custom-table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>{t("category")}</th>
                        <th>{t("target_reduction")}</th>
                        <th>{t("goal_period")}</th>
                        <th>{t("target_limit")}</th>
                        <th>{t("actual_footprint")}</th>
                        <th>{t("status")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {goals.filter(g => g.status !== 'ACTIVE').map(goal => <tr key={goal.id}>
                          <td style={{
                    fontWeight: '700'
                  }}>{goal.targetCategory}</td>
                          <td style={{
                    fontFamily: 'var(--font-mono)'
                  }}>-{goal.targetReductionPercentage}%</td>
                          <td>{goal.startDate}{t("to")}{goal.endDate}</td>
                          <td style={{
                    fontFamily: 'var(--font-mono)'
                  }}>{goal.targetValue}{t("kg")}</td>
                          <td style={{
                    fontFamily: 'var(--font-mono)'
                  }}>{goal.currentValue}{t("kg")}</td>
                          <td>
                            <span className="cat-badge" style={{
                      background: goal.status === 'COMPLETED' ? 'rgba(57, 255, 20, 0.15)' : 'rgba(255, 0, 127, 0.15)',
                      color: goal.status === 'COMPLETED' ? 'var(--color-green)' : 'var(--color-pink)'
                    }}>
                              {goal.status}
                            </span>
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                </div>}
            </div>
          </div>}

        {/* --- VIEW: LEADERBOARD --- */}
        {activeTab === 'leaderboard' && (() => {
        // Helpers defined outside JSX to avoid hook violations
        const top50Global = globalLeaderboard.slice(0, 50);
        const top50Org = orgLeaderboard.slice(0, 50);
        const lbDisplayTop3 = lbScope === 'global' ? top50Global.slice(0, 3) : top50Org.slice(0, 3);
        const lbDisplayList = lbScope === 'global' ? top50Global.slice(3) : top50Org.slice(3);
        const lbGetGender = userId => {
          const hash = [...String(userId)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
          return ['male', 'female', 'neutral'][hash % 3];
        };
        const lbGetSparklinePoints = (seed, width = 120, height = 25) => {
          const pts = [];
          let y = height / 2;
          for (let i = 0; i < 8; i++) {
            y += (seed * (i + 3) % 7 - 3) * height * 0.12;
            y = Math.max(3, Math.min(height - 3, y));
            pts.push({
              x: i / 7 * width,
              y
            });
          }
          return pts.map(p => `${p.x},${p.y}`).join(' ');
        };
        const lbGetTrend = userId => {
          const v = [...String(userId)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
          if (v === 0) return {
            label: '⬇ -2',
            cls: 'down'
          };
          if (v === 1) return {
            label: 'NEW',
            cls: 'new'
          };
          if (v === 2) return {
            label: '⬆ +1',
            cls: 'up'
          };
          if (v === 3) return {
            label: '⬆ +3',
            cls: 'up'
          };
          return {
            label: '⬇ -1',
            cls: 'down'
          };
        };
        const lbAiComment = (() => {
          const myEntry = globalLeaderboard.find(r => r.username === user?.username);
          if (!myEntry) return '🌍 Leaderboard is live! See how the eco community is performing this month.';
          const rank = myEntry.rank;
          const total = globalLeaderboard.length;
          if (rank === 1) return `🏆 Incredible! ${myEntry.username}, you're the #1 Carbon Champion this month with just ${myEntry.totalCo2e} kg CO₂!`;
          if (rank <= 3) return `🥇 Amazing work! You're in the Top 3 eco leaders this month at Rank #${rank}. Keep it up!`;
          if (rank <= 10) {
            const above = globalLeaderboard[rank - 2];
            const diff = above ? (myEntry.totalCo2e - above.totalCo2e).toFixed(1) : '?';
            return `📈 You're at Rank #${rank}. Just ${diff} kg CO₂ separates you from Rank #${rank - 1}. Log more sustainable activities!`;
          }
          const topUser = lbTop3[0];
          return `🌱 You're at Rank #${rank} of ${total}. ${topUser?.username || 'The leader'} is leading with ${topUser?.totalCo2e} kg CO₂. Every sustainable choice counts!`;
        })();
        return <div className="leaderboard-page-wrapper fade-in">
              {/* Cinematic overlay */}
              {cinematicActive && <LeaderboardCinematic onComplete={() => {
            setCinematicActive(false);
            sessionStorage.setItem('leaderboard_intro_played', '1');
          }} />}

              {/* Page Header */}
              <div className="leaderboard-header-bar">
                <div className="leaderboard-title-group">
                  <Trophy size={28} color="#ffd700" />
                  <h2>{t("community_eco_leaderboard")}</h2>
                </div>
                <button className="replay-intro-btn" onClick={() => setCinematicActive(true)}>
                  <Sparkles size={14} />{t("replay_intro")}</button>
              </div>

              {/* AI Commentary Bar */}
              <div className="ai-commentary-bar">
                <Sparkles size={20} color="var(--color-cyan)" style={{
              flexShrink: 0
            }} />
                <p className="ai-commentary-text">{lbAiComment}</p>
              </div>

              {/* Scope Tabs */}
              <div className="leaderboard-tabs">
                <button className={`lb-tab ${lbScope === 'global' ? 'active' : ''}`} onClick={() => setLbScope('global')}>{t("global_rankings")}</button>
                {user?.organizationName && <button className={`lb-tab ${lbScope === 'org' ? 'active' : ''}`} onClick={() => setLbScope('org')}>
                    🏢 {user.organizationName}
                  </button>}
              </div>

              {/* Champions Podium */}
              {lbDisplayTop3.length > 0 && <div className="champions-podium-wrapper glass-panel">
                  <div style={{
              textAlign: 'center',
              marginBottom: '6px'
            }}>
                    <span style={{
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-display)',
                letterSpacing: '1.5px',
                textTransform: 'uppercase'
              }}>{t("top_3_champions")}</span>
                  </div>
                  <div className="champions-podium-container">
                    {[lbDisplayTop3[1] ? {
                ...lbDisplayTop3[1],
                podiumRank: 2
              } : null, lbDisplayTop3[0] ? {
                ...lbDisplayTop3[0],
                podiumRank: 1
              } : null, lbDisplayTop3[2] ? {
                ...lbDisplayTop3[2],
                podiumRank: 3
              } : null].filter(Boolean).map(row => {
                const gender = row.userId === user?.id ? userGender : lbGetGender(row.userId);
                const CrownIcon = row.podiumRank === 1 ? <Crown size={32} color="#FFD700" strokeWidth={2.5} style={{
                  filter: 'drop-shadow(0 0 10px rgba(255, 215, 0, 0.8))',
                  marginBottom: '8px'
                }} /> : row.podiumRank === 2 ? <Medal size={26} color="#C0C0C0" strokeWidth={2.5} style={{
                  filter: 'drop-shadow(0 0 8px rgba(192, 192, 192, 0.6))',
                  marginBottom: '8px'
                }} /> : <Medal size={26} color="#CD7F32" strokeWidth={2.5} style={{
                  filter: 'drop-shadow(0 0 8px rgba(205, 127, 50, 0.6))',
                  marginBottom: '8px'
                }} />;
                return <div key={row.userId} className={`podium-column rank-${row.podiumRank}`}>
                          <div className="podium-spotlight" />
                          <div className="podium-avatar-stage" style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                  }}>
                            <div className="podium-crown-label">
                              {CrownIcon}
                            </div>
                            <AnimatedAvatar gender={gender} rank={row.podiumRank} />
                            <div className="podium-user-name">
                              {row.username}
                              {row.isCurrentUser && <span style={{
                        fontSize: '0.65rem',
                        color: 'var(--color-green)',
                        marginLeft: '4px'
                      }}>{t("you")}</span>}
                            </div>
                            <div className="podium-co2-tag">{row.totalCo2e}{t("kg_co")}</div>
                            {row.badges?.length > 0 && <div className="podium-badges">
                                {row.badges.slice(0, 3).map((b, idx) => <span key={idx} title={b}>{getBadgeEmoji(b)}</span>)}
                              </div>}
                            <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      marginTop: '8px',
                      alignItems: 'center'
                    }}>
                              <div style={{
                        fontSize: '0.65rem',
                        color: 'var(--color-cyan)',
                        background: 'rgba(0,240,255,0.1)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        whiteSpace: 'nowrap'
                      }}>
                                {row.habitTip}
                              </div>
                              <div style={{
                        fontSize: '0.65rem',
                        color: 'var(--color-amber)',
                        background: 'rgba(255,200,0,0.1)',
                        padding: '2px 6px',
                        borderRadius: '4px'
                      }}>{t("best")}{row.strongestCategory}
                              </div>
                            </div>
                          </div>
                          <div className="podium-block">#{row.podiumRank}</div>
                        </div>;
              })}
                  </div>
                </div>}

              {/* Premium Cards for ranks 4+ */}
              {lbDisplayList.length > 0 && <div className="premium-cards-list">
                  {lbDisplayList.map(row => {
              const gender = row.userId === user?.id ? userGender : lbGetGender(row.userId);
              const trend = lbGetTrend(row.userId);
              const sparkPts = lbGetSparklinePoints(row.userId);
              const isMe = row.isCurrentUser;
              const above = globalLeaderboard[row.rank - 2];
              const gapToNext = above ? (row.totalCo2e - above.totalCo2e).toFixed(1) : null;
              const progressPct = above ? Math.max(5, Math.min(95, 100 - (row.totalCo2e - above.totalCo2e) / (row.totalCo2e + 1) * 80)) : 80;
              return <div key={row.userId} className={`premium-user-card ${isMe ? 'current-user' : ''}`}>
                        <div className="card-left-section">
                          <div className="card-rank-display">
                            <span className="card-rank-number" style={{
                      color: row.rank <= 5 ? 'var(--color-amber)' : row.rank <= 10 ? 'var(--color-cyan)' : 'var(--text-muted)'
                    }}>#{row.rank}</span>
                            <span className={`rank-indicator ${trend.cls}`}>{trend.label}</span>
                          </div>
                          <div className="card-avatar-wrapper">
                            <AnimatedAvatar gender={gender} rank={row.rank} isMini={true} />
                          </div>
                          <div className="card-user-info">
                            <div className="card-username">
                              {row.username}
                              {isMe && <span style={{
                        fontSize: '0.7rem',
                        color: 'var(--color-cyan)',
                        background: 'rgba(0,240,255,0.1)',
                        padding: '1px 6px',
                        borderRadius: '8px'
                      }}>{t("you_1")}</span>}
                            </div>
                            <div className="card-org-name">{row.organizationName}</div>
                            {row.badges?.length > 0 && <div style={{
                      display: 'flex',
                      gap: '3px',
                      fontSize: '0.85rem',
                      marginTop: '2px'
                    }}>
                                {row.badges.slice(0, 4).map((b, idx) => <span key={idx} title={b}>{getBadgeEmoji(b)}</span>)}
                              </div>}
                          </div>
                        </div>

                        <div className="card-stats-section">
                          <div className="stat-item">
                            <span className="label">{t("co_this_month")}</span>
                            <span className="val co2-val">{row.totalCo2e}{t("kg")}</span>
                          </div>
                          <div className="stat-item">
                            <span className="label">{t("est_trees_saved")}</span>
                            <span className="val trees-val">~{Math.max(0, Math.round((100 - row.totalCo2e) / 21))} 🌳</span>
                          </div>
                          <div className="stat-item">
                            <span className="label">{t("strength")}</span>
                            <span className="val" style={{
                      color: 'var(--color-amber)',
                      fontSize: '0.85rem',
                      fontWeight: 'bold'
                    }}>
                              {row.strongestCategory}
                            </span>
                          </div>
                        </div>

                        <div className="card-right-section">
                          <div style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-cyan)',
                    background: 'rgba(0,240,255,0.05)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: '1px solid rgba(0,240,255,0.1)',
                    marginBottom: '8px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '140px'
                  }} title={row.habitTip}>
                            {row.habitTip}
                          </div>
                          <svg className="card-sparkline-box" viewBox="0 0 120 25" preserveAspectRatio="none" style={{
                    marginTop: 'auto'
                  }}>
                            <defs>
                              <linearGradient id={`sg-${row.userId}`} x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="var(--color-cyan)" stopOpacity="0.2" />
                                <stop offset="100%" stopColor="var(--color-cyan)" stopOpacity="0.8" />
                              </linearGradient>
                            </defs>
                            <polyline points={sparkPts} fill="none" stroke={`url(#sg-${row.userId})`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          {gapToNext && <div className="card-progress-box">
                              <div className="card-progress-text">
                                <span>{t("next_rank_gap")}</span>
                                <span style={{
                        color: 'var(--color-cyan)'
                      }}>{gapToNext}{t("kg")}</span>
                              </div>
                              <div className="progress-container">
                                <div className="progress-fill blue" style={{
                        width: `${progressPct}%`
                      }} />
                              </div>
                            </div>}
                        </div>
                      </div>;
            })}
                </div>}
            </div>;
      })()}


        {/* --- VIEW: CORPORATE ANALYTICS --- */}
        {activeTab === 'corporate' && orgSummary && <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
      }}>
            <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
              <h2 style={{
            margin: 0,
            fontSize: '1.5rem',
            fontFamily: 'var(--font-display)',
            color: 'var(--text-primary)'
          }}>{t("corporate_dashboard")}</h2>
              <DownloadCsrReport token={token} orgId={user?.organization?.id || user?.orgId || 1} />
            </div>
            
            {/* KPI Corporate row */}
            <div className="metrics-row">
              <div className="metric-card">
                <span className="title">{t("organization_name")}</span>
                <span className="value" style={{
              fontSize: '1.5rem',
              padding: '4px 0'
            }}>{orgSummary.orgName}</span>
                <span style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)'
            }}>{t("corporate_reporting_dashboard")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("invite_code")}</span>
                <span className="value" style={{
              color: 'var(--color-green)',
              fontFamily: 'var(--font-mono)'
            }}>{orgSummary.inviteCode}</span>
                <span style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)'
            }}>{t("share_code_to_onboard")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("active_members")}</span>
                <span className="value" style={{
              fontFamily: 'var(--font-mono)'
            }}>{orgSummary.memberCount}</span>
                <span style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)'
            }}>{t("employees_tracking_carbon_logs")}</span>
              </div>

              <div className="metric-card">
                <span className="title">{t("company_total")}</span>
                <span className="value" style={{
              fontFamily: 'var(--font-mono)'
            }}>{orgSummary.totalCo2e}{t("kg")}</span>
                <span style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)'
            }}>{t("coe_aggregate_this_month")}</span>
              </div>
            </div>

            <div className="charts-grid">
              <div className="glass-panel" style={{
            height: '360px',
            display: 'flex',
            flexDirection: 'column'
          }}>
                <h3 style={{
              fontSize: '1.15rem',
              marginBottom: '20px'
            }}>{t("company_emissions_by_category")}</h3>
                <div style={{
              flex: 1,
              minHeight: 0
            }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={orgSummary.categoryBreakdown} margin={{
                  top: 10,
                  right: 10,
                  left: -20,
                  bottom: 0
                }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="category" stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-display)'
                  }} />
                      <YAxis stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-mono)'
                  }} />
                      <Tooltip formatter={value => `${value} kg CO2e`} />
                      <Bar dataKey="amount" fill="var(--color-cyan)" radius={[4, 4, 0, 0]}>
                        {orgSummary.categoryBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || '#ccc'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel">
                <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
                  <h3 style={{
                fontSize: '1.15rem',
                margin: 0
              }}>{t("employee_footprint_leaderboard")}</h3>
                  <button className="btn-secondary" style={{
                padding: '6px 12px',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }} onClick={() => {
                const headers = ['Rank', 'Employee Username', 'Month Emissions (kg CO2e)'];
                const rows = orgSummary.employeeFootprints.map(emp => [emp.rank, emp.username, emp.totalCo2e]);
                const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", `csr_report_${orgSummary.orgName.replace(/\\s+/g, '_').toLowerCase()}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}>
                    <Copy size={14} />{t("export_csr_report_csv")}</button>
                </div>
                <div className="custom-table-container" style={{
              maxHeight: '250px',
              overflowY: 'auto'
            }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>{t("rank")}</th>
                        <th>{t("employee")}</th>
                        <th>{t("month_emissions")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orgSummary.employeeFootprints.map(emp => <tr key={emp.userId}>
                          <td style={{
                      fontWeight: 'bold',
                      fontFamily: 'var(--font-mono)'
                    }}>#{emp.rank}</td>
                          <td>{emp.username}</td>
                          <td style={{
                      color: 'var(--color-pink)',
                      fontWeight: '700',
                      fontFamily: 'var(--font-mono)'
                    }}>{emp.totalCo2e}{t("kg")}</td>
                        </tr>)}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>}

        {/* --- VIEW: 3D BADGES GALLERY --- */}
        {activeTab === 'badges' && <div className="fade-in">
            <div style={{
          marginBottom: '24px'
        }}>
              <p style={{
            color: 'var(--text-secondary)',
            fontSize: '1.05rem',
            maxWidth: '800px',
            lineHeight: '1.6'
          }}>{t("discover_all_the_achievements")}</p>
            </div>

            <div className="badges-gallery-grid">
              {[...BADGE_DEFINITIONS].map(badge => {
            const isUnlocked = summary.earnedBadges.includes(badge.name);
            return {
              ...badge,
              isUnlocked
            };
          }).sort((a, b) => {
            if (a.isUnlocked && !b.isUnlocked) return -1;
            if (!a.isUnlocked && b.isUnlocked) return 1;
            return 0;
          }).map(badge => {
            const {
              isUnlocked
            } = badge;
            return <div key={badge.id} className={`badge-3d-scene ${!isUnlocked ? 'badge-locked' : ''}`}>
                      <div className="badge-3d-object">
                        <div className="badge-face badge-front" style={{
                  '--badge-gradient': badge.gradient,
                  '--badge-glow': badge.glow
                }}>
                          <div className="badge-icon-wrapper" style={{
                    '--badge-gradient': badge.gradient,
                    '--badge-glow': badge.glow
                  }}>
                            {badge.icon}
                          </div>
                          <h4 style={{
                    fontSize: '1.3rem',
                    color: '#fff',
                    margin: '0 0 10px 0',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                    fontFamily: 'var(--font-display)'
                  }}>{badge.name}</h4>
                          <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    lineHeight: '1.4',
                    margin: '0 0 12px 0',
                    padding: '0 10px'
                  }}>
                            {badge.description}
                          </p>
                          {!isUnlocked && <span style={{
                    background: 'rgba(255,255,255,0.06)',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginTop: 'auto',
                    fontFamily: 'var(--font-display)'
                  }}>{t("locked")}</span>}
                          {isUnlocked && <span style={{
                    background: 'rgba(0, 240, 255, 0.12)',
                    border: '1px solid rgba(0, 240, 255, 0.3)',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    color: 'var(--color-cyan)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginTop: 'auto',
                    fontWeight: 700,
                    fontFamily: 'var(--font-display)'
                  }}>{t("unlocked")}</span>}
                        </div>
                        <div className="badge-face badge-back" style={{
                  '--badge-gradient': badge.gradient
                }}>
                          <h4 style={{
                    fontSize: '1.25rem',
                    color: '#fff',
                    marginBottom: '16px',
                    fontFamily: 'var(--font-display)'
                  }}>{badge.name}</h4>
                          <p style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.95rem',
                    lineHeight: '1.6',
                    margin: '0 0 20px 0'
                  }}>
                            {badge.description}
                          </p>
                          <div style={{
                    fontSize: '3rem',
                    opacity: 0.2
                  }}>
                            {badge.icon}
                          </div>
                        </div>
                      </div>
                    </div>;
          })}
            </div>
          </div>}

        {/* --- VIEW: ECO HUB (LIVING HOLOGRAPHIC CARBON FOREST) --- */}
        {activeTab === 'ecohub' && (() => {
        const totalFootprint = summary.totalCo2e || 145.6;
        const totalTreesNeeded = Math.ceil(totalFootprint / 22) || 7;

        // Determine Dynamic Weather based on total emissions
        let weatherType = 'sunny';
        let weatherLabel = '☀️ Clear & Sunny (Low Emissions)';
        if (totalFootprint > 300) {
          weatherType = 'smog';
          weatherLabel = '🌫️ High Emissions - Smog Haze Overlay';
        } else if (totalFootprint > 150) {
          weatherType = 'cloudy';
          weatherLabel = '⛅ Medium Emissions - Overcast Cloudiness';
        } else if (totalFootprint < 80) {
          weatherType = 'rainbow';
          weatherLabel = '🌈 Excellent Sustainability - Rainbow & Vibrant Aura';
        }
        const distVal = parseFloat(travelDistance) || 0;
        const commuteChartData = [{
          mode: 'Petrol Car',
          co2: Math.round(distVal * 0.18 * 10) / 10,
          fill: '#ff3366'
        }, {
          mode: 'Diesel Car',
          co2: Math.round(distVal * 0.17 * 10) / 10,
          fill: '#ffc800'
        }, {
          mode: 'Short Flight',
          co2: Math.round(distVal * 0.15 * 10) / 10,
          fill: '#ff007f'
        }, {
          mode: 'Electric Car',
          co2: Math.round(distVal * 0.05 * 10) / 10,
          fill: '#39ff14'
        }, {
          mode: 'Train / Bus',
          co2: Math.round(distVal * 0.03 * 10) / 10,
          fill: '#00f0ff'
        }];
        const petrolCarCo2 = distVal * 0.18;
        const trainCo2 = distVal * 0.03;
        const savings = Math.max(0, petrolCarCo2 - trainCo2);
        const treesEquivalent = savings / 22;
        return <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '30px'
        }} className="fade-in">
              {/* Forest Analytics & Health Dashboard */}
              <div className="metrics-row" style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))'
          }}>
                <div className="metric-card">
                  <span className="title" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}><Activity size={16} color="var(--color-green)" />{t("forest_health")}</span>
                  <span className="value" style={{
                color: 'var(--color-green)',
                fontFamily: 'var(--font-mono)'
              }}>94%</span>
                  <span style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>{t("vibrant_ecosystem_active_leaf")}</span>
                </div>

                <div className="metric-card">
                  <span className="title" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}><Globe size={16} color="var(--color-cyan)" />{t("carbon_absorption")}</span>
                  <span className="value" style={{
                fontFamily: 'var(--font-mono)'
              }}>{totalFootprint.toFixed(1)} <span style={{
                  fontSize: '0.9rem'
                }}>{t("kg_co")}</span></span>
                  <span style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>{t("annual_offset_target_required")}</span>
                </div>

                <div className="metric-card">
                  <span className="title" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}><Sparkles size={16} color="var(--color-pink)" />{t("biodiversity_score")}</span>
                  <span className="value" style={{
                color: 'var(--color-pink)',
                fontFamily: 'var(--font-mono)'
              }}>88 <span style={{
                  fontSize: '0.9rem'
                }}>/ 100</span></span>
                  <span style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>{t("butterflies_birds_flora_unlocked")}</span>
                </div>

                <div className="metric-card">
                  <span className="title" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}><Droplets size={16} color="var(--color-amber)" />{t("oxygen_generated")}</span>
                  <span className="value" style={{
                color: 'var(--color-amber)',
                fontFamily: 'var(--font-mono)'
              }}>{Math.round(totalTreesNeeded * 118)} <span style={{
                  fontSize: '0.9rem'
                }}>{t("kg_o")}</span></span>
                  <span style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>{t("annual_atmospheric_oxygen_production")}</span>
                </div>
              </div>

              {/* Day / Night Lighting & Weather Status Banner */}
              <div className="glass-panel" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            padding: '16px 24px'
          }}>
                <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
                  <span style={{
                fontSize: '0.9rem',
                fontWeight: 'bold',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-display)'
              }}>{t("day_night_cycle")}</span>
                  <div style={{
                display: 'flex',
                gap: '6px',
                background: 'rgba(255,255,255,0.05)',
                padding: '4px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                    <button onClick={() => setForestTimeOfDay('morning')} style={{
                  background: forestTimeOfDay === 'morning' ? 'var(--color-cyan)' : 'transparent',
                  color: forestTimeOfDay === 'morning' ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                      <Sunrise size={14} />{t("morning")}</button>
                    <button onClick={() => setForestTimeOfDay('afternoon')} style={{
                  background: forestTimeOfDay === 'afternoon' ? 'var(--color-cyan)' : 'transparent',
                  color: forestTimeOfDay === 'afternoon' ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                      <Sun size={14} />{t("afternoon")}</button>
                    <button onClick={() => setForestTimeOfDay('sunset')} style={{
                  background: forestTimeOfDay === 'sunset' ? 'var(--color-cyan)' : 'transparent',
                  color: forestTimeOfDay === 'sunset' ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 'cloudy' ? '600' : '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                      <Sunset size={14} />{t("sunset")}</button>
                    <button onClick={() => setForestTimeOfDay('night')} style={{
                  background: forestTimeOfDay === 'night' ? 'var(--color-cyan)' : 'transparent',
                  color: forestTimeOfDay === 'night' ? '#000' : 'var(--text-secondary)',
                  border: 'none',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                      <Moon size={14} />{t("night")}</button>
                  </div>
                </div>

                <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0, 240, 255, 0.08)',
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid rgba(0, 240, 255, 0.2)'
            }}>
                  <CloudSun size={18} color="var(--color-cyan)" />
                  <span style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--color-cyan)',
                fontFamily: 'var(--font-display)'
              }}>{t("weather")}{weatherLabel}</span>
                </div>
              </div>

              {/* LIVING HOLOGRAPHIC CARBON FOREST ARENA */}
              <div className={`living-forest-container time-${forestTimeOfDay}`}>
                {/* Weather Overlay */}
                <div className={`weather-overlay weather-${weatherType}`} />

                {/* Floating CO2 particles */}
                {Array.from({
              length: 12
            }).map((_, pIdx) => <div key={`particle-${pIdx}`} className="co2-particle" style={{
              left: `${(pIdx * 8 + 6) % 92}%`,
              top: `${60 + pIdx % 4 * 10}%`,
              animationDelay: `${pIdx * 0.35}s`
            }} />)}

                {/* Flying Fauna */}
                <div className="fauna-butterfly" style={{
              top: '25%',
              left: '20%'
            }}>🦋</div>
                <div className="fauna-butterfly" style={{
              top: '40%',
              right: '25%',
              animationDelay: '2s'
            }}>🦋</div>
                <div className="fauna-bird" style={{
              top: '15%'
            }}>🐦</div>
                <div className="fauna-bird" style={{
              top: '22%',
              animationDelay: '4s'
            }}>🐦</div>

                {/* Forest Header Bar */}
                <div style={{
              position: 'relative',
              zIndex: 10,
              padding: '24px 30px 10px 30px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
                  <div>
                    <h3 style={{
                  fontSize: '1.4rem',
                  color: '#ffffff',
                  margin: '0 0 6px 0',
                  fontFamily: 'var(--font-display)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                      <span>{t("living_holographic_carbon_forest")}</span>
                      <span style={{
                    background: 'rgba(57, 255, 20, 0.2)',
                    border: '1px solid #39ff14',
                    color: '#39ff14',
                    padding: '2px 10px',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 800
                  }}>{t("live_ecosystem")}</span>
                    </h3>
                    <p style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.88rem',
                  margin: 0
                }}>{t("trees_grow_dynamically_based")}</p>
                  </div>
                </div>

                {/* Interactive Living Trees Grid */}
                <div className="living-forest-grid">
                  {Array.from({
                length: Math.max(12, totalTreesNeeded)
              }).map((_, idx) => {
                // Calculate tree growth stage based on carbon progress
                const treeOffsetVal = (idx + 1) * 22;
                let stage = 'seed';
                let stageEmoji = '🌱';
                let stageName = 'Seed';
                if (totalFootprint >= treeOffsetVal) {
                  stage = 'mature';
                  stageEmoji = '🌲';
                  stageName = 'Mature Tree';
                } else if (totalFootprint >= treeOffsetVal - 10) {
                  stage = 'young';
                  stageEmoji = '🌳';
                  stageName = 'Young Tree';
                } else if (totalFootprint >= treeOffsetVal - 18) {
                  stage = 'sapling';
                  stageEmoji = '🌿';
                  stageName = 'Sapling';
                }
                const treeData = {
                  id: idx + 1,
                  name: `Holographic Node #${idx + 1}`,
                  stage,
                  stageEmoji,
                  stageName,
                  co2Absorbed: Math.min(22, Math.max(2.5, totalFootprint - idx * 15)).toFixed(1),
                  health: '98% Vibrant',
                  growthPct: Math.min(100, Math.round(totalFootprint / treeOffsetVal * 100)),
                  netZeroContrib: (1 / totalTreesNeeded * 100).toFixed(1)
                };
                return <div key={idx} className="tree-card-node" onClick={() => setSelectedTree(treeData)}>
                        <div className="tree-emoji-icon">{stageEmoji}</div>
                        <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginTop: '4px',
                    fontFamily: 'var(--font-display)'
                  }}>{t("node")}{idx + 1}
                        </span>
                        <span className={`stage-badge stage-${stage}`}>{stageName}</span>
                      </div>;
              })}
                </div>
              </div>

              {/* TREE DETAILS MODAL OVERLAY */}
              {selectedTree && <div className="modal-overlay" onClick={() => setSelectedTree(null)}>
                  <div className="modal-content" onClick={e => e.stopPropagation()} style={{
              maxWidth: '440px',
              padding: '30px'
            }}>
                    <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '18px'
              }}>
                      <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                        <span style={{
                    fontSize: '2.5rem'
                  }}>{selectedTree.stageEmoji}</span>
                        <div>
                          <h3 style={{
                      margin: 0,
                      fontSize: '1.25rem',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-display)'
                    }}>{selectedTree.name}</h3>
                          <span className={`stage-badge stage-${selectedTree.stage}`}>{selectedTree.stageName}</span>
                        </div>
                      </div>
                      <button onClick={() => setSelectedTree(null)} style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}>
                        <X size={20} />
                      </button>
                    </div>

                    <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '20px'
              }}>
                      <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.06)'
                }}>
                        <span style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)'
                  }}>{t("co_absorbed")}</span>
                        <div style={{
                    fontSize: '1.2rem',
                    fontWeight: 800,
                    color: 'var(--color-green)',
                    fontFamily: 'var(--font-mono)'
                  }}>{selectedTree.co2Absorbed}{t("kg")}</div>
                      </div>
                      <div style={{
                  background: 'rgba(255,255,255,0.03)',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.06)'
                }}>
                        <span style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)'
                  }}>{t("current_health")}</span>
                        <div style={{
                    fontSize: '1.2rem',
                    fontWeight: 800,
                    color: 'var(--color-cyan)',
                    fontFamily: 'var(--font-mono)'
                  }}>{selectedTree.health}</div>
                      </div>
                    </div>

                    <div style={{
                marginBottom: '18px'
              }}>
                      <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.82rem',
                  marginBottom: '6px',
                  color: 'var(--text-secondary)'
                }}>
                        <span>{t("growth_percentage")}</span>
                        <span>{selectedTree.growthPct}%</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill green" style={{
                    width: `${selectedTree.growthPct}%`
                  }} />
                      </div>
                    </div>

                    <div style={{
                background: 'rgba(0, 240, 255, 0.05)',
                border: '1px solid rgba(0, 240, 255, 0.15)',
                borderRadius: '10px',
                padding: '12px 16px',
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                lineHeight: '1.5'
              }}>
                      <strong>{t("netzero_contribution")}</strong>{t("this_node_represents")}<strong>{selectedTree.netZeroContrib}%</strong>{t("of_your_annual_atmospheric")}</div>
                  </div>
                </div>}

              {/* AI Eco Guide & Carbon Growth Prediction Section */}
              <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px'
          }}>
                {/* AI Eco Guide */}
                <div className="glass-panel" style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}>
                  <h3 style={{
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0
              }}>
                    <Bot size={20} color="var(--color-cyan)" />
                    <span>{t("ai_eco_guide_observations")}</span>
                  </h3>
                  <div style={{
                background: 'rgba(0, 240, 255, 0.04)',
                border: '1px solid rgba(0, 240, 255, 0.15)',
                borderRadius: '10px',
                padding: '14px',
                fontSize: '0.88rem',
                color: 'var(--text-primary)',
                lineHeight: '1.55'
              }}>{t("your_recent_transport_improvements")}<strong>{t("tree_node_4")}</strong>{t("reach")}<strong>{t("mature_canopy")}</strong>{t("stage_this_month_cut")}<strong>{t("15_kg_co")}</strong>{t("to_unlock_2_more")}</div>
                  <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)'
              }}>
                    <span>{t("forest_carbon_neutrality")}</span>
                    <span style={{
                  fontWeight: 'bold',
                  color: 'var(--color-green)'
                }}>{t("84_complete")}</span>
                  </div>
                </div>

                {/* Carbon Growth Prediction */}
                <div className="glass-panel" style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}>
                  <h3 style={{
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0
              }}>
                    <TrendingUp size={20} color="var(--color-amber)" />
                    <span>{t("projected_forest_expansion")}</span>
                  </h3>
                  <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                background: 'rgba(255, 200, 0, 0.05)',
                border: '1px solid rgba(255, 200, 0, 0.18)',
                borderRadius: '10px',
                padding: '14px'
              }}>
                    <div style={{
                  textAlign: 'center'
                }}>
                      <span style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)'
                  }}>{t("current_status")}</span>
                      <div style={{
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}>{totalTreesNeeded}{t("trees")}</div>
                    </div>
                    <ChevronRight size={20} color="var(--color-amber)" />
                    <div style={{
                  textAlign: 'center'
                }}>
                      <span style={{
                    fontSize: '0.78rem',
                    color: 'var(--color-amber)',
                    fontWeight: 600
                  }}>{t("if_20kg_saved")}</span>
                      <div style={{
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    color: 'var(--color-green)',
                    fontFamily: 'var(--font-mono)'
                  }}>{totalTreesNeeded + 3}{t("trees")}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Environmental Impact Conversions */}
              <div className="glass-panel">
                <h3 style={{
              fontSize: '1.25rem',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
                  <Sparkles size={22} color="var(--color-pink)" />
                  <span>{t("realworld_environmental_equivalents")}</span>
                </h3>
                <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>
                  <div style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.06)',
                textAlign: 'center'
              }}>
                    <span style={{
                  fontSize: '2rem',
                  display: 'block',
                  marginBottom: '6px'
                }}>🌳</span>
                    <span style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'var(--color-green)',
                  fontFamily: 'var(--font-mono)'
                }}>{Math.round(totalFootprint / 15)}{t("trees")}</span>
                    <p style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  margin: '4px 0 0 0'
                }}>{t("planting_equivalent_trees_grown")}</p>
                  </div>

                  <div style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.06)',
                textAlign: 'center'
              }}>
                    <span style={{
                  fontSize: '2rem',
                  display: 'block',
                  marginBottom: '6px'
                }}>🚗</span>
                    <span style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'var(--color-cyan)',
                  fontFamily: 'var(--font-mono)'
                }}>{Math.round(totalFootprint * 4.2)}{t("km")}</span>
                    <p style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  margin: '4px 0 0 0'
                }}>{t("petrol_driving_distance_avoided")}</p>
                  </div>

                  <div style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.06)',
                textAlign: 'center'
              }}>
                    <span style={{
                  fontSize: '2rem',
                  display: 'block',
                  marginBottom: '6px'
                }}>💡</span>
                    <span style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'var(--color-amber)',
                  fontFamily: 'var(--font-mono)'
                }}>{Math.round(totalFootprint / 2.5)}{t("days")}</span>
                    <p style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  margin: '4px 0 0 0'
                }}>{t("home_power_electricity_consumption")}</p>
                  </div>

                  <div style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.06)',
                textAlign: 'center'
              }}>
                    <span style={{
                  fontSize: '2rem',
                  display: 'block',
                  marginBottom: '6px'
                }}>✈️</span>
                    <span style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: 'var(--color-pink)',
                  fontFamily: 'var(--font-mono)'
                }}>{(totalFootprint / 150).toFixed(1)}{t("flights")}</span>
                    <p style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  margin: '4px 0 0 0'
                }}>{t("shorthaul_regional_flight_trips")}</p>
                  </div>
                </div>
              </div>

              {/* Travel & Commute Planner Panel */}
              <div className="glass-panel" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '560px',
            maxWidth: '960px',
            width: '100%',
            margin: '0 auto'
          }}>
                <h3 style={{
              fontSize: '1.25rem',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
                  <Car size={22} color="var(--color-cyan)" />
                  <span>{t("commute_telemetry_planner")}</span>
                </h3>
                <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.88rem',
              marginBottom: '24px'
            }}>{t("simulate_planned_trip_distances")}</p>

                {/* Distance controls */}
                <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '24px',
              background: 'rgba(255,255,255,0.02)',
              padding: '14px 20px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.04)'
            }}>
                  <div style={{
                flex: 1
              }}>
                    <label style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  display: 'block',
                  marginBottom: '6px',
                  fontFamily: 'var(--font-display)'
                }}>{t("distance_kilometers")}</label>
                    <input type="range" min="5" max="2000" step="5" value={travelDistance} onChange={e => setTravelDistance(e.target.value)} style={{
                  width: '100%',
                  accentColor: 'var(--color-cyan)',
                  cursor: 'pointer'
                }} />
                  </div>
                  <div style={{
                width: '110px'
              }}>
                    <input className="input-field" type="number" min="1" max="10000" value={travelDistance} onChange={e => setTravelDistance(e.target.value)} style={{
                  margin: 0,
                  padding: '8px 10px',
                  textAlign: 'center',
                  fontSize: '1.05rem',
                  fontWeight: 'bold',
                  fontFamily: 'var(--font-mono)'
                }} />
                  </div>
                </div>

                {/* Side-by-side Chart */}
                <div style={{
              flex: 1,
              minHeight: 0
            }}>
                  <ResponsiveContainer width="100%" height="95%">
                    <BarChart data={commuteChartData} layout="vertical" margin={{
                  top: 10,
                  right: 30,
                  left: 20,
                  bottom: 10
                }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                      <XAxis type="number" stroke="var(--text-secondary)" fontSize={11} style={{
                    fontFamily: 'var(--font-mono)'
                  }} label={{
                    value: 'kg CO₂e',
                    position: 'insideBottom',
                    offset: -5,
                    fill: 'var(--text-secondary)',
                    fontSize: 10
                  }} />
                      <YAxis dataKey="mode" type="category" stroke="var(--text-secondary)" fontSize={11} width={95} style={{
                    fontFamily: 'var(--font-display)'
                  }} />
                      <Tooltip formatter={value => `${value} kg CO₂e`} contentStyle={{
                    background: 'rgba(6, 7, 20, 0.95)',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff',
                    backdropFilter: 'blur(10px)'
                  }} />
                      <Bar dataKey="co2" radius={[0, 4, 4, 0]} barSize={14}>
                        {commuteChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Highlights Box */}
                <div style={{
              background: 'rgba(0, 240, 212, 0.04)',
              border: '1px solid rgba(0, 240, 212, 0.15)',
              borderRadius: '10px',
              padding: '14px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              marginTop: '16px'
            }}>
                  <span style={{
                fontSize: '0.88rem',
                fontWeight: 'bold',
                color: 'var(--color-cyan)',
                fontFamily: 'var(--font-display)'
              }}>{t("simulated_commute_impact")}</span>
                  <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                lineHeight: '1.4'
              }}>{t("choosing")}<strong>{t("train_bus")}</strong>{t("instead_of_driving_a")}<strong>{t("petrol_car")}</strong>{t("for_this_distance_avoids")}<strong>{savings.toFixed(1)}{t("kg_coe")}</strong>{t("this_saves_carbon_equivalent")}<strong>{treesEquivalent.toFixed(2)}{t("trees_1")}</strong>{t("for_a_full_year")}</p>
                </div>
              </div>
            </div>;
      })()}

        {/* --- VIEW: CHATBOT & PREMIUM RECOMMENDATIONS --- */}
        {/* --- VIEW: CHATBOT & PREMIUM RECOMMENDATIONS --- */}
        {activeTab === 'chatbot' && (() => {
        const foodAmount = summary.categoryBreakdown?.find(c => c.category === 'FOOD')?.amount || 0;
        const transportAmount = summary.categoryBreakdown?.find(c => c.category === 'TRANSPORT')?.amount || 0;
        const electricityAmount = summary.categoryBreakdown?.find(c => c.category === 'ELECTRICITY')?.amount || 0;
        const shoppingAmount = summary.categoryBreakdown?.find(c => c.category === 'SHOPPING')?.amount || 0;
        const foodLvl = getCategoryLevel('FOOD', foodAmount);
        const transLvl = getCategoryLevel('TRANSPORT', transportAmount);
        const elecLvl = getCategoryLevel('ELECTRICITY', electricityAmount);
        const shopLvl = getCategoryLevel('SHOPPING', shoppingAmount);
        const getBadgeText = lvl => {
          if (lvl === 'high') return '🔴 High Emission';
          if (lvl === 'medium') return '🟡 Medium Impact';
          if (lvl === 'low') return '🟢 Low Impact';
          return '✨ Carbon Neutral';
        };
        const getCategoryScore = (cat, amt) => {
          if (amt <= 0) return 100;
          const maxVal = cat === 'FOOD' ? 150 : cat === 'TRANSPORT' ? 200 : cat === 'ELECTRICITY' ? 250 : 120;
          return Math.max(10, Math.min(99, Math.round(100 - amt / maxVal * 80)));
        };
        const foodScore = getCategoryScore('FOOD', foodAmount);
        const transScore = getCategoryScore('TRANSPORT', transportAmount);
        const elecScore = getCategoryScore('ELECTRICITY', electricityAmount);
        const shopScore = getCategoryScore('SHOPPING', shoppingAmount);
        return <div className="chatbot-container fade-in">
              {/* Top Section: Redesigned Premium AI Insight Cards */}
              <div>
                <div className="insights-section-title">
                  <Sparkles size={22} color="var(--color-cyan)" />
                  <span>{t("ai_sustainability_insight_cards")}</span>
                </div>

                <div className="insights-grid">
                  {/* Food Card */}
                  <div className={`insight-card ${foodLvl === 'high' ? 'high-food' : ''} ${foodLvl === 'excellent' ? 'excellent-status' : ''}`} style={{
                '--card-accent-grad': 'linear-gradient(90deg, #84cc16, #10b981)'
              }}>
                    {renderCardParticles('FOOD', foodLvl)}
                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{
                        background: 'rgba(132, 204, 22, 0.12)',
                        color: '#84cc16'
                      }}>
                            <Utensils size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">{t("food_diet")}</span>
                            <div style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)'
                        }}>{t("veg_nonveg_plantbased")}</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                      background: foodLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : foodLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                      color: foodLvl === 'high' ? 'var(--color-rose)' : foodLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-green)',
                      borderColor: foodLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : foodLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)'
                    }}>{getBadgeText(foodLvl)}</span>
                      </div>

                      <div style={{
                    display: 'flex',
                    gap: '8px',
                    margin: '10px 0',
                    fontSize: '1.2rem'
                  }}>
                        <span title={t("vegetarian_meals")}>🥗</span>
                        <span title={t("plantbased_foods")}>🌱</span>
                        <span title={t("fresh_fruits")}>🍎</span>
                        <span title={t("vegetables")}>🥦</span>
                        <span title={t("chickenpoultry")}>🍗</span>
                        <span title={t("fish")}>🐟</span>
                      </div>

                      <p className="insight-description">{t("current")}<strong>{foodAmount.toFixed(1)}{t("kg_co")}</strong>. {foodLvl === 'high' ? 'Your diet has a high carbon footprint. Try cutting back red meat and reducing grocery waste.' : foodLvl === 'medium' ? 'Your food emissions are moderate. Swapping a few meals for vegetarian options can save up to 15 kg CO₂/mo.' : 'Excellent green diet! You choose low-carbon plant foods and healthy options.'}
                      </p>
                    </div>

                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginBottom: '4px'
                  }}>
                        <span>{t("sustainability_score")}</span>
                        <span style={{
                      fontWeight: 'bold',
                      color: '#84cc16'
                    }}>{foodScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill green" style={{
                      width: `${foodScore}%`
                    }} />
                      </div>
                    </div>
                  </div>

                  {/* Transport Card */}
                  <div className={`insight-card ${transLvl === 'high' ? 'high-transport' : ''} ${transLvl === 'excellent' ? 'excellent-status' : ''}`} style={{
                '--card-accent-grad': 'linear-gradient(90deg, #00f0ff, #3b82f6)'
              }}>
                    {renderCardParticles('TRANSPORT', transLvl)}
                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{
                        background: 'rgba(0, 240, 255, 0.12)',
                        color: '#00f0ff'
                      }}>
                            <Bike size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">{t("transport_commute")}</span>
                            <div style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)'
                        }}>{t("bus_train_metro_ev")}</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                      background: transLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : transLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                      color: transLvl === 'high' ? 'var(--color-rose)' : transLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-cyan)',
                      borderColor: transLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : transLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(0, 240, 255, 0.3)'
                    }}>{getBadgeText(transLvl)}</span>
                      </div>

                      <div style={{
                    display: 'flex',
                    gap: '8px',
                    margin: '10px 0',
                    fontSize: '1.2rem'
                  }}>
                        <span title={t("bus")}>🚌</span>
                        <span title={t("train")}>🚆</span>
                        <span title={t("metro")}>🚇</span>
                        <span title={t("bicycle")}>🚲</span>
                        <span title={t("walking")}>🚶</span>
                        <span title={t("ev")}>⚡</span>
                      </div>

                      <p className="insight-description">{t("current")}<strong>{transportAmount.toFixed(1)}{t("kg_co")}</strong>. {transLvl === 'high' ? 'High commute emissions! Prioritize public transit, bike, or walk short distances to lower footprint.' : transLvl === 'medium' ? 'Moderate transport emissions. Swapping driving for public transit or an EV can save 22 kg CO₂/mo.' : 'Fantastic! You rely on sustainable, active, or public transportation.'}
                      </p>
                    </div>

                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginBottom: '4px'
                  }}>
                        <span>{t("efficiency_index")}</span>
                        <span style={{
                      fontWeight: 'bold',
                      color: 'var(--color-cyan)'
                    }}>{transScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill blue" style={{
                      width: `${transScore}%`
                    }} />
                      </div>
                    </div>
                  </div>

                  {/* Electricity Card */}
                  <div className={`insight-card ${elecLvl === 'high' ? 'high-electricity' : ''} ${elecLvl === 'excellent' ? 'excellent-status' : ''}`} style={{
                '--card-accent-grad': 'linear-gradient(90deg, #ff9f00, #ffc800)'
              }}>
                    {renderCardParticles('ELECTRICITY', elecLvl)}
                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{
                        background: 'rgba(255, 159, 0, 0.12)',
                        color: '#ff9f00'
                      }}>
                            <Lightbulb size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">{t("home_electricity")}</span>
                            <div style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)'
                        }}>{t("solar_led_smart_plugs")}</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                      background: elecLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : elecLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 159, 0, 0.15)',
                      color: elecLvl === 'high' ? 'var(--color-rose)' : elecLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-amber)',
                      borderColor: elecLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : elecLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 159, 0, 0.3)'
                    }}>{getBadgeText(elecLvl)}</span>
                      </div>

                      <div style={{
                    display: 'flex',
                    gap: '8px',
                    margin: '10px 0',
                    fontSize: '1.2rem'
                  }}>
                        <span title={t("solar_panels")}>☀️</span>
                        <span title={t("led_bulbs")}>💡</span>
                        <span title={t("wind_power")}>🌀</span>
                        <span title={t("smart_plugs")}>🔌</span>
                      </div>

                      <p className="insight-description">{t("current")}<strong>{electricityAmount.toFixed(1)}{t("kg_co")}</strong>. {elecLvl === 'high' ? 'High home utility emissions. Switch off standby appliances and upgrade to smart LEDs.' : elecLvl === 'medium' ? 'Moderate energy draw. Swapping to LED lighting and smart power strips can save 12 kg CO₂/mo.' : 'Excellent home energy efficiency! Your electric footprint is highly optimized.'}
                      </p>
                    </div>

                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginBottom: '4px'
                  }}>
                        <span>{t("energy_rating")}</span>
                        <span style={{
                      fontWeight: 'bold',
                      color: 'var(--color-amber)'
                    }}>{elecScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill yellow" style={{
                      width: `${elecScore}%`
                    }} />
                      </div>
                    </div>
                  </div>

                  {/* Shopping Card */}
                  <div className={`insight-card ${shopLvl === 'high' ? 'high-shopping' : ''} ${shopLvl === 'excellent' ? 'excellent-status' : ''}`} style={{
                '--card-accent-grad': 'linear-gradient(90deg, #ff007f, #ec4899)'
              }}>
                    {renderCardParticles('SHOPPING', shopLvl)}
                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{
                        background: 'rgba(255, 0, 127, 0.12)',
                        color: '#ff007f'
                      }}>
                            <ShoppingBasket size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">{t("eco_shopping")}</span>
                            <div style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)'
                        }}>{t("reusable_recycled_local")}</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                      background: shopLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : shopLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 0, 127, 0.15)',
                      color: shopLvl === 'high' ? 'var(--color-rose)' : shopLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-pink)',
                      borderColor: shopLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : shopLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 0, 127, 0.3)'
                    }}>{getBadgeText(shopLvl)}</span>
                      </div>

                      <div style={{
                    display: 'flex',
                    gap: '8px',
                    margin: '10px 0',
                    fontSize: '1.2rem'
                  }}>
                        <span title={t("reusable_bags")}>🛍️</span>
                        <span title={t("sustainable_clothing")}>👕</span>
                        <span title={t("recycled_goods")}>♻️</span>
                        <span title={t("eco_shopping")}>🌱</span>
                      </div>

                      <p className="insight-description">{t("current")}<strong>{shoppingAmount.toFixed(1)}{t("kg_co")}</strong>. {shopLvl === 'high' ? 'High consumption emissions! Transition to second-hand clothing, local items, and low waste.' : shopLvl === 'medium' ? 'Moderate shopping emissions. Purchasing recycled and conscious brands can save 10 kg CO₂/mo.' : 'Conscious retail choices! You choose reusable, organic, and recycled products.'}
                      </p>
                    </div>

                    <div style={{
                  position: 'relative',
                  zIndex: 1
                }}>
                      <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginBottom: '4px'
                  }}>
                        <span>{t("ecoretail_index")}</span>
                        <span style={{
                      fontWeight: 'bold',
                      color: 'var(--color-pink)'
                    }}>{shopScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill rose" style={{
                      width: `${shopScore}%`
                    }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Premium Gemini/ChatGPT AI Chat Panel */}
              <div className="chat-panel">
                <div className="chat-header">
                  <div className="chat-header-info">
                    <div className="bot-avatar">
                      <Bot size={22} />
                    </div>
                    <div>
                      <h3 style={{
                    fontSize: '1.05rem',
                    margin: 0,
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700
                  }}>{t("carbontrack_conversational_ai")}</h3>
                      <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-green)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                        <span style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'var(--color-green)'
                    }}></span>{t("live_database_sync_active")}</span>
                    </div>
                  </div>

                  <div style={{
                display: 'flex',
                gap: '8px'
              }}>
                    <button onClick={() => {
                  setChatMessages([{
                    sender: 'bot',
                    text: "👋 **New Chat Started!** How can I assist you with your carbon footprint today?",
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  }]);
                }} style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--text-secondary)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }} title={t("clear_conversation")}>
                      <RotateCcw size={14} />{t("clear_chat")}</button>
                  </div>
                </div>

                {/* Chat Messages Container */}
                <div className="chat-messages">
                  {chatMessages.filter(m => m.sender === 'user').length === 0 && <div className="chat-idle-wrapper">
                      <div className="chat-idle-stage">
                        <div className="walking-agent">
                          <svg viewBox="0 0 50 60" className="agent-svg">
                            <g className="agent-body">
                              <circle cx="25" cy="15" r="5" fill="var(--color-cyan)" />
                              <circle cx="26.5" cy="14.5" r="0.75" fill="#000" />
                              <path d="M25.5 17 Q26.5 18 27.5 17" stroke="#000" strokeWidth="0.5" fill="none" />
                              <path d="M25 10 Q28 7 26 5 Q24 7 25 10" fill="var(--color-green)" />
                              <rect x="21" y="21" width="8" height="18" rx="4" fill="var(--color-cyan)" />
                              <g className="agent-item">
                                <path d="M28 24 Q35 24 35 30" stroke="var(--color-cyan)" strokeWidth="3" strokeLinecap="round" fill="none" />
                                <rect x="32" y="30" width="7" height="8" rx="1.5" fill="var(--color-green)" />
                                <path d="M33.5 30 V28 Q35.5 26 37.5 28 V30" stroke="var(--color-green)" strokeWidth="1" fill="none" />
                                <path d="M35.5 32 L34.5 34 L36.5 35" stroke="#fff" strokeWidth="0.5" fill="none" />
                              </g>
                              <path d="M19 24 Q13 26 15 32" stroke="rgba(0, 240, 255, 0.6)" strokeWidth="3" strokeLinecap="round" fill="none" />
                            </g>
                            <path d="M22 39 V52" stroke="var(--color-cyan)" strokeWidth="3.5" strokeLinecap="round" className="agent-left-leg" />
                            <path d="M28 39 V52" stroke="var(--color-cyan)" strokeWidth="3.5" strokeLinecap="round" className="agent-right-leg" />
                          </svg>
                          <div className="agent-particle-emitter">
                            {Array.from({
                        length: 4
                      }).map((_, idx) => <span key={idx} className="particle excellent-leaf" style={{
                        left: `${15 + idx * 20}%`,
                        animationDelay: `${idx * 0.8}s`,
                        animationDuration: '3s',
                        width: '6px',
                        height: '6px',
                        bottom: '5px',
                        position: 'absolute'
                      }} />)}
                          </div>
                        </div>
                      </div>
                      <div style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.85rem',
                  marginTop: '12px',
                  textAlign: 'center',
                  fontFamily: 'var(--font-display)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                        <Sparkles size={14} className="trophy-shine" color="var(--color-cyan)" />
                        <span>{t("carbontrack_ai_is_waiting")}</span>
                      </div>
                    </div>}

                  {chatMessages.map((msg, index) => <div key={index} className={`chat-bubble ${msg.sender}`}>
                      {msg.sender === 'bot' && <div className="bot-avatar" style={{
                  width: '32px',
                  height: '32px',
                  flexShrink: 0
                }}>
                          <Bot size={16} />
                        </div>}

                      <div className="bubble-content" style={{
                  position: 'relative'
                }}>
                        <FormattedText text={msg.text} />

                        <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '6px',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    paddingTop: '4px',
                    fontSize: '0.7rem',
                    color: 'var(--text-muted)'
                  }}>
                          <span>{msg.timestamp || 'Just now'}</span>

                          {msg.sender === 'bot' && msg.text && <button onClick={() => {
                      navigator.clipboard.writeText(msg.text);
                      setCopiedMsgIdx(index);
                      setTimeout(() => setCopiedMsgIdx(null), 1500);
                    }} style={{
                      background: 'none',
                      border: 'none',
                      color: copiedMsgIdx === index ? 'var(--color-green)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px'
                    }} title={t("copy_response")}>
                              {copiedMsgIdx === index ? <Check size={12} /> : <Copy size={12} />}
                              {copiedMsgIdx === index ? 'Copied' : 'Copy'}
                            </button>}
                        </div>
                      </div>
                    </div>)}

                  {isTyping && <div className="chat-bubble bot">
                      <div className="bot-avatar" style={{
                  width: '32px',
                  height: '32px',
                  flexShrink: 0
                }}>
                        <Bot size={16} />
                      </div>
                      <div className="bubble-content" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 18px'
                }}>
                        <span style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)'
                  }}>{t("analyzing_carbon_database_records")}</span>
                        <div style={{
                    display: 'flex',
                    gap: '4px'
                  }}>
                          <span className="typing-dot"></span>
                          <span className="typing-dot"></span>
                          <span className="typing-dot"></span>
                        </div>
                      </div>
                    </div>}
                  <div ref={chatEndRef} />
                </div>

                {/* Suggested Prompt Chips */}
                <div className="quick-prompts-container">
                  {["Why is my food emission high?", "Explain my dashboard", "Which category contributes the most?", "Explain global warming", "Suggest a weekly carbon reduction plan", "How can I reduce transport emissions?", "Compare me with the community", "Generate a personalized monthly sustainability plan"].map((prompt, idx) => <button key={idx} className="quick-chip" onClick={() => handleSendChatMessage(prompt)}>
                      {prompt}
                    </button>)}
                </div>

                {/* Chat Input Bar */}
                <form className="chat-input-box" onSubmit={e => {
              e.preventDefault();
              handleSendChatMessage();
            }}>
                  <input type="text" className="chat-input" placeholder={t("ask_carbontrack_ai_anything")} value={chatInput} onChange={e => setChatInput(e.target.value)} disabled={isTyping} />
                  <button type="submit" className="btn-primary" disabled={!chatInput.trim() || isTyping} style={{
                padding: '10px 18px',
                borderRadius: '8px'
              }}>
                    <Send size={16} />
                    <span>{t("send")}</span>
                  </button>
                </form>
              </div>
            </div>;
      })()}
      </div>

      {/* --- MODAL: LOG ACTIVITY --- */}
      {isLogModalOpen && <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{
            fontSize: '1.25rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
                <Leaf color="var(--color-cyan)" size={22} />
                <span>{t("log_environmental_activity")}</span>
              </h3>
              <button onClick={() => setIsLogModalOpen(false)} style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleLogSubmit}>
              <div className="modal-body">
                {/* Quick-Log Carousel */}
                <div style={{
              marginBottom: '16px'
            }}>
                  <label style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                display: 'block',
                marginBottom: '8px'
              }}>{t("quick_log_frequently_used")}</label>
                  <div style={{
                display: 'flex',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '8px',
                scrollbarWidth: 'thin'
              }}>
                    <button type="button" onClick={() => {
                  handleLogCatChange('TRANSPORT');
                  setLogType('CAR_PETROL');
                  setLogQty(15);
                }} style={{
                  whiteSpace: 'nowrap',
                  padding: '6px 12px',
                  background: 'rgba(0, 240, 255, 0.08)',
                  border: '1px solid rgba(0, 240, 255, 0.2)',
                  borderRadius: '16px',
                  color: 'var(--color-cyan)',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}>{t("daily_commute_15km")}</button>
                    <button type="button" onClick={() => {
                  handleLogCatChange('FOOD');
                  setLogType('VEGETARIAN');
                  setLogQty(1);
                }} style={{
                  whiteSpace: 'nowrap',
                  padding: '6px 12px',
                  background: 'rgba(132, 204, 22, 0.08)',
                  border: '1px solid rgba(132, 204, 22, 0.2)',
                  borderRadius: '16px',
                  color: '#84cc16',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}>{t("veg_meal_1_serv")}</button>
                    <button type="button" onClick={() => {
                  handleLogCatChange('ELECTRICITY');
                  setLogType('RENEWABLE');
                  setLogQty(5);
                }} style={{
                  whiteSpace: 'nowrap',
                  padding: '6px 12px',
                  background: 'rgba(255, 159, 0, 0.08)',
                  border: '1px solid rgba(255, 159, 0, 0.2)',
                  borderRadius: '16px',
                  color: 'var(--color-amber)',
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}>{t("solar_usage_5_kwh")}</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>{t("category")}</label>
                  <select className="input-field" value={logCat} onChange={e => handleLogCatChange(e.target.value)}>
                    <option value="TRANSPORT">{t("transport_travel_commutes")}</option>
                    <option value="ELECTRICITY">{t("electricity_home_utilities")}</option>
                    <option value="FOOD">{t("food_dietary_intake")}</option>
                    <option value="SHOPPING">{t("shopping_product_spend")}</option>
                  </select>
                </div>

                <div className="input-group">
                  <label>{t("activity_type")}</label>
                  <select className="input-field" value={logType} onChange={e => setLogType(e.target.value)}>
                    {Object.entries(EMISSION_COEFFICIENTS[logCat]).map(([key, val]) => <option key={key} value={key}>{val.name}</option>)}
                  </select>
                </div>

                <div className="input-group">
                  <label>{t("quantity_1")}{EMISSION_COEFFICIENTS[logCat][logType].unit})</label>
                  <input className="input-field" type="number" step="0.001" placeholder={`e.g. amount in ${EMISSION_COEFFICIENTS[logCat][logType].unit.toLowerCase()}`} value={logQty} onChange={e => setLogQty(e.target.value)} required />
                </div>

                <div className="input-group">
                  <label>{t("log_date")}</label>
                  <input className="input-field" type="date" value={logDate} onChange={e => setLogDate(e.target.value)} required />
                </div>

                {/* Dynamic Real-Time Preview Card */}
                <div className="live-calc-card">
                  <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                    <Zap size={18} color="var(--color-cyan)" />
                    <span style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)'
                }}>{t("live_estimated_impact")}</span>
                  </div>
                  <span style={{
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: 'var(--color-cyan)',
                fontFamily: 'var(--font-mono)'
              }}>
                    {liveEstimatedCo2.toFixed(2)}{t("kg_coe")}</span>
                </div>

                {logSuccessMsg && <div style={{
              color: 'var(--color-green)',
              fontSize: '0.88rem',
              marginTop: '16px',
              textAlign: 'center',
              fontWeight: '500'
            }}>
                    {logSuccessMsg}
                  </div>}
                {logErrorMsg && <div style={{
              color: 'var(--color-pink)',
              fontSize: '0.88rem',
              marginTop: '16px',
              textAlign: 'center',
              fontWeight: '500'
            }}>
                    {logErrorMsg}
                  </div>}
              </div>

              <div className="modal-footer">
                <button className="btn-secondary" type="button" onClick={() => setIsLogModalOpen(false)}>{t("cancel")}</button>
                <button className="btn-primary" type="submit">{t("submit_entry")}</button>
              </div>
            </form>
          </div>
        </div>}

      {/* --- MODAL: CREATE GOAL --- */}
      {isGoalModalOpen && <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{
            fontSize: '1.25rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
                <Trophy color="var(--color-amber)" size={22} />
                <span>{t("configure_reduction_goal")}</span>
              </h3>
              <button onClick={() => setIsGoalModalOpen(false)} style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleGoalSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label>{t("target_category")}</label>
                  <select className="input-field" value={goalCat} onChange={e => setGoalCat(e.target.value)}>
                    <option value="OVERALL">{t("overall_footprint_total_coe")}</option>
                    <option value="TRANSPORT">{t("transport_category")}</option>
                    <option value="ELECTRICITY">{t("electricity_category")}</option>
                    <option value="FOOD">{t("food_category")}</option>
                    <option value="SHOPPING">{t("shopping_category")}</option>
                  </select>
                </div>

                <div className="input-group">
                  <label>{t("target_reduction_percentage")}</label>
                  <input className="input-field" type="number" min="1" max="100" placeholder={t("eg_15_for_15")} value={goalReduction} onChange={e => setGoalReduction(e.target.value)} required />
                </div>

                <div className="input-group">
                  <label>{t("start_date")}</label>
                  <input className="input-field" type="date" value={goalStart} onChange={e => setGoalStart(e.target.value)} required />
                </div>

                <div className="input-group">
                  <label>{t("end_date_deadline")}</label>
                  <input className="input-field" type="date" value={goalEnd} onChange={e => setGoalEnd(e.target.value)} required />
                </div>

                <p style={{
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              lineHeight: '1.4',
              background: 'rgba(255,255,255,0.02)',
              padding: '12px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.04)',
              marginTop: '10px'
            }}>
                  <strong>{t("evaluation_rule")}</strong>{t("carbontrack_evaluates_your_average")}</p>

                {goalSuccessMsg && <div style={{
              color: 'var(--color-green)',
              fontSize: '0.88rem',
              marginTop: '16px',
              textAlign: 'center',
              fontWeight: '500'
            }}>
                    {goalSuccessMsg}
                  </div>}
                {goalErrorMsg && <div style={{
              color: 'var(--color-pink)',
              fontSize: '0.88rem',
              marginTop: '16px',
              textAlign: 'center',
              fontWeight: '500'
            }}>
                    {goalErrorMsg}
                  </div>}
              </div>

              <div className="modal-footer">
                <button className="btn-secondary" type="button" onClick={() => setIsGoalModalOpen(false)}>{t("cancel")}</button>
                <button className="btn-primary" type="submit">{t("establish_target")}</button>
              </div>
            </form>
          </div>
        </div>}

      {/* --- MODAL: USER PROFILE --- */}
      {isProfileModalOpen && <div className="modal-overlay" onClick={e => {
      if (e.target.className === 'modal-overlay') setIsProfileModalOpen(false);
    }} style={{
      backdropFilter: 'blur(10px)'
    }}>
          <div className="modal-content" style={{
        maxWidth: '420px',
        textAlign: 'center',
        padding: '40px 30px',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
            <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginTop: '-20px',
          marginRight: '-10px'
        }}>
              <button onClick={() => setIsProfileModalOpen(false)} style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}>
                <X size={20} />
              </button>
            </div>

            <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'var(--grad-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#020208',
          fontWeight: 800,
          textTransform: 'uppercase',
          fontSize: '2.5rem',
          boxShadow: '0 0 20px rgba(0,240,255,0.6)',
          margin: '0 auto 20px auto'
        }}>
              {user?.username?.charAt(0) || 'U'}
            </div>

            <h2 style={{
          margin: '0 0 5px 0',
          fontSize: '1.6rem',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-display)'
        }}>{user?.username || 'User'}</h2>
            <p style={{
          margin: '0 0 20px 0',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          fontFamily: 'var(--font-display)'
        }}>{user?.role || 'Member'}</p>

            {summary.benchmarking && summary.benchmarking.userRank && <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '30px'
        }}>
                <div style={{
            background: 'linear-gradient(135deg, rgba(255, 200, 0, 0.15), rgba(217, 119, 6, 0.05))',
            border: '1px solid rgba(255, 200, 0, 0.3)',
            padding: '8px 20px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 15px rgba(255, 200, 0, 0.1)'
          }}>
                  <Award size={18} color="var(--color-amber)" />
                  <span style={{
              fontSize: '0.95rem',
              fontWeight: 600,
              color: 'var(--color-amber)',
              fontFamily: 'var(--font-display)'
            }}>{t("rank_1")}{summary.benchmarking.userRank}
                  </span>
                </div>
              </div>}

            <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '15px',
          marginBottom: '25px'
        }}>
              <div style={{
            background: 'rgba(255,255,255,0.03)',
            padding: '15px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
                <div style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              marginBottom: '5px'
            }}>{t("total_emissions")}</div>
                <div style={{
              fontSize: '1.3rem',
              fontWeight: 700,
              color: 'var(--color-cyan)',
              fontFamily: 'var(--font-mono)'
            }}>{summary.totalCo2e.toFixed(1)} <span style={{
                fontSize: '0.8rem',
                fontWeight: 400
              }}>{t("kg")}</span></div>
              </div>
              <div style={{
            background: 'rgba(255,255,255,0.03)',
            padding: '15px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
                <div style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              marginBottom: '5px'
            }}>{t("active_streak")}</div>
                <div style={{
              fontSize: '1.3rem',
              fontWeight: 700,
              color: 'var(--color-amber)',
              fontFamily: 'var(--font-mono)'
            }}>{summary.currentStreak || 0} <span style={{
                fontSize: '0.8rem',
                fontWeight: 400
              }}>{t("days")}</span> 🔥</div>
              </div>
            </div>

            <div style={{
          background: 'rgba(255,255,255,0.03)',
          padding: '20px',
          borderRadius: '6px',
          border: '1px solid rgba(255,255,255,0.05)',
          textAlign: 'left'
        }}>
              <div style={{
            fontSize: '0.9rem',
            color: 'var(--text-muted)',
            marginBottom: '15px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
                <span>{t("earned_badges")}</span>
                <span style={{
              background: 'rgba(255,0,127,0.2)',
              color: 'var(--color-pink)',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              fontWeight: 600
            }}>{summary.earnedBadges.length}{t("total")}</span>
              </div>

              <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
                {summary.earnedBadges.length === 0 ? <div style={{
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              textAlign: 'center',
              padding: '10px 0'
            }}>{t("no_badges_earned_yet")}</div> : summary.earnedBadges.map((badge, idx) => <div key={idx} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(0,0,0,0.2)',
              padding: '10px 15px',
              borderRadius: '6px'
            }}>
                      <span style={{
                fontSize: '1.5rem'
              }}>
                        {getBadgeEmoji(badge)}
                      </span>
                      <span style={{
                fontSize: '0.95rem',
                fontWeight: 500,
                color: 'var(--text-primary)'
              }}>{badge}</span>
                    </div>)}
              </div>
            </div>

            <LanguageSelector token={token} />

            <div style={{
          marginTop: '25px',
          display: 'flex',
          justifyContent: 'center'
        }}>
              <button onClick={() => setIsLightMode(!isLightMode)} style={{
            width: '100%',
            padding: '14px',
            borderRadius: '6px',
            border: '1px solid var(--border-card-active)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            fontWeight: 600,
            fontSize: '1rem',
            transition: 'var(--transition)',
            boxShadow: 'var(--shadow-sm)'
          }}>
                {isLightMode ? <Moon size={20} color="var(--color-pink)" /> : <Sun size={20} color="var(--color-amber)" />}
                {isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              </button>
            </div>

          </div>
        </div>}

      {/* Floating AI Chatbot Button (Visible on all pages when logged in) */}
      {token && <div className="floating-chatbot-btn" onClick={() => {
      setIsChatbotUnlocked(true);
      setActiveTab('chatbot');
    }}>
          <Bot size={28} color="#ffffff" />
          <span className="tooltip">{t("carbontrack_ai")}</span>
        </div>}
    </div>;
}
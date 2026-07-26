import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  LineChart,
  Line
} from 'recharts';
import {
  Leaf,
  Calendar,
  Zap,
  Award,
  Trophy,
  Trash2,
  Plus,
  X,
  TrendingDown,
  Users,
  LogOut,
  Briefcase,
  Globe,
  RefreshCw,
  TrendingUp,
  ChevronRight,
  Shield,
  Clock,
  Apple,
  ShoppingBag,
  Car,
  Sun,
  Moon,
  Bot,
  Sparkles,
  Send,
  Copy,
  Check,
  RotateCcw,
  Utensils,
  Bike,
  Lightbulb,
  ShoppingBasket,
  CloudSun,
  Sunset,
  Sunrise,
  Droplets,
  Eye,
  Activity,
  Info,
  Flame
} from 'lucide-react';

const API_BASE = 'http://localhost:8081/api';

// â”€â”€â”€ Google OAuth2 Configuration â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const GOOGLE_CLIENT_ID = '187334985650-4i3chk5boohhlta7cmlop4eeike7hrbo.apps.googleusercontent.com';

// Factor coefficient values for client-side live calculator preview
const EMISSION_COEFFICIENTS = {
  TRANSPORT: {
    CAR_PETROL: { factor: 0.18, unit: 'KM', name: 'Petrol Car' },
    CAR_DIESEL: { factor: 0.17, unit: 'KM', name: 'Diesel Car' },
    CAR_ELECTRIC: { factor: 0.05, unit: 'KM', name: 'Electric Car' },
    FLIGHT_SHORT: { factor: 0.15, unit: 'KM', name: 'Short-Haul Flight' },
    FLIGHT_LONG: { factor: 0.11, unit: 'KM', name: 'Long-Haul Flight' },
    PUBLIC_TRANSIT: { factor: 0.03, unit: 'KM', name: 'Public Transit' }
  },
  ELECTRICITY: {
    GRID_COAL: { factor: 0.85, unit: 'KWH', name: 'Coal-heavy Grid' },
    GRID_MIX: { factor: 0.45, unit: 'KWH', name: 'Standard Grid Mix' },
    RENEWABLE: { factor: 0.02, unit: 'KWH', name: 'Renewable Power' }
  },
  FOOD: {
    MEAT_BEEF: { factor: 6.0, unit: 'SERVINGS', name: 'Beef / Lamb Meal' },
    MEAT_POULTRY: { factor: 1.5, unit: 'SERVINGS', name: 'Chicken / Pork Meal' },
    VEGETARIAN: { factor: 0.5, unit: 'SERVINGS', name: 'Vegetarian Meal' },
    VEGAN: { factor: 0.25, unit: 'SERVINGS', name: 'Vegan Meal' }
  },
  SHOPPING: {
    CLOTHING: { factor: 0.15, unit: 'USD', name: 'Clothing / Textiles' },
    ELECTRONICS: { factor: 0.35, unit: 'USD', name: 'Consumer Electronics' },
    APPLIANCES: { factor: 0.25, unit: 'USD', name: 'Home Appliances' },
    GENERAL_GOODS: { factor: 0.08, unit: 'USD', name: 'General Retails / Groceries' }
  }
};

const CATEGORY_COLORS = {
  TRANSPORT: '#ff007f', // pink/magenta
  ELECTRICITY: '#ff9f00', // orange/amber
  FOOD: '#84cc16', // green/lime
  SHOPPING: '#10b981', // emerald green
  OVERALL: '#00f0ff'  // cyan
};

const BADGE_DEFINITIONS = [
  { id: 'earth_savior', name: 'Earth Savior', icon: 'ðŸŒ', description: 'Awarded to the #1 user on the global leaderboard.', gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)', glow: 'rgba(255, 215, 0, 0.5)' },
  { id: 'climate_guardian', name: 'Climate Guardian', icon: 'ðŸ›¡ï¸', description: 'Awarded to the #2 user on the global leaderboard.', gradient: 'linear-gradient(135deg, #C0C0C0 0%, #A9A9A9 100%)', glow: 'rgba(192, 192, 192, 0.5)' },
  { id: 'eco_warrior', name: 'Eco Warrior', icon: 'âš”ï¸', description: 'Awarded to the #3 user on the global leaderboard.', gradient: 'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)', glow: 'rgba(205, 127, 50, 0.5)' },
  { id: 'eco_pioneer', name: 'Eco Pioneer', icon: 'ðŸƒ', description: 'Log your first environmental activity.', gradient: 'var(--grad-primary)', glow: 'rgba(0, 240, 255, 0.4)' },
  { id: 'green_commuter', name: 'Green Commuter', icon: 'ðŸš²', description: 'Log 10+ public transit or bike rides.', gradient: 'linear-gradient(135deg, #00f0ff 0%, #1b64ff 100%)', glow: 'rgba(0, 240, 255, 0.4)' },
  { id: 'plant_power', name: 'Plant Power', icon: 'ðŸŽ', description: 'Log multiple vegetarian or vegan meals.', gradient: 'linear-gradient(135deg, #39ff14 0%, #00f0ff 100%)', glow: 'rgba(57, 255, 20, 0.4)' },
  { id: 'goal_crusher', name: 'Goal Crusher', icon: 'ðŸ†', description: 'Successfully complete a carbon reduction goal.', gradient: 'linear-gradient(135deg, #ffc800 0%, #ff007f 100%)', glow: 'rgba(255, 200, 0, 0.4)' },
  { id: 'carbon_champion', name: 'Carbon Champion', icon: 'ðŸ…', description: 'Keep your monthly footprint below 50kg.', gradient: 'linear-gradient(135deg, #ff007f 0%, #ff3366 100%)', glow: 'rgba(255, 0, 127, 0.4)' },
  { id: 'streak_7', name: '7-Day Logging Streak', icon: 'ðŸ”¥', description: 'Maintain an active logging streak for 7 days.', gradient: 'linear-gradient(135deg, #ffc800 0%, #ff3366 100%)', glow: 'rgba(255, 200, 0, 0.4)' },
  { id: 'streak_30', name: '30-Day Logging Streak', icon: 'ðŸŒŸ', description: 'Maintain an active logging streak for 30 days.', gradient: 'linear-gradient(135deg, #ff007f 0%, #1b64ff 100%)', glow: 'rgba(255, 0, 127, 0.4)' }
];

const getBadgeEmoji = (badgeName) => {
  switch (badgeName) {
    case 'Eco Pioneer': return 'ðŸƒ';
    case 'Green Commuter': return 'ðŸš²';
    case 'Plant Power': return 'ðŸŽ';
    case 'Goal Crusher': return 'ðŸ†';
    case 'Carbon Champion': return 'ðŸ…';
    case '7-Day Logging Streak': return 'ðŸ”¥';
    case '30-Day Logging Streak': return 'ðŸŒŸ';
    default: return 'â­';
  }
};

// Animated SVG Avatars component
function AnimatedAvatar({ gender, rank, isMini = false }) {
  const skinColor = '#f1c27d'; 
  const clothingColor = rank === 1 ? '#ffd700' : rank === 2 ? '#c0c0c0' : rank === 3 ? '#cd7f32' : 'var(--color-cyan)';
  
  const width = isMini ? 54 : 90;
  const height = isMini ? 54 : 90;
  
  return (
    <svg viewBox="0 0 50 50" className="animated-avatar-svg" style={{ width: `${width}px`, height: `${height}px` }}>
      <circle cx="25" cy="25" r="23" fill="none" stroke={clothingColor} strokeWidth="1" strokeDasharray="3 3" opacity="0.4" />
      
      {rank === 1 && !isMini && <circle cx="10" cy="15" r="1.5" fill="#ffd700" opacity="0.8" className="trophy-shine" />}
      {rank === 2 && !isMini && <circle cx="40" cy="18" r="1" fill="#fff" opacity="0.9" className="trophy-shine" />}
      {rank === 3 && !isMini && <circle cx="12" cy="38" r="1.2" fill="#cd7f32" opacity="0.7" />}

      <g className="avatar-body">
        <path d="M12 44 Q25 36 38 44 Z" fill={clothingColor} />
        <rect x="22" y="32" width="6" height="6" fill={skinColor} />

        {rank === 1 && !isMini ? (
          <g className="avatar-wave-hand">
            <path d="M14 38 Q8 32 10 24" stroke={skinColor} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M7 23 L13 23 L14 18 L12 20 L10 17 L8 20 L6 18 Z" fill="#ffd700" stroke="#b8860b" strokeWidth="0.5" />
          </g>
        ) : (rank === 2 || rank === 3) && !isMini ? (
          <g className="avatar-wave-hand">
            <path d="M14 38 Q7 30 11 22" stroke={skinColor} strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="11" cy="21" r="2.5" fill={skinColor} />
          </g>
        ) : null}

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

          {gender === 'male' && (
            <path d="M16 21 Q25 12 34 21 C35 17 33 14 25 14 C17 14 15 17 16 21" fill="#3e2723" />
          )}
          {gender === 'female' && (
            <g>
              <path d="M15 22 C13 28 14 36 17 38 C17 30 19 24 25 24 C31 24 33 30 33 38 C36 36 37 28 35 22 Z" fill="#b15928" />
              <path d="M16 21 Q25 13 34 21 C33 16 30 15 25 15 C20 15 17 16 16 21" fill="#b15928" />
            </g>
          )}
          {gender === 'neutral' && (
            <g>
              <path d="M17 21 C18 16 22 14 25 17 C28 14 32 16 33 21 C31 17 28 17 25 19 C22 17 19 17 17 21" fill="#10b981" />
              <path d="M23 15 Q21 11 23 9" stroke="#10b981" strokeWidth="1.5" fill="none" />
              <path d="M27 15 Q29 11 27 9" stroke="#10b981" strokeWidth="1.5" fill="none" />
            </g>
          )}

          {rank === 1 && !isMini && (
            <g className="crown-wrapper" style={{ transform: 'translate(15px, 2px) scale(0.65)' }}>
              <path d="M5 14 L15 14 L17 9 L13 11 L10 8 L7 11 L3 9 Z" fill="#ffd700" stroke="#d4af37" strokeWidth="1" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

// â”€â”€â”€ 15-Second Cinematic Leaderboard Intro â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function LeaderboardCinematic({ onComplete }) {
  const canvasRef = React.useRef(null);
  const [skipVisible, setSkipVisible] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let isCancelled = false;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const DURATION = 15000; // 15 seconds total
    // Timeline: 0-5s Forest, 5-10s Fly-Through, 10-13s CO2 Rise, 13-15s Title+Reveal

    const W = () => canvas.width;
    const H = () => canvas.height;

    // â”€â”€ Seed all entities â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // 4 depth layers of trees
    const treeLayers = [
      { depth: 0, count: 6,  baseY: 0.55, scaleRange: [1.8, 2.5],   alpha: 0.25, colors: ['#0a1f0a','#0d240d'] },
      { depth: 1, count: 10, baseY: 0.60, scaleRange: [1.2, 1.8],   alpha: 0.45, colors: ['#10320f','#0e2d0c'] },
      { depth: 2, count: 18, baseY: 0.66, scaleRange: [0.7, 1.2],   alpha: 0.70, colors: ['#1a4a18','#156414','#1d5c1a'] },
      { depth: 3, count: 24, baseY: 0.72, scaleRange: [0.35, 0.65], alpha: 1.0,  colors: ['#27731f','#2e8a25','#1f6b1a','#35a32a'] },
    ];
    const trees = [];
    treeLayers.forEach((layer, li) => {
      for (let i = 0; i < layer.count; i++) {
        trees.push({
          x: (i / layer.count) * 1.3 - 0.15 + Math.random() * 0.05,
          baseY: layer.baseY + Math.random() * 0.04,
          scale: layer.scaleRange[0] + Math.random() * (layer.scaleRange[1] - layer.scaleRange[0]),
          color: layer.colors[Math.floor(Math.random() * layer.colors.length)],
          darkColor: layer.colors[0],
          alpha: layer.alpha,
          depth: li,
          type: Math.random() > 0.45 ? 'pine' : Math.random() > 0.5 ? 'oak' : 'tall',
          swayAmp: 0.4 + Math.random() * 0.6,
          swayFreq: 0.4 + Math.random() * 0.3,
          swayOff: Math.random() * Math.PI * 2,
        });
      }
    });

    // Birds
    const birds = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random(),
      y: 0.05 + Math.random() * 0.25,
      vx: 0.00018 + Math.random() * 0.00022,
      vy: (Math.random() - 0.5) * 0.00006,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 4 + Math.random() * 3,
      scale: 0.35 + Math.random() * 0.45,
      alpha: 0.4 + Math.random() * 0.5,
      delay: i * 800,
    }));

    // Butterflies
    const butterflies = Array.from({ length: 8 }, (_, i) => ({
      x: Math.random(),
      y: 0.35 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00025,
      phase: Math.random() * Math.PI * 2,
      col: [`#ff9ef0`, `#a0ffb0`, `#ffe07a`, `#88eeff`][i % 4],
      scale: 0.3 + Math.random() * 0.4,
      delay: i * 600,
    }));

    // Floating leaves (ambient)
    const leaves = Array.from({ length: 55 }, () => ({
      x: Math.random(),
      y: -0.05 + Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.00055,
      vy: 0.00025 + Math.random() * 0.0004,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      swayAmp: 0.008 + Math.random() * 0.012,
      swayFreq: 0.5 + Math.random() * 0.8,
      swayOff: Math.random() * Math.PI * 2,
      size: 4 + Math.random() * 6,
      col: [`#39d16b`, `#5fe87a`, `#2ecc54`, `#a8e063`, `#7fdb6a`][Math.floor(Math.random() * 5)],
      alpha: 0.5 + Math.random() * 0.5,
    }));

    // Green glow particles
    const glowParticles = Array.from({ length: 60 }, () => ({
      x: Math.random(),
      y: 0.4 + Math.random() * 0.6,
      vy: -(0.00025 + Math.random() * 0.0004),
      size: 1.5 + Math.random() * 3,
      alpha: 0,
      maxAlpha: 0.3 + Math.random() * 0.5,
      fadeIn: Math.random(),
      fadeOut: Math.random(),
      life: 0,
      lifeSpeed: 0.003 + Math.random() * 0.004,
    }));

    // COâ‚‚ particles (rise in scene 3, then swirl to center in scene 4)
    const co2Count = 280;
    const co2 = Array.from({ length: co2Count }, (_, i) => ({
      x: Math.random(),
      y: 0.7 + Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.0006,
      vy: -(0.0006 + Math.random() * 0.001),
      size: 3 + Math.random() * 8,
      alpha: 0,
      maxAlpha: 0.2 + Math.random() * 0.4,
      delay: Math.random() * 2000,      // staggered start within scene 3
      col: Math.random() > 0.5 ? `160,165,180` : `130,140,155`,
      blur: 2 + Math.random() * 5,
      targetAngle: (i / co2Count) * Math.PI * 2,  // for spiral to center
      targetR: 0.01 + Math.random() * 0.08,
    }));

    // Sparkle particles for title reveal
    const sparkles = Array.from({ length: 80 }, () => ({
      x: 0.3 + Math.random() * 0.4,
      y: 0.4 + Math.random() * 0.2,
      vx: (Math.random() - 0.5) * 0.0012,
      vy: (Math.random() - 0.5) * 0.001,
      size: 1 + Math.random() * 3,
      alpha: 0,
      col: [`0,240,255`, `100,255,150`, `255,255,180`, `180,100,255`][Math.floor(Math.random() * 4)],
      twinkleSpeed: 3 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2,
    }));

    // â”€â”€ Drawing helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const drawPineTree = (x, y, sc, col, darkCol, wind) => {
      const bw = 5 * sc, bh = 22 * sc;
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(x - bw / 2, y - bh * 0.3, bw, bh);
      [[0, -120, 22], [0, -80, 29], [0, -45, 36]].forEach(([ox, ty, hw]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        const wx = wind * sc * 0.3;
        ctx.moveTo(x + wx, y + ty * sc);
        ctx.lineTo(x + hw * sc + wx * 0.6, y + (ty + 55) * sc);
        ctx.lineTo(x - hw * sc + wx * 0.4, y + (ty + 55) * sc);
        ctx.closePath();
        ctx.fill();
      });
    };

    const drawOakTree = (x, y, sc, col, wind) => {
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(x - 5 * sc, y - 30 * sc, 10 * sc, 40 * sc);
      const offsets = [[0, -75, 38], [-20, -58, 30], [20, -58, 30], [-10, -45, 25], [10, -45, 25]];
      offsets.forEach(([ox, oy, r]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x + ox * sc + wind * sc * 0.2, y + oy * sc, r * sc, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawTallTree = (x, y, sc, col, wind) => {
      ctx.fillStyle = '#3a2b1d';
      ctx.fillRect(x - 4 * sc, y - 25 * sc, 8 * sc, 35 * sc);
      [[0, -110, 16], [0, -90, 20], [0, -68, 25], [0, -46, 30]].forEach(([ox, ty, hw]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        const wx = wind * sc * 0.25;
        ctx.moveTo(x + wx, y + ty * sc);
        ctx.lineTo(x + hw * sc + wx * 0.5, y + (ty + 45) * sc);
        ctx.lineTo(x - hw * sc + wx * 0.3, y + (ty + 45) * sc);
        ctx.closePath();
        ctx.fill();
      });
    };

    const drawBird = (bx, by, phase, sc, alpha) => {
      const wing = Math.sin(phase) * 12 * sc;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#c8e8ff';
      ctx.lineWidth = 1.5 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 14 * sc, by - wing);
      ctx.quadraticCurveTo(bx - 7 * sc, by, bx, by);
      ctx.quadraticCurveTo(bx + 7 * sc, by, bx + 14 * sc, by - wing);
      ctx.stroke();
      ctx.restore();
    };

    const drawButterfly = (bx, by, phase, col, sc, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const flap = Math.sin(phase * 6) * 10 * sc;
      ctx.fillStyle = col;
      // Left wings
      ctx.beginPath();
      ctx.ellipse(bx - 8 * sc, by, 8 * sc, (4 + Math.abs(flap / 10 * 6)) * sc, -0.4, 0, Math.PI * 2);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + 8 * sc, by, 8 * sc, (4 + Math.abs(flap / 10 * 6)) * sc, 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Body
      ctx.fillStyle = '#222';
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.ellipse(bx, by, 2 * sc, 5 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawLeaf = (lx, ly, rot, size, col, alpha) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      // Vein
      ctx.strokeStyle = 'rgba(0,80,20,0.4)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-size * 0.8, 0);
      ctx.lineTo(size * 0.8, 0);
      ctx.stroke();
      ctx.restore();
    };

    const easeInOut = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const lerp = (a, b, t) => a + (b - a) * t;

    // Scene progress helpers
    // S1: 0-5s (0.0-0.333), S2: 5-10s (0.333-0.667), S3: 10-13s (0.667-0.867), S4: 13-15s (0.867-1.0)
    const S1_END = 5000 / DURATION;
    const S2_END = 10000 / DURATION;
    const S3_END = 13000 / DURATION;

    let startTime = null;
    let camX = 0.5, camY = 0;   // Normalized camera offset

    const render = (timestamp) => {
      if (isCancelled) return;
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = clamp(elapsed / DURATION, 0, 1);
      const w = W(), h = H();

      if (elapsed >= DURATION) {
        onComplete();
        return;
      }

      ctx.clearRect(0, 0, w, h);

      // â”€â”€ Scene progress fractions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const s1p = clamp(progress / S1_END, 0, 1);         // 0â†’1 during S1
      const s2p = clamp((progress - S1_END) / (S2_END - S1_END), 0, 1); // 0â†’1 during S2
      const s3p = clamp((progress - S2_END) / (S3_END - S2_END), 0, 1); // 0â†’1 during S3
      const s4p = clamp((progress - S3_END) / (1 - S3_END), 0, 1);      // 0â†’1 during S4

      // â”€â”€ Sky gradient â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const skyAlpha = progress < S3_END ? 1 : clamp(1 - (s4p - 0.5) / 0.5, 0, 1);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (progress < S2_END) {
        // Dawn sky - deep indigo to teal
        const dawn = progress < S1_END ? s1p * 0.6 : 0.6 + s2p * 0.4;
        const r = Math.round(lerp(4, 8, dawn));
        const g = Math.round(lerp(20, 35, dawn));
        const b = Math.round(lerp(45, 60, dawn));
        skyGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${skyAlpha})`);
        skyGrad.addColorStop(0.45, `rgba(2, 18, 28, ${skyAlpha})`);
        skyGrad.addColorStop(1, `rgba(1, 10, 8, ${skyAlpha})`);
      } else {
        skyGrad.addColorStop(0, `rgba(2, 8, 25, ${skyAlpha})`);
        skyGrad.addColorStop(1, `rgba(0, 5, 10, ${skyAlpha})`);
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Stars (visible at start, fade with dawn)
      if (progress < S1_END * 0.7) {
        const starFade = clamp(1 - s1p / 0.7, 0, 1);
        ctx.fillStyle = `rgba(200,220,255,${0.6 * starFade})`;
        for (let si = 0; si < 60; si++) {
          const sx = ((si * 137.5) % 1) * w;
          const sy = ((si * 73.1) % 0.35) * h;
          const ss = 0.8 + ((si * 19) % 1) * 1.2;
          ctx.beginPath();
          ctx.arc(sx, sy, ss, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sun rays (morning)
      const sunAlpha = progress < S1_END ? s1p * 0.18 : progress < S2_END ? 0.18 + s2p * 0.12 : 0.3 * clamp(1 - s4p, 0, 1);
      const sunX = w * 0.72, sunY = h * 0.22;
      if (sunAlpha > 0.01) {
        for (let ri = 0; ri < 10; ri++) {
          const angle = (ri / 10) * Math.PI * 2;
          const rayLen = h * (0.65 + ri * 0.05);
          const rayGrad = ctx.createLinearGradient(sunX, sunY,
            sunX + Math.cos(angle) * rayLen, sunY + Math.sin(angle) * rayLen);
          rayGrad.addColorStop(0, `rgba(255, 240, 180, ${sunAlpha * 0.9})`);
          rayGrad.addColorStop(1, `rgba(255, 240, 180, 0)`);
          ctx.fillStyle = rayGrad;
          ctx.save();
          ctx.translate(sunX, sunY);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-6, rayLen);
          ctx.lineTo(6, rayLen);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        // Sun disk
        const radGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 50);
        radGrad.addColorStop(0, `rgba(255,255,220,${sunAlpha * 3})`);
        radGrad.addColorStop(0.4, `rgba(255,220,120,${sunAlpha * 1.5})`);
        radGrad.addColorStop(1, `rgba(255,200,80,0)`);
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 50, 0, Math.PI * 2);
        ctx.fill();
      }

      // â”€â”€ Camera movement (Scene 2 fly-through) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      if (progress >= S1_END && progress < S2_END) {
        const flyEase = easeInOut(s2p);
        camX = lerp(0, -0.18, flyEase);
        camY = lerp(0, 0.06, flyEase);
      } else if (progress >= S2_END) {
        camX = lerp(-0.18, 0, clamp(s3p, 0, 1));
        camY = lerp(0.06, 0, clamp(s3p, 0, 1));
      }

      // â”€â”€ Trees with parallax â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const forestAlpha = progress < S3_END ? 1 : clamp(1 - (s4p - 0.3) / 0.7, 0, 1);
      if (forestAlpha > 0.01) {
        [...trees].sort((a, b) => a.depth - b.depth).forEach(tree => {
          const parallaxStrength = [0.08, 0.2, 0.45, 0.8][tree.depth];
          const wind = Math.sin(elapsed * 0.001 * tree.swayFreq + tree.swayOff) * tree.swayAmp;
          const tx = (tree.x + camX * parallaxStrength) * w + wind * w * 0.003;
          const ty = (tree.baseY + camY * parallaxStrength * 0.4) * h;
          const sc = tree.scale * (h / 600);

          ctx.globalAlpha = tree.alpha * forestAlpha;
          if (tree.type === 'pine') drawPineTree(tx, ty, sc, tree.color, tree.darkColor, wind);
          else if (tree.type === 'oak') drawOakTree(tx, ty, sc, tree.color, wind);
          else drawTallTree(tx, ty, sc, tree.color, wind);
          ctx.globalAlpha = 1;
        });
      }

      // â”€â”€ Ground / grass â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      if (forestAlpha > 0.01) {
        const groundGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
        groundGrad.addColorStop(0, `rgba(10, 35, 10, ${0.9 * forestAlpha})`);
        groundGrad.addColorStop(0.5, `rgba(5, 20, 5, ${0.95 * forestAlpha})`);
        groundGrad.addColorStop(1, `rgba(2, 10, 2, ${forestAlpha})`);
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, h * 0.72, w, h * 0.28);

        // Grass tufts
        ctx.strokeStyle = `rgba(40, 120, 30, ${0.6 * forestAlpha})`;
        ctx.lineWidth = 1;
        for (let gi = 0; gi < 60; gi++) {
          const gx = (gi / 60) * w + Math.sin(gi * 1.7) * 12;
          const gy = h * (0.72 + Math.sin(gi * 2.3) * 0.04);
          const gh = 6 + Math.sin(gi * 3.1) * 4;
          const gw = Math.sin(elapsed * 0.001 + gi * 0.5) * 3;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx + gw, gy - gh * 0.5, gx + gw * 1.5, gy - gh);
          ctx.stroke();
        }
      }

      // â”€â”€ Morning fog â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const fogStrength = progress < S1_END ? 0.12 + s1p * 0.08 : progress < S2_END ? 0.2 - s2p * 0.1 : 0.1;
      if (fogStrength > 0.01 && forestAlpha > 0.01) {
        const fogGrad = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.75);
        fogGrad.addColorStop(0, `rgba(100, 180, 140, 0)`);
        fogGrad.addColorStop(0.5, `rgba(60, 140, 100, ${fogStrength * forestAlpha})`);
        fogGrad.addColorStop(1, `rgba(20, 60, 40, 0)`);
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, h * 0.55, w, h * 0.25);
      }

      // â”€â”€ Birds â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      birds.forEach(b => {
        if (elapsed < b.delay) return;
        const bAlpha = clamp((elapsed - b.delay) / 1500, 0, 1) * b.alpha * forestAlpha;
        if (bAlpha < 0.01) return;
        b.wingPhase += b.wingSpeed * 0.016;
        b.x += b.vx;
        b.y += b.vy + Math.sin(b.wingPhase * 0.3) * 0.00005;
        if (b.x > 1.1) b.x = -0.1;
        if (b.y < 0.02) { b.vy = Math.abs(b.vy); }
        if (b.y > 0.4) { b.vy = -Math.abs(b.vy); }
        drawBird(b.x * w, b.y * h, b.wingPhase, b.scale, bAlpha);
      });

      // â”€â”€ Butterflies â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      butterflies.forEach(bf => {
        if (elapsed < bf.delay) return;
        const bfAlpha = clamp((elapsed - bf.delay) / 1000, 0, 1) * 0.7 * forestAlpha;
        if (bfAlpha < 0.01) return;
        bf.phase += 0.016;
        bf.x += bf.vx + Math.sin(bf.phase * 0.8) * 0.0004;
        bf.y += bf.vy + Math.cos(bf.phase * 0.6) * 0.0003;
        if (bf.x < 0 || bf.x > 1) bf.vx *= -1;
        if (bf.y < 0.2 || bf.y > 0.75) bf.vy *= -1;
        drawButterfly(bf.x * w, bf.y * h, bf.phase, bf.col, bf.scale, bfAlpha);
      });

      // â”€â”€ Floating leaves â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      leaves.forEach(l => {
        l.rot += l.rotSpeed;
        const sway = Math.sin(elapsed * 0.001 * l.swayFreq + l.swayOff) * l.swayAmp;
        l.x += l.vx + sway * 0.001;
        l.y += l.vy;
        if (l.y > 1.1) { l.y = -0.05; l.x = Math.random(); }
        if (l.x < -0.05 || l.x > 1.05) l.vx *= -1;
        drawLeaf(l.x * w, l.y * h, l.rot, l.size, l.col, l.alpha * forestAlpha);
      });

      // â”€â”€ Green glow particles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      glowParticles.forEach(p => {
        p.life += p.lifeSpeed;
        if (p.life >= 1) { p.life = 0; p.x = Math.random(); p.y = 0.5 + Math.random() * 0.5; }
        const lifeAlpha = p.life < p.fadeIn ? p.life / p.fadeIn : p.life < p.fadeOut ? 1 : (1 - p.life) / (1 - p.fadeOut);
        p.alpha = p.maxAlpha * lifeAlpha * forestAlpha;
        if (p.alpha < 0.01) return;
        p.y += p.vy;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = p.size * 3;
        ctx.fillStyle = '#39ff14';
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // â”€â”€ COâ‚‚ Particles (Scene 3 + swirl in Scene 4) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      if (progress >= S2_END) {
        const co2Elapsed = elapsed - S2_END * DURATION;
        co2.forEach(p => {
          if (co2Elapsed < p.delay) return;
          const pElapsed = co2Elapsed - p.delay;
          const pProgress = clamp(pElapsed / (S3_END * DURATION - S2_END * DURATION - p.delay), 0, 2);

          // Rise phase (s3) vs swirl phase (s4)
          if (progress < S3_END) {
            const riseT = clamp(pElapsed / 3000, 0, 1);
            p.alpha = Math.min(p.maxAlpha, p.alpha + 0.005);
            p.y -= p.vy;
            p.x += p.vx + Math.sin(pElapsed * 0.001) * 0.0003;
            if (p.y < -0.1) p.y = 1.1;
          } else {
            // Swirl to center
            const swirlT = easeInOut(clamp(s4p * 2, 0, 1));
            const cx = 0.5, cy = 0.48;
            const angle = p.targetAngle + s4p * Math.PI * 3;
            const r = lerp(p.targetR + 0.3, 0, swirlT);
            p.x = cx + Math.cos(angle) * r;
            p.y = cy + Math.sin(angle) * r * 0.5;
            p.alpha = p.maxAlpha * clamp(1 - swirlT * 1.4, 0, 1);
          }

          if (p.alpha < 0.01) return;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.filter = `blur(${p.blur}px)`;
          ctx.fillStyle = `rgba(${p.col}, 1)`;
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.filter = 'none';
          ctx.restore();
        });
      }

      // â”€â”€ Title Reveal (Scene 4) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      if (progress >= S3_END) {
        const titleFade = clamp((s4p - 0.1) / 0.5, 0, 1);

        // Sparkles
        sparkles.forEach(sp => {
          sp.phase += sp.twinkleSpeed * 0.016;
          sp.x += sp.vx;
          sp.y += sp.vy;
          if (sp.x < 0.2 || sp.x > 0.8) sp.vx *= -1;
          if (sp.y < 0.35 || sp.y > 0.65) sp.vy *= -1;
          const twinkle = (Math.sin(sp.phase) + 1) * 0.5;
          const sparkAlpha = twinkle * titleFade * 0.8;
          if (sparkAlpha < 0.01) return;
          ctx.save();
          ctx.globalAlpha = sparkAlpha;
          ctx.shadowColor = `rgba(${sp.col}, 1)`;
          ctx.shadowBlur = sp.size * 4;
          ctx.fillStyle = `rgba(${sp.col}, 1)`;
          ctx.beginPath();
          ctx.arc(sp.x * w, sp.y * h, sp.size * twinkle, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Light rays around title
        if (titleFade > 0.1) {
          const cx2 = w * 0.5, cy2 = h * 0.46;
          for (let ri = 0; ri < 8; ri++) {
            const angle = (ri / 8) * Math.PI * 2 + elapsed * 0.0003;
            const rayGrad2 = ctx.createLinearGradient(cx2, cy2,
              cx2 + Math.cos(angle) * w * 0.45, cy2 + Math.sin(angle) * h * 0.35);
            rayGrad2.addColorStop(0, `rgba(0, 240, 100, ${0.12 * titleFade})`);
            rayGrad2.addColorStop(1, `rgba(0, 240, 100, 0)`);
            ctx.fillStyle = rayGrad2;
            ctx.save();
            ctx.translate(cx2, cy2);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-10, h * 0.4);
            ctx.lineTo(10, h * 0.4);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // "COMMUNITY ECO" subtitle
        const subtitleY = h * 0.42;
        ctx.save();
        ctx.globalAlpha = titleFade;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${clamp(w * 0.018, 12, 22)}px "Outfit", sans-serif`;
        ctx.letterSpacing = `${w * 0.008}px`;
        ctx.fillStyle = `rgba(180, 255, 200, ${titleFade})`;
        ctx.shadowColor = 'rgba(0, 255, 120, 0.6)';
        ctx.shadowBlur = 20;
        ctx.fillText('ðŸŒ¿  C O M M U N I T Y   E C O', w * 0.5, subtitleY);
        ctx.restore();

        // "LEADERBOARD" main title
        const mainY = h * 0.50;
        const titleSize = clamp(w * 0.055, 28, 72);
        // Glow layers
        for (let gi = 4; gi >= 0; gi--) {
          ctx.save();
          ctx.globalAlpha = (0.15 - gi * 0.02) * titleFade;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `900 ${titleSize}px "Outfit", sans-serif`;
          ctx.shadowColor = gi === 0 ? 'rgba(0, 240, 255, 1)' : 'rgba(0, 200, 100, 0.5)';
          ctx.shadowBlur = 10 + gi * 20;
          ctx.fillStyle = `rgba(0, 240, 255, 1)`;
          ctx.fillText('LEADERBOARD', w * 0.5, mainY);
          ctx.restore();
        }
        ctx.save();
        ctx.globalAlpha = titleFade;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `900 ${titleSize}px "Outfit", sans-serif`;
        // Holographic gradient text
        const textGrad = ctx.createLinearGradient(w * 0.2, mainY - titleSize, w * 0.8, mainY + titleSize);
        textGrad.addColorStop(0, '#00f0ff');
        textGrad.addColorStop(0.3, '#80ffcc');
        textGrad.addColorStop(0.5, '#ffffff');
        textGrad.addColorStop(0.7, '#80ffcc');
        textGrad.addColorStop(1, '#00f0ff');
        ctx.fillStyle = textGrad;
        ctx.shadowColor = 'rgba(0,240,255,0.9)';
        ctx.shadowBlur = 35;
        ctx.fillText('LEADERBOARD', w * 0.5, mainY);
        ctx.restore();

        // Tagline
        if (titleFade > 0.5) {
          const tagAlpha = clamp((titleFade - 0.5) / 0.5, 0, 1);
          ctx.save();
          ctx.globalAlpha = tagAlpha * 0.75;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `400 ${clamp(w * 0.013, 11, 16)}px "Outfit", sans-serif`;
          ctx.fillStyle = '#a0ffc0';
          ctx.fillText('Rankings of your eco community â€” powered by real sustainability data', w * 0.5, h * 0.58);
          ctx.restore();
        }

        // Glassmorphism panel behind title
        if (titleFade > 0.2) {
          const panelW = w * 0.55, panelH = h * 0.22;
          const panelX = (w - panelW) / 2, panelY = h * 0.38;
          ctx.save();
          ctx.globalAlpha = clamp(titleFade - 0.2, 0, 1) * 0.18;
          ctx.fillStyle = 'rgba(0, 60, 40, 0.9)';
          const borderRadius = 20;
          ctx.beginPath();
          ctx.roundRect(panelX, panelY, panelW, panelH, borderRadius);
          ctx.fill();
          ctx.globalAlpha = clamp(titleFade - 0.2, 0, 1) * 0.4;
          ctx.strokeStyle = 'rgba(0,240,120,0.5)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      // â”€â”€ Progress bar at bottom â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      const pbW = w * 0.3, pbH = 3;
      const pbX = (w - pbW) / 2, pbY = h - 20;
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(pbX, pbY, pbW, pbH, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,240,180,0.6)';
      ctx.beginPath();
      ctx.roundRect(pbX, pbY, pbW * progress, pbH, 2);
      ctx.fill();

      // Scene label
      const sceneLabel = progress < S1_END ? 'ðŸŒ¿ Living Eco Forest'
        : progress < S2_END ? 'ðŸŽ¥ Camera Fly-through'
        : progress < S3_END ? 'ðŸ’¨ Carbon Transformation'
        : 'âœ¨ Community Eco Leaderboard';
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.textAlign = 'center';
      ctx.font = `400 ${clamp(w * 0.011, 9, 13)}px "Outfit", sans-serif`;
      ctx.fillStyle = '#a0ffcc';
      ctx.fillText(sceneLabel, w * 0.5, h - 32);
      ctx.restore();

      // â”€â”€ Final fade-out before handing off â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      if (progress > 0.93) {
        const fadeOut = clamp((progress - 0.93) / 0.07, 0, 1);
        ctx.fillStyle = `rgba(0,5,10,${fadeOut})`;
        ctx.fillRect(0, 0, w, h);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    requestAnimationFrame(render);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [onComplete]);

  return (
    <div className="leaderboard-cinematic-container">
      {skipVisible && (
        <button className="cinematic-skip-btn" onClick={onComplete}>
          Skip Intro â©
        </button>
      )}
      <canvas ref={canvasRef} className="leaderboard-cinematic-canvas" />
      <div className="cinematic-timer-bar" />
    </div>
  );
}
export default function App() {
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

  // â”€â”€ Initialize Google Identity Services â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    const initGsi = () => {
      if (window.google && window.google.accounts) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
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
    momComparison: { userValue: 0, comparisonValue: 0, percentageDifference: 0 },
    peerComparison: { userValue: 0, comparisonValue: 0, percentageDifference: 0 },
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
  const [goalEnd, setGoalEnd] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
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
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'bot',
      text: "ðŸ‘‹ **Hi! I'm CarbonTrack AI**, your personal sustainability assistant.\n\nI am connected directly to your live carbon footprint database. I can answer **any sustainability question**, general knowledge topics, global warming science, or provide custom reduction plans tailored to your tracked footprint.\n\n### Ask me anything or select a prompt below:\nâ€¢ *\"Why is my food emission high?\"*\nâ€¢ *\"Explain global warming\"*\nâ€¢ *\"Suggest a weekly carbon reduction plan\"*\nâ€¢ *\"Compare me with the community\"*",
      timestamp: '12:00 PM'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [globalErrorMsg, setGlobalErrorMsg] = useState('');

  // Auto-scroll chatbot to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // â”€â”€ Backend Health Verification & Safety Guards â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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

  const fetchTrendData = async (interval) => {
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
              if (interval === 'monthly') {
                label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
              } else {
                label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              }
            }
          } catch(e) {}
          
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
  const handleAuth = async (e) => {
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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: usernameInput, password: passwordInput })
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
          headers: { 'Content-Type': 'application/json' },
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
  const handleGoogleCredentialResponse = async (googleResponse) => {
    setAuthError('');
    setGoogleLoading(true);
    try {
      const isHealthy = await checkBackendHealth();
      if (!isHealthy) {
        throw new Error('Unable to connect to the server. Backend server is unavailable. Please try again later.');
      }

      const res = await fetch(`${API_BASE}/auth/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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

  // â”€â”€ Formatted Markdown Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const FormattedText = ({ text }) => {
    if (!text) return null;
    const lines = text.split('\n');
    return (
      <div className="markdown-content">
        {lines.map((line, lIdx) => {
          if (line.startsWith('### ')) {
            return <h3 key={lIdx} style={{ fontSize: '1.05rem', margin: '8px 0 4px 0', color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}>{line.replace('### ', '')}</h3>;
          } else if (line.startsWith('## ')) {
            return <h2 key={lIdx} style={{ fontSize: '1.2rem', margin: '10px 0 6px 0', color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}>{line.replace('## ', '')}</h2>;
          } else if (line.startsWith('# ')) {
            return <h1 key={lIdx} style={{ fontSize: '1.35rem', margin: '12px 0 8px 0', color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}>{line.replace('# ', '')}</h1>;
          } else if (line.startsWith('â€¢ ') || line.startsWith('- ')) {
            return <li key={lIdx} style={{ marginLeft: '16px', marginBottom: '4px', lineHeight: '1.5' }}>{renderInlineFormatting(line.substring(2))}</li>;
          } else if (/^\d+\.\s/.test(line)) {
            return <li key={lIdx} style={{ marginLeft: '16px', marginBottom: '4px', listStyleType: 'decimal', lineHeight: '1.5' }}>{renderInlineFormatting(line.replace(/^\d+\.\s/, ''))}</li>;
          } else if (line.trim() === '') {
            return <div key={lIdx} style={{ height: '6px' }} />;
          }
          return <p key={lIdx} style={{ margin: '4px 0', lineHeight: '1.5' }}>{renderInlineFormatting(line)}</p>;
        })}
      </div>
    );
  };

  const renderInlineFormatting = (str) => {
    const parts = str.split(/(\*\*.*?\*\*|`.*?`|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ color: 'var(--color-cyan)', fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
      } else if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} style={{ background: 'rgba(0,240,255,0.1)', color: '#39ff14', padding: '2px 6px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>{part.slice(1, -1)}</code>;
      } else if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i} style={{ color: 'var(--text-secondary)' }}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  // â”€â”€ AI Chatbot Engine & Streaming Handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleSendChatMessage = async (messageText) => {
    const textToSend = messageText || chatInput;
    if (!textToSend.trim() || isTyping) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user', text: textToSend.trim(), timestamp: timeStr };

    setChatMessages((prev) => [...prev, userMsg]);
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
      const botMsg = { sender: 'bot', text: '', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      setChatMessages((prev) => [...prev, botMsg]);

      let charIndex = 0;
      const interval = setInterval(() => {
        charIndex += 4;
        if (charIndex >= rawReply.length) {
          charIndex = rawReply.length;
          clearInterval(interval);
        }
        const chunk = rawReply.substring(0, charIndex);
        setChatMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { ...updated[updated.length - 1], text: chunk };
          return updated;
        });
      }, 15);
    }, 500);
  };

  const generateBotReply = (query, currentSummary, currentLogs, currentGoals) => {
    const q = query.toLowerCase().trim();
    const catBreakdown = currentSummary?.categoryBreakdown || [];
    const totalCo2 = Math.round(currentSummary?.totalCo2e || 0);

    const foodCat = catBreakdown.find((c) => c.category === 'FOOD');
    const transCat = catBreakdown.find((c) => c.category === 'TRANSPORT');
    const elecCat = catBreakdown.find((c) => c.category === 'ELECTRICITY');
    const shopCat = catBreakdown.find((c) => c.category === 'SHOPPING');

    const foodAmt = Math.round(foodCat?.amount || 0);
    const transAmt = Math.round(transCat?.amount || 0);
    const elecAmt = Math.round(elecCat?.amount || 0);
    const shopAmt = Math.round(shopCat?.amount || 0);

    const foodPct = Math.round(foodCat?.percentage || (totalCo2 > 0 ? (foodAmt / totalCo2) * 100 : 35));
    const transPct = Math.round(transCat?.percentage || (totalCo2 > 0 ? (transAmt / totalCo2) * 100 : 40));
    const elecPct = Math.round(elecCat?.percentage || (totalCo2 > 0 ? (elecAmt / totalCo2) * 100 : 20));
    const shopPct = Math.round(shopCat?.percentage || (totalCo2 > 0 ? (shopAmt / totalCo2) * 100 : 15));

    const streak = currentSummary?.currentStreak || 0;
    const userRank = currentSummary?.benchmarking?.userRank || 3;

    if (q.includes('food') || q.includes('meat') || q.includes('diet')) {
      return `### ðŸ– Food Emission Analysis\n\nAccording to your live CarbonTrack database records:\n\nâ€¢ **Logged Food Impact:** ${foodAmt} kg COâ‚‚e (${foodPct}% of your total footprint).\nâ€¢ **Primary Drivers:** Meat consumption (beef/lamb ~27kg/kg emission coefficient), food waste, and non-local produce.\n\n### Recommended Actions:\n1. **Adopt 2 Meat-Free Days:** Swap red meat for lentils, beans, or plant-based proteins (-12 kg COâ‚‚/mo).\n2. **Shift to Chicken/Fish:** Poultry generates ~80% fewer emissions than beef (-8 kg COâ‚‚/mo).\n3. **Local Produce:** Buy seasonal local groceries to minimize food mile logistics (-4 kg COâ‚‚/mo).\n\n**Potential Monthly Reduction:** ~24 kg COâ‚‚!`;
    }

    if (q.includes('dashboard') || q.includes('chart') || q.includes('explain my') || q.includes('metric')) {
      return `### ðŸ“Š Dashboard Metrics Overview\n\nHere is how your current dashboard components map to your sustainability profile:\n\nâ€¢ **Total Footprint (${totalCo2} kg COâ‚‚e):** Cumulative carbon emissions calculated across your logged activities.\nâ€¢ **Active Streak (${streak} Days ðŸ”¥):** Consecutive daily logins & entries recorded on CarbonTrack.\nâ€¢ **Category Pie Breakdown:** Visual split showing Food (${foodPct}%), Transport (${transPct}%), Electricity (${elecPct}%), and Shopping (${shopPct}%).\nâ€¢ **Peer Rank (#${userRank}):** Your ranking compared to overall platform users based on lowest monthly emissions.\nâ€¢ **Weekly Trend Line:** Tracks daily fluctuations to help spot emission spikes.`;
    }

    if (q.includes('contribute') || q.includes('highest') || q.includes('biggest') || q.includes('source') || q.includes('category')) {
      const categories = [
        { name: 'Food ðŸ–', val: foodAmt, pct: foodPct },
        { name: 'Transport ðŸš—', val: transAmt, pct: transPct },
        { name: 'Electricity âš¡', val: elecAmt, pct: elecPct },
        { name: 'Shopping ðŸ›ï¸', val: shopAmt, pct: shopPct }
      ].sort((a, b) => b.val - a.val);

      const top = categories[0];
      return `### ðŸ† Category Breakdown & Highest Contributor\n\nYour highest emission contributor is **${top.name}** at **${top.val} kg COâ‚‚e** (${top.pct}% of total).\n\n### Full Breakdown:\n1. **${categories[0].name}:** ${categories[0].val} kg COâ‚‚ (${categories[0].pct}%)\n2. **${categories[1].name}:** ${categories[1].val} kg COâ‚‚ (${categories[1].pct}%)\n3. **${categories[2].name}:** ${categories[2].val} kg COâ‚‚ (${categories[2].pct}%)\n4. **${categories[3].name}:** ${categories[3].val} kg COâ‚‚ (${categories[3].pct}%)\n\nFocusing reduction efforts on **${top.name}** will yield your fastest impact!`;
    }

    if (q.includes('global warming') || q.includes('climate change') || q.includes('greenhouse')) {
      return `### ðŸŒ Global Warming & Greenhouse Effect Explained\n\n**Global Warming** refers to the long-term heating of Earth's climate system observed since the pre-industrial period due to human activities, primarily fossil fuel burning.\n\n### How It Works:\n1. **Greenhouse Gases (GHGs):** COâ‚‚, Methane (CHâ‚„), and Nitrous Oxide (Nâ‚‚O) accumulate in the atmosphere.\n2. **Heat Trapping:** Sunlight penetrates the atmosphere, but outward thermal radiation is trapped like a thermal blanket.\n3. **Impacts:** Rising sea levels, extreme weather events, loss of biodiversity, and ocean acidification.\n\n**Your CarbonTrack Contribution:**\nBy tracking your **${totalCo2} kg COâ‚‚e** footprint and reducing daily emissions, you actively support global Net-Zero targets under the Paris Climate Agreement!`;
    }

    if (q.includes('weekly') || q.includes('plan') || q.includes('routine')) {
      return `### ðŸ“… Personalized Weekly Carbon Reduction Plan\n\nTailored for your current footprint (${totalCo2} kg COâ‚‚e):\n\nâ€¢ **Monday (Transit Focus):** Take public transit or carpool for work commutes (-5 kg COâ‚‚).\nâ€¢ **Tuesday (Plant-Based):** Prepare 100% vegetarian meals for lunch & dinner (-4 kg COâ‚‚).\nâ€¢ **Wednesday (Energy Audit):** Unplug standby devices & switch off lights when leaving rooms (-2 kg COâ‚‚).\nâ€¢ **Thursday (Eco Commute):** Walk or cycle for trips under 3 km (-3 kg COâ‚‚).\nâ€¢ **Friday (Cold Wash):** Wash laundry with cold water & air dry clothes (-3 kg COâ‚‚).\nâ€¢ **Saturday (Sustainable Shopping):** Use reusable canvas bags & avoid single-use plastics (-2 kg COâ‚‚).\nâ€¢ **Sunday (Progress Review):** Log week's activities on CarbonTrack and inspect your Living Forest!`;
    }

    if (q.includes('transport') || q.includes('car') || q.includes('vehicle') || q.includes('commute') || q.includes('drive')) {
      return `### ðŸš— Transport Emission Reduction Guide\n\nYour logged transport emissions stand at **${transAmt} kg COâ‚‚e** (${transPct}% of total).\n\n### Quick Ways to Reduce Transport Carbon:\nâ€¢ **Switch to Public Transit / Train:** Reduces per-passenger emissions by **75%** compared to petrol cars (-22 kg COâ‚‚/mo).\nâ€¢ **Adopt Electric Vehicles (EVs) or Cycling:** Zero direct tailpipe emissions (-35 kg COâ‚‚/mo for short urban drives).\nâ€¢ **Maintain Tire Pressure & Efficient Speed:** Keeps fuel efficiency optimal and cuts unnecessary drag.\nâ€¢ **Combine Chores:** Group errands into a single trip rather than multiple cold starts.`;
    }

    if (q.includes('electricity') || q.includes('power') || q.includes('energy') || q.includes('light')) {
      return `### âš¡ Electricity Footprint & Efficiency Tips\n\nYour logged electricity emissions are **${elecAmt} kg COâ‚‚e** (${elecPct}% of total).\n\n### Actionable Electricity Optimizations:\n1. **Upgrade to Smart LED Bulbs:** Uses **80% less energy** than traditional incandescent bulbs (-6 kg COâ‚‚/mo).\n2. **Smart Power Plugs:** Automatically cuts off standby phantom power load from TVs, consoles, and chargers (-4 kg COâ‚‚/mo).\n3. **Thermostat Control:** Adjust AC settings to 24Â°C / 75Â°F to lower compressor energy draw (-8 kg COâ‚‚/mo).\n4. **Renewable Energy Tariffs:** Opt for green solar/wind grid energy plans from your provider.`;
    }

    if (q.includes('compare') || q.includes('community') || q.includes('leaderboard') || q.includes('rank')) {
      return `### ðŸ‘¥ Community & Peer Comparison\n\nâ€¢ **Your Current Rank:** #${userRank} on the Global Eco Leaderboard!\nâ€¢ **Your Footprint:** ${totalCo2} kg COâ‚‚e.\nâ€¢ **Platform Average:** ~210 kg COâ‚‚e / month.\n\n${totalCo2 <= 210 ? 'ðŸŽ‰ **Great job!** Your footprint is lower than the community average!' : 'ðŸ’¡ You are slightly above the platform average. Reducing your food or transport emissions can lift your rank into the Top 3!'}`;
    }

    if (q.includes('budget') || q.includes('goal') || q.includes('target')) {
      const activeGoals = currentGoals?.filter(g => g.status === 'ACTIVE') || [];
      if (activeGoals.length > 0) {
        const g = activeGoals[0];
        return `### ðŸŽ¯ Carbon Budget & Active Milestone\n\nâ€¢ **Target Category:** ${g.targetCategory}\nâ€¢ **Reduction Goal:** -${g.targetReductionPercentage}%\nâ€¢ **Current Usage:** ${Math.round(g.currentValue || 0)} / ${Math.round(g.targetValue || 100)} kg COâ‚‚e (${Math.round(g.progressPercentage || 0)}% used)\nâ€¢ **Period End:** ${g.endDate}\n\nStay on track by logging low-emission alternatives before your budget deadline!`;
      }
      return `### ðŸŽ¯ How Carbon Budgets Work\n\nCarbon budgets establish a maximum threshold of COâ‚‚e you can emit in a given timeframe (e.g. 150 kg/month).\n\nSetting a goal on CarbonTrack helps you:\n1. Track real-time progress percentage against target limits.\n2. Receive automatic warnings when approaching limit thresholds.\n3. Unlock special **Goal Master** 3D badges upon completion!`;
    }

    if (q.includes('badge') || q.includes('reward') || q.includes('earn') || q.includes('trophy')) {
      return `### ðŸ… Unlocking Badges on CarbonTrack\n\nYou can collect rare 3D badges by completing eco-friendly milestones:\n\nâ€¢ ðŸ‘‘ **Earth Savior:** Reach Rank #1 on the Global Leaderboard.\nâ€¢ ðŸ›¡ï¸ **Climate Guardian:** Reach Rank #2 on the Global Leaderboard.\nâ€¢ âš”ï¸ **Eco Warrior:** Reach Rank #3 on the Global Leaderboard.\nâ€¢ ðŸ”¥ **Streak Master:** Maintain a 7-day daily entry streak.\nâ€¢ ðŸŽ¯ **Goal Conqueror:** Successfully hit a monthly reduction goal.\nâ€¢ ðŸŒ² **Forest Founder:** Grow 10 mature trees in your Living Eco Hub!`;
    }

    if (q.includes('improve first') || q.includes('priority') || q.includes('start') || q.includes('what should i')) {
      const topCat = transAmt >= foodAmt ? 'Transport' : 'Food';
      const topVal = Math.max(transAmt, foodAmt);
      return `### ðŸš€ Recommended #1 Priority Improvement\n\nBased on your tracked data, your top priority for quick carbon reduction is **${topCat}** (${topVal} kg COâ‚‚e).\n\n### Your 3-Step Starter Action Plan:\n1. **Primary Action:** Replace 2 weekly car commutes with public transit or cycling (-15 kg COâ‚‚).\n2. **Secondary Action:** Shift 2 dinners per week to plant-based meals (-8 kg COâ‚‚).\n3. **Tertiary Action:** Install LED lights & turn off standby devices (-4 kg COâ‚‚).\n\n**Expected Result:** Reduces your monthly footprint by ~27 kg COâ‚‚ and boosts your Leaderboard rank!`;
    }

    if (q.includes('monthly') || q.includes('personalized plan') || q.includes('sustainability plan')) {
      return `### ðŸ—“ï¸ 4-Week Personalized Sustainability Plan\n\nCustom created for your total footprint (${totalCo2} kg COâ‚‚e):\n\n### Week 1: Audit & Diet Shift\nâ€¢ Log all daily meals and adopt 2 vegetarian days.\nâ€¢ Expected Saving: ~6 kg COâ‚‚\n\n### Week 2: Transit Optimization\nâ€¢ Use public transit or carpool for journeys over 5 km.\nâ€¢ Expected Saving: ~10 kg COâ‚‚\n\n### Week 3: Energy Efficiency\nâ€¢ Replace incandescent bulbs with LEDs & unplug standby chargers.\nâ€¢ Expected Saving: ~4 kg COâ‚‚\n\n### Week 4: Eco Hub Offset & Review\nâ€¢ Review progress in Living Carbon Forest & unlock new tree stages!\nâ€¢ Expected Saving: ~5 kg COâ‚‚\n\n**Total Monthly Carbon Savings:** ~25 kg COâ‚‚!`;
    }

    if (q.includes('photosynthesis')) {
      return `### ðŸŒ¿ What is Photosynthesis?\n\n**Photosynthesis** is the natural chemical process by which green plants convert light energy into chemical energy stored in glucose:\n\n\`6COâ‚‚ + 6Hâ‚‚O + Light Energy âž” Câ‚†Hâ‚â‚‚Oâ‚† + 6Oâ‚‚\`\n\nA single mature tree absorbs approx **22 kg COâ‚‚ per year**, which is modeled inside your **CarbonTrack Living Forest**!`;
    }

    if (q.includes('net zero') || q.includes('net-zero')) {
      return `### ðŸŒ What is Net-Zero?\n\n**Net-Zero** means achieving a balance between greenhouse gases put into the atmosphere and those taken out.\n\nYour tracked total of **${totalCo2} kg COâ‚‚e** requires **${Math.ceil(totalCo2 / 22)} trees** to achieve complete annual Net-Zero neutrality!`;
    }

    if (q.includes('joke')) {
      return `### ðŸ˜ƒ Green Energy Joke!\n\n**Q:** Why did the solar panel break up with the light bulb?\n**A:** Because it felt too much pressure to produce a bright reaction, but it still loved the sun!\n\n*Keep up the great work reducing your ${totalCo2} kg COâ‚‚ footprint on CarbonTrack!*`;
    }

    return `### ðŸ¤– CarbonTrack AI Assistant\n\nI processed your query: *"${query}"*\n\n### Live Footprint Context:\nâ€¢ **Total Logged Emissions:** ${totalCo2} kg COâ‚‚e\nâ€¢ **Active Streak:** ${streak} Days ðŸ”¥\nâ€¢ **Leaderboard Rank:** #${userRank}\nâ€¢ **Top Category:** ${transAmt >= foodAmt ? 'Transport (' + transAmt + ' kg)' : 'Food (' + foodAmt + ' kg)'}\n\n### Suggested Questions You Can Ask Me:\nâ€¢ *"Why is my food emission high?"*\nâ€¢ *"Explain global warming"*\nâ€¢ *"Suggest a weekly carbon reduction plan"*\nâ€¢ *"How can I reduce transport emissions?"*\nâ€¢ *"Explain my electricity graph"*\nâ€¢ *"Compare me with the community"*\nâ€¢ *"Generate a personalized monthly sustainability plan"*`;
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
  const handleLogSubmit = async (e) => {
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
      const targetDay = weekdays[new Date(logDate).getDay()] + ', ' + new Date(logDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const updatedTrend = weeklyTrend.map(t => {
        if (t.date.split(',')[0] === targetDay.split(',')[0]) {
          return { ...t, amount: Math.round((t.amount + newLog.calculatedCo2e) * 10) / 10 };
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
  const handleDeleteLog = async (id) => {
    if (!window.confirm('Are you sure you want to delete this log entry?')) return;
    try {
      await apiCall(`/activities/${id}`, { method: 'DELETE' });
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
              return { ...item, amount: Math.max(0, Math.round((item.amount - deletedLog.calculatedCo2e) * 100.0) / 100.0) };
            }
            return item;
          })
        });
      }
    }
  };

  // Goal Submit
  const handleGoalSubmit = async (e) => {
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
  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Remove this reduction goal?')) return;
    try {
      await apiCall(`/goals/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  // Change Log Category triggers corresponding logType reset
  const handleLogCatChange = (cat) => {
    setLogCat(cat);
    const types = Object.keys(EMISSION_COEFFICIENTS[cat]);
    setLogType(types[0]);
  };

  // Dynamic Category Emissions & Particle Emitters logic
  const getCategoryLevel = (cat, amt) => {
    if (amt === undefined || amt === null || amt <= 0) return 'excellent';
    const thresholds = {
      FOOD: { high: 80, med: 30 },
      TRANSPORT: { high: 100, med: 40 },
      ELECTRICITY: { high: 120, med: 45 },
      SHOPPING: { high: 60, med: 25 }
    };
    const t = thresholds[cat] || { high: 80, med: 30 };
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

    return (
      <div className="card-particles-container">
        {Array.from({ length: count }).map((_, i) => {
          const left = (i * 17 + 11) % 85;
          const delay = (i * 0.4).toFixed(2);
          const duration = (2.5 + (i % 3) * 0.8).toFixed(2);
          const size = 6 + (i % 4) * 2;
          return (
            <span
              key={i}
              className={`particle ${type}`}
              style={{
                left: `${left}%`,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
                width: `${size}px`,
                height: `${size}px`
              }}
            />
          );
        })}
      </div>
    );
  };

  // Render Authentication Page
  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-hero">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <Leaf size={40} color="var(--color-cyan)" />
            <h1 style={{ fontSize: '3rem', fontFamily: 'var(--font-display)', fontWeight: 800, background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>CarbonTrack</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem', lineHeight: '1.7', maxWidth: '530px' }}>
            A personal and organizational carbon footprint analytics and sustainability platform.
            Log daily activities, review visual analytics dashboards, configure goal reduction milestones,
            and benchmark performance across the community scoreboard.
          </p>
          <div style={{ marginTop: '44px', display: 'flex', gap: '36px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-green)' }}>50+</span>
              <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>COâ‚‚e reference values</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-cyan)' }}>Real-time</span>
              <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>Rule-engine updates</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-pink)' }}>Gamified</span>
              <span style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>Milestone badges</span>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
            {authMode === 'login' ? 'Welcome Back' : 'Join CarbonTrack'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
            {authMode === 'login' ? 'Please log in to your account' : 'Create an account to start tracking'}
          </p>

          <form onSubmit={handleAuth}>
            <div className="input-group">
              <label>Username</label>
              <input
                className="input-field"
                type="text"
                placeholder="Enter username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                className="input-field"
                type="password"
                placeholder="Enter password (min 6 chars)"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
              />
            </div>

            {authMode === 'register' && (
              <>
                <div className="input-group">
                  <label>Invite Code (Optional)</label>
                  <input
                    className="input-field"
                    type="text"
                    placeholder="e.g. ACME2026 (to join workplace)"
                    value={inviteCodeInput}
                    onChange={(e) => setInviteCodeInput(e.target.value)}
                  />
                </div>
              </>
            )}

            {authError && (
              <div style={{ color: 'var(--color-rose)', fontSize: '0.85rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={16} />
                <span>{authError}</span>
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={authLoading} style={{ width: '100%', padding: '14px' }}>
              {authLoading ? <RefreshCw className="animate-spin" size={18} /> : (authMode === 'login' ? 'Log In' : 'Create Account')}
            </button>
          </form>

          {/* â”€â”€ Google OAuth2 Sign-In â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <div style={{ margin: '24px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(0, 240, 255, 0.12)' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>or continue with</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(0, 240, 255, 0.12)' }} />
          </div>

          <button
            id="google-signin-btn"
            onClick={() => {
              if (!googleReady) {
                setAuthError('Google Sign-In is loading. Please try again in a moment.');
                return;
              }
              setGoogleLoading(true);
              setAuthError('');
              window.google.accounts.id.prompt((notification) => {
                setGoogleLoading(false);
                if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
                  setAuthError('Google One-Tap was blocked by the browser. Please allow popups or try regular login.');
                }
              });
            }}
            disabled={googleLoading}
            style={{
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
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
          >
            {googleLoading ? (
              <RefreshCw className="animate-spin" size={18} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
            )}
            {authMode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}
          </button>

          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setAuthError('');
              }}
              style={{ background: 'none', border: 'none', color: 'var(--color-cyan)', fontWeight: 'semibold', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}
            >
              {authMode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Floating Curved Navigation Command Dock */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', justifycontent: 'center', width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.25)', boxShadow: 'var(--shadow-cyan)', flexShrink: 0 }}>
            <Leaf size={20} color="var(--color-cyan)" />
          </div>
          <span style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 800, background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', whiteSpace: 'nowrap' }} className="logo-text">CarbonTrack</span>
        </div>

        <div className="nav-links">
          <div className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Trophy size={18} style={{ flexShrink: 0 }} />
            <span>Dashboard</span>
          </div>
          <div className={`nav-item ${activeTab === 'activities' ? 'active' : ''}`} onClick={() => setActiveTab('activities')}>
            <Calendar size={18} style={{ flexShrink: 0 }} />
            <span>Activities</span>
          </div>
          <div className={`nav-item ${activeTab === 'goals' ? 'active' : ''}`} onClick={() => setActiveTab('goals')}>
            <TrendingDown size={18} style={{ flexShrink: 0 }} />
            <span>Goals</span>
          </div>
          <div className={`nav-item ${activeTab === 'leaderboard' ? 'active' : ''}`} onClick={() => setActiveTab('leaderboard')}>
            <Users size={18} style={{ flexShrink: 0 }} />
            <span>Leaderboard</span>
          </div>
          <div className={`nav-item ${activeTab === 'badges' ? 'active' : ''}`} onClick={() => setActiveTab('badges')}>
            <Award size={18} style={{ flexShrink: 0 }} />
            <span>Badges</span>
          </div>
          <div className={`nav-item ${activeTab === 'ecohub' ? 'active' : ''}`} onClick={() => setActiveTab('ecohub')}>
            <Globe size={18} style={{ flexShrink: 0 }} />
            <span>Eco Hub</span>
          </div>

          {(user?.role === 'ORG_ADMIN' || user?.role === 'ADMIN') && (
            <div className={`nav-item ${activeTab === 'corporate' ? 'active' : ''}`} onClick={() => setActiveTab('corporate')}>
              <Briefcase size={18} style={{ flexShrink: 0 }} />
              <span>Corporate Analytics</span>
            </div>
          )}

          {activeTab === 'chatbot' && (
            <>
              <div style={{ height: '1px', background: 'var(--border-card)', margin: '12px 0' }} />
              <div className={`nav-item active`} onClick={() => setActiveTab('chatbot')}>
                <Bot size={18} style={{ flexShrink: 0, color: 'var(--color-cyan)' }} />
                <span>Chatbot</span>
              </div>
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <div 
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '8px', borderRadius: '10px', transition: 'background 0.2s', width: '100%', overflow: 'hidden' }}
            onClick={() => setIsProfileModalOpen(true)}
          >
            <div className="user-avatar">
              {user?.username?.charAt(0)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }} className="user-profile-info">
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{user?.username}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.role === 'ORG_ADMIN' ? 'Org Manager' : user?.role}</span>
            </div>
          </div>

          <button onClick={handleLogout} className="btn-signout">
            <LogOut size={16} />
            <span className="btn-signout-text">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Viewport Panel */}
      <div className="main-content">
        {globalErrorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', padding: '12px 20px', borderRadius: '8px', color: '#fca5a5', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={18} color="#ef4444" />
            <span>{globalErrorMsg}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>
              {activeTab === 'dashboard' && 'Sustainability Analytics'}
              {activeTab === 'activities' && 'Activity Logs'}
              {activeTab === 'goals' && 'Reduction Targets'}
              {activeTab === 'leaderboard' && 'Community Scoreboard'}
              {activeTab === 'corporate' && 'Workplace Footprint Report'}
              {activeTab === 'ecohub' && 'Eco Hub & Net-Zero Forest'}
              {activeTab === 'badges' && 'Rare Achievements Gallery'}
              {activeTab === 'chatbot' && 'CarbonTrack AI Assistant'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
              {activeTab === 'dashboard' && 'Summary of environmental impacts and green achievements'}
              {activeTab === 'activities' && 'Track and edit your daily carbon emission logs'}
              {activeTab === 'goals' && 'Configure and monitor personal carbon budget limits'}
              {activeTab === 'leaderboard' && 'Rankings of users actively saving emissions'}
              {activeTab === 'corporate' && 'Corporate aggregated carbon metrics and office leaderboards'}
              {activeTab === 'ecohub' && 'Interactive commute planning and virtual carbon offset forestry'}
              {activeTab === 'badges' && 'Hover to rotate and inspect your unlocked 3D badges'}
              {activeTab === 'chatbot' && 'Personalized sustainability recommendations and live carbon footprint Q&A'}
            </p>
          </div>

          {activeTab !== 'corporate' && activeTab !== 'ecohub' && activeTab !== 'chatbot' && (
            <button className="btn-primary" onClick={() => setIsLogModalOpen(true)}>
              <Plus size={18} />
              <span>Log Activity</span>
            </button>
          )}
        </div>

        {/* --- VIEW: DASHBOARD --- */}
        {activeTab === 'dashboard' && (
          <div>

            {/* KPI Metrics Row */}
            <div className="metrics-row">
              <div className="metric-card">
                <span className="title">Total Footprint</span>
                <span className="value">
                  {Math.round(summary.totalCo2e)} kg
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  COâ‚‚e lifetime total
                </span>
              </div>
 
              <div className="metric-card">
                <span className="title">Month Change</span>
                <span className="value">
                  {summary.momComparison?.percentageDifference || 0}%
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {summary.momComparison?.percentageDifference <= 0 ? 'Decreased' : 'Increased'} vs last month
                </span>
              </div>
 
              <div className="metric-card">
                <span className="title">Daily Streak</span>
                <span className="value" style={{ color: 'var(--color-green)' }}>
                  {summary.currentStreak || 0}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  ðŸ”¥ Active Streak Days
                </span>
              </div>
 
              <div className="metric-card">
                <span className="title">Benchmarking</span>
                <span className="value">
                  {summary.peerComparison?.percentageDifference || 0}%
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {summary.peerComparison?.percentageDifference <= 0 ? 'Under' : 'Over'} peer average footprint
                </span>
              </div>
 
              <div className="metric-card">
                <span className="title">Badges Earned</span>
                <span className="value">{summary.earnedBadges.length}</span>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                  {summary.earnedBadges.slice(0, 3).map((b, idx) => (
                    <span key={idx} title={b} style={{ fontSize: '1.2rem' }}>
                      {getBadgeEmoji(b)}
                    </span>
                  ))}
                  {summary.earnedBadges.length > 3 && <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', paddingLeft: '4px' }}>+{summary.earnedBadges.length - 3} more</span>}
                </div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="charts-grid">
              <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, textAlign: 'center', marginBottom: '20px', textTransform: 'none' }}>
                  Category footprint breakdown
                </h3>
                <div style={{ flex: 1, minHeight: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={summary.categoryBreakdown.filter(c => c.amount > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="amount"
                        nameKey="category"
                      >
                        {summary.categoryBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || '#ccc'} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ background: 'rgba(6, 7, 20, 0.95)', borderColor: 'rgba(0, 240, 255, 0.3)', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(10px)', fontFamily: 'var(--font-sans)' }}
                        formatter={(value) => `${value} kg CO2e`} 
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0, textTransform: 'none' }}>
                    <TrendingDown size={18} color="var(--color-cyan)" />
                    <span>Weekly trend (kg COâ‚‚e)</span>
                  </h3>
                  <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.03)', padding: '3px', borderRadius: '6px' }}>
                    {['daily', 'weekly', 'monthly'].map((interval) => (
                      <button
                        key={interval}
                        onClick={() => setTrendInterval(interval)}
                        style={{
                          background: trendInterval === interval 
                            ? (interval === 'daily' ? 'var(--color-cyan)' : interval === 'weekly' ? 'var(--color-pink)' : 'var(--color-amber)')
                            : 'transparent',
                          color: trendInterval === interval ? '#020208' : 'var(--text-secondary)',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: trendInterval === interval ? '700' : '500',
                          cursor: 'pointer',
                          textTransform: 'capitalize',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {interval}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ flex: 1, minHeight: 0 }}>
                  {trendInterval === 'daily' && (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorCo2Daily" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-cyan)" stopOpacity={0.45}/>
                            <stop offset="95%" stopColor="var(--color-cyan)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-sans)' }} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-sans)' }} />
                        <Tooltip contentStyle={{ background: 'rgba(6, 7, 20, 0.95)', borderColor: 'rgba(0, 240, 255, 0.3)', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(10px)', fontFamily: 'var(--font-sans)' }} />
                        <Area type="monotone" dataKey="amount" stroke="var(--color-cyan)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCo2Daily)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                  {trendInterval === 'weekly' && (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorCo2Weekly" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--color-pink)" stopOpacity={0.85}/>
                            <stop offset="95%" stopColor="var(--color-blue)" stopOpacity={0.25}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-sans)' }} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-sans)' }} />
                        <Tooltip contentStyle={{ background: 'rgba(6, 7, 20, 0.95)', borderColor: 'rgba(255, 0, 127, 0.3)', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(10px)', fontFamily: 'var(--font-sans)' }} />
                        <Bar dataKey="amount" fill="url(#colorCo2Weekly)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                  {trendInterval === 'monthly' && (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-sans)' }} />
                        <YAxis stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-sans)' }} />
                        <Tooltip contentStyle={{ background: 'rgba(6, 7, 20, 0.95)', borderColor: 'rgba(255, 200, 0, 0.3)', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(10px)', fontFamily: 'var(--font-sans)' }} />
                        <Line type="monotone" dataKey="amount" stroke="var(--color-amber)" strokeWidth={3} activeDot={{ r: 8 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            {/* Peer Benchmarking Module */}
            {summary.benchmarking && (
              <div className="glass-panel" style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={20} color="var(--color-cyan)" />
                  <span>Peer Benchmarking</span>
                </h3>
                
                <div style={{ background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.08), rgba(255, 0, 127, 0.08))', padding: '24px', borderRadius: '10px', marginBottom: '24px', border: '1px solid rgba(0, 240, 255, 0.2)', textAlign: 'center' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>ðŸ†</div>
                  <h4 style={{ fontSize: '1.4rem', color: '#fff', margin: '0 0 8px 0', fontFamily: 'var(--font-display)' }}>You are in the Top {summary.benchmarking.userPercentile}% of eco-friendly users!</h4>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>Keep up the great work! Your carbon footprint is lower than {Math.max(0, 100 - summary.benchmarking.userPercentile)}% of the community.</p>
                </div>

                <h4 style={{ fontSize: '1.05rem', marginBottom: '16px', color: 'var(--text-primary)' }}>Category Comparison (kg COâ‚‚e)</h4>
                <div style={{ height: '300px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.benchmarking.categoryComparisons} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                      <XAxis type="number" stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-mono)' }} />
                      <YAxis dataKey="category" type="category" stroke="var(--text-secondary)" fontSize={11} width={80} style={{ fontFamily: 'var(--font-display)' }} />
                      <Tooltip contentStyle={{ background: 'rgba(6, 7, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(10px)' }} />
                      <Legend />
                      <Bar dataKey="userTotal" name="Your Footprint" fill="var(--color-green)" radius={[0, 4, 4, 0]} barSize={14} />
                      <Bar dataKey="platformAverage" name="Platform Average" fill="var(--color-cyan)" radius={[0, 4, 4, 0]} barSize={14} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Bottom Row: Active Goals & Smart Tips */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px' }}>
              <div className="glass-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Trophy size={18} color="var(--color-amber)" />
                    <span>Active Carbon Budgets</span>
                  </h3>
                  <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setIsGoalModalOpen(true)}>
                    <Plus size={14} />
                    <span>Add Goal</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {goals.filter(g => g.status === 'ACTIVE').length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      No active reduction goals. Set a budget limit to track progress!
                    </div>
                  ) : (
                    goals.filter(g => g.status === 'ACTIVE').map(goal => (
                      <div key={goal.id} className="goal-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                          <span style={{ fontWeight: '600', textTransform: 'capitalize' }}>
                            {goal.targetCategory === 'OVERALL' ? 'Overall Footprint' : `${goal.targetCategory.toLowerCase()} budget`} ({goal.targetReductionPercentage}% cut)
                          </span>
                          <span style={{ color: goal.currentValue > goal.targetValue ? 'var(--color-rose)' : 'var(--color-green)', fontWeight: '700', fontFamily: 'var(--font-sans)' }}>
                            {goal.currentValue} / {goal.targetValue} kg COâ‚‚e
                          </span>
                        </div>

                        <div className="progress-container" style={{ marginBottom: '8px' }}>
                          <div
                            className={`progress-fill ${goal.currentValue > goal.targetValue ? 'rose' : (goal.progressPercentage >= 80 ? 'blue' : 'green')}`}
                            style={{ width: `${Math.min(100, goal.progressPercentage)}%` }}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <span>Starts {goal.startDate}</span>
                          <span>{Math.round(goal.progressPercentage)}% budget utilized</span>
                          <span>Ends {goal.endDate}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* CarbonTrack AI Assistant Teaser Card (Replaces Personalized Reduction Tips) */}
              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.05), rgba(255, 0, 127, 0.05))', border: '1px solid rgba(0, 240, 255, 0.25)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                    <Bot size={20} color="var(--color-cyan)" />
                    <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800 }}>CarbonTrack AI Assistant</span>
                  </h3>
                  <span className="saving-badge" style={{ fontSize: '0.75rem' }}>âœ¨ Live AI</span>
                </div>
                
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginBottom: '16px' }}>
                  Get real-time insights, personalized reduction plans, and instant answers tailored to your carbon footprint data.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px', flex: 1 }}>
                  {[
                    "Why is my food emission high?",
                    "Which category contributes the most?",
                    "How can I reach my monthly carbon goal?",
                    "How much can I save?"
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setIsChatbotUnlocked(true);
                        setActiveTab('chatbot');
                        handleSendChatMessage(chip);
                      }}
                      style={{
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
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--color-cyan)';
                        e.currentTarget.style.background = 'rgba(0, 240, 255, 0.08)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(0, 240, 255, 0.15)';
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                      }}
                    >
                      <span>{chip}</span>
                      <ChevronRight size={14} color="var(--color-cyan)" />
                    </button>
                  ))}
                </div>

                <button
                  className="btn-primary"
                  onClick={() => {
                    setIsChatbotUnlocked(true);
                    setActiveTab('chatbot');
                  }}
                  style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Bot size={18} />
                  <span>Launch AI Assistant</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW: ACTIVITIES --- */}
        {activeTab === 'activities' && (
          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Activity History</h3>
            </div>

            {logs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                No activities logged yet. Click the "Log Activity" button above to register your first entry!
              </div>
            ) : (
              <div className="custom-table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Activity Type</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Log Date</th>
                      <th>Calculated COâ‚‚e</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <span className={`cat-badge ${log.category.toLowerCase()}`}>
                            {log.category}
                          </span>
                        </td>
                        <td style={{ fontWeight: '500' }}>
                          {EMISSION_COEFFICIENTS[log.category]?.[log.activityType]?.name || log.activityType.replace('_', ' ')}
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{log.quantity}</td>
                        <td>{log.unit}</td>
                        <td>{log.logDate}</td>
                        <td style={{ color: 'var(--color-pink)', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>{log.calculatedCo2e} kg</td>
                        <td>
                          <button
                            onClick={() => handleDeleteLog(log.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'var(--transition)' }}
                            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-pink)'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* --- VIEW: GOALS --- */}
        {activeTab === 'goals' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            {/* Active Goals Section */}
            <div className="glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '1.25rem' }}>Active Carbon Budgets</h3>
                <button className="btn-primary" onClick={() => setIsGoalModalOpen(true)} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  <Plus size={16} />
                  <span>Configure Goal</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {goals.filter(g => g.status === 'ACTIVE').length === 0 ? (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '30px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    No active reduction budgets. Keep your footprint in check by creating a new reduction target.
                  </div>
                ) : (
                  goals.filter(g => g.status === 'ACTIVE').map(goal => (
                    <div key={goal.id} className="goal-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '1rem', fontWeight: '700', textTransform: 'capitalize' }}>
                          {goal.targetCategory === 'OVERALL' ? 'Overall footprint limit' : `${goal.targetCategory.toLowerCase()} reduction`}
                        </span>
                        <span className="cat-badge" style={{ background: 'rgba(0, 240, 255, 0.08)', color: 'var(--color-cyan)' }}>
                          -{goal.targetReductionPercentage}% Target
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '14px' }}>
                        <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: goal.currentValue > goal.targetValue ? 'var(--color-rose)' : 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>
                          {goal.currentValue}
                        </span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginLeft: '6px' }}>
                          / {goal.targetValue} kg COâ‚‚e budget limit
                        </span>
                      </div>

                      <div className="progress-container" style={{ marginBottom: '14px' }}>
                        <div
                          className={`progress-fill ${goal.currentValue > goal.targetValue ? 'rose' : (goal.progressPercentage >= 80 ? 'blue' : 'green')}`}
                          style={{ width: `${Math.min(100, goal.progressPercentage)}%` }}
                        />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                        <span>Logged {Math.round(goal.progressPercentage)}% of budget</span>
                        <span>{goal.endDate} deadline</span>
                      </div>

                      <button
                        className="btn-secondary"
                        onClick={() => handleDeleteGoal(goal.id)}
                        style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px', borderColor: 'rgba(255, 0, 127, 0.2)', color: 'var(--color-pink)' }}
                      >
                        <Trash2 size={12} />
                        <span>Cancel Goal</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Historical Goals Section */}
            <div className="glass-panel">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Milestone History</h3>
              {goals.filter(g => g.status !== 'ACTIVE').length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No historical carbon goals recorded yet. Completed goals will appear here.
                </div>
              ) : (
                <div className="custom-table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Target Reduction</th>
                        <th>Goal Period</th>
                        <th>Target Limit</th>
                        <th>Actual Footprint</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {goals.filter(g => g.status !== 'ACTIVE').map(goal => (
                        <tr key={goal.id}>
                          <td style={{ fontWeight: '700' }}>{goal.targetCategory}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>-{goal.targetReductionPercentage}%</td>
                          <td>{goal.startDate} to {goal.endDate}</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{goal.targetValue} kg</td>
                          <td style={{ fontFamily: 'var(--font-mono)' }}>{goal.currentValue} kg</td>
                          <td>
                            <span className="cat-badge" style={{
                              background: goal.status === 'COMPLETED' ? 'rgba(57, 255, 20, 0.15)' : 'rgba(255, 0, 127, 0.15)',
                              color: goal.status === 'COMPLETED' ? 'var(--color-green)' : 'var(--color-pink)'
                            }}>
                              {goal.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- VIEW: LEADERBOARD --- */}
        {activeTab === 'leaderboard' && (() => {
          // Helpers defined outside JSX to avoid hook violations
          const lbTop3 = globalLeaderboard.slice(0, 3);
          const lbRest = globalLeaderboard.slice(3);
          const lbDisplayTop3 = lbScope === 'global' ? lbTop3 : orgLeaderboard.slice(0, 3);
          const lbDisplayList = lbScope === 'global' ? lbRest : orgLeaderboard.slice(3);

          const lbGetGender = (userId) => {
            const hash = [...String(userId)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
            return ['male', 'female', 'neutral'][hash % 3];
          };

          const lbGetSparklinePoints = (seed, width = 120, height = 25) => {
            const pts = [];
            let y = height / 2;
            for (let i = 0; i < 8; i++) {
              y += ((((seed * (i + 3)) % 7) - 3) * height * 0.12);
              y = Math.max(3, Math.min(height - 3, y));
              pts.push({ x: (i / 7) * width, y });
            }
            return pts.map(p => `${p.x},${p.y}`).join(' ');
          };

          const lbGetTrend = (userId) => {
            const v = [...String(userId)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
            if (v === 0) return { label: 'â¬‡ -2', cls: 'down' };
            if (v === 1) return { label: 'NEW', cls: 'new' };
            if (v === 2) return { label: 'â¬† +1', cls: 'up' };
            if (v === 3) return { label: 'â¬† +3', cls: 'up' };
            return { label: 'â¬‡ -1', cls: 'down' };
          };

          const lbAiComment = (() => {
            const myEntry = globalLeaderboard.find(r => r.username === user?.username);
            if (!myEntry) return 'ðŸŒ Leaderboard is live! See how the eco community is performing this month.';
            const rank = myEntry.rank;
            const total = globalLeaderboard.length;
            if (rank === 1) return `ðŸ† Incredible! ${myEntry.username}, you're the #1 Carbon Champion this month with just ${myEntry.totalCo2e} kg COâ‚‚!`;
            if (rank <= 3) return `ðŸ¥‡ Amazing work! You're in the Top 3 eco leaders this month at Rank #${rank}. Keep it up!`;
            if (rank <= 10) {
              const above = globalLeaderboard[rank - 2];
              const diff = above ? (myEntry.totalCo2e - above.totalCo2e).toFixed(1) : '?';
              return `ðŸ“ˆ You're at Rank #${rank}. Just ${diff} kg COâ‚‚ separates you from Rank #${rank - 1}. Log more sustainable activities!`;
            }
            const topUser = lbTop3[0];
            return `ðŸŒ± You're at Rank #${rank} of ${total}. ${topUser?.username || 'The leader'} is leading with ${topUser?.totalCo2e} kg COâ‚‚. Every sustainable choice counts!`;
          })();

          return (
            <div className="leaderboard-page-wrapper fade-in">
              {/* Cinematic overlay */}
              {cinematicActive && (
                <LeaderboardCinematic onComplete={() => {
                  setCinematicActive(false);
                  sessionStorage.setItem('leaderboard_intro_played', '1');
                }} />
              )}

              {/* Page Header */}
              <div className="leaderboard-header-bar">
                <div className="leaderboard-title-group">
                  <Trophy size={28} color="#ffd700" />
                  <h2>Community Eco Leaderboard</h2>
                </div>
                <button className="replay-intro-btn" onClick={() => setCinematicActive(true)}>
                  <Sparkles size={14} /> Replay Intro
                </button>
              </div>

              {/* AI Commentary Bar */}
              <div className="ai-commentary-bar">
                <Sparkles size={20} color="var(--color-cyan)" style={{ flexShrink: 0 }} />
                <p className="ai-commentary-text">{lbAiComment}</p>
              </div>

              {/* Scope Tabs */}
              <div className="leaderboard-tabs">
                <button className={`lb-tab ${lbScope === 'global' ? 'active' : ''}`} onClick={() => setLbScope('global')}>
                  ðŸŒ Global Rankings
                </button>
                {user?.organizationName && (
                  <button className={`lb-tab ${lbScope === 'org' ? 'active' : ''}`} onClick={() => setLbScope('org')}>
                    ðŸ¢ {user.organizationName}
                  </button>
                )}
              </div>

              {/* Champions Podium */}
              {lbDisplayTop3.length > 0 && (
                <div className="champions-podium-wrapper glass-panel">
                  <div style={{ textAlign: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                      ðŸ† Top 3 Champions
                    </span>
                  </div>
                  <div className="champions-podium-container">
                    {[
                      lbDisplayTop3[1] ? { ...lbDisplayTop3[1], podiumRank: 2 } : null,
                      lbDisplayTop3[0] ? { ...lbDisplayTop3[0], podiumRank: 1 } : null,
                      lbDisplayTop3[2] ? { ...lbDisplayTop3[2], podiumRank: 3 } : null,
                    ].filter(Boolean).map((row) => {
                      const gender = row.userId === user?.id ? userGender : lbGetGender(row.userId);
                      const crownLabel = row.podiumRank === 1 ? 'ðŸ‘‘' : row.podiumRank === 2 ? 'ðŸ¥ˆ' : 'ðŸ¥‰';
                      return (
                        <div key={row.userId} className={`podium-column rank-${row.podiumRank}`}>
                          <div className="podium-spotlight" />
                          <div className="podium-avatar-stage">
                            <span className="podium-crown-label">{crownLabel}</span>
                            <AnimatedAvatar gender={gender} rank={row.podiumRank} />
                            <div className="podium-user-name">
                              {row.username}
                              {row.username === user?.username && (
                                <span style={{ fontSize: '0.65rem', color: 'var(--color-green)', marginLeft: '4px' }}>(You)</span>
                              )}
                            </div>
                            <div className="podium-co2-tag">{row.totalCo2e} kg COâ‚‚</div>
                            {row.badges?.length > 0 && (
                              <div className="podium-badges">
                                {row.badges.slice(0, 3).map((b, idx) => (
                                  <span key={idx} title={b}>{getBadgeEmoji(b)}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="podium-block">#{row.podiumRank}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Premium Cards for ranks 4+ */}
              {lbDisplayList.length > 0 && (
                <div className="premium-cards-list">
                  {lbDisplayList.map((row) => {
                    const gender = row.userId === user?.id ? userGender : lbGetGender(row.userId);
                    const trend = lbGetTrend(row.userId);
                    const sparkPts = lbGetSparklinePoints(row.userId);
                    const isMe = row.username === user?.username;
                    const above = globalLeaderboard[row.rank - 2];
                    const gapToNext = above ? (row.totalCo2e - above.totalCo2e).toFixed(1) : null;
                    const progressPct = above ? Math.max(5, Math.min(95, 100 - ((row.totalCo2e - above.totalCo2e) / (row.totalCo2e + 1)) * 80)) : 80;

                    return (
                      <div key={row.userId} className={`premium-user-card ${isMe ? 'current-user' : ''}`}>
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
                              {isMe && <span style={{ fontSize: '0.7rem', color: 'var(--color-cyan)', background: 'rgba(0,240,255,0.1)', padding: '1px 6px', borderRadius: '8px' }}>You</span>}
                            </div>
                            <div className="card-org-name">{row.organizationName}</div>
                            {row.badges?.length > 0 && (
                              <div style={{ display: 'flex', gap: '3px', fontSize: '0.85rem', marginTop: '2px' }}>
                                {row.badges.slice(0, 4).map((b, idx) => (
                                  <span key={idx} title={b}>{getBadgeEmoji(b)}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="card-stats-section">
                          <div className="stat-item">
                            <span className="label">COâ‚‚ This Month</span>
                            <span className="val co2-val">{row.totalCo2e} kg</span>
                          </div>
                          <div className="stat-item">
                            <span className="label">Est. Trees Saved</span>
                            <span className="val trees-val">~{Math.max(0, Math.round((100 - row.totalCo2e) / 21))} ðŸŒ³</span>
                          </div>
                        </div>

                        <div className="card-right-section">
                          <svg className="card-sparkline-box" viewBox="0 0 120 25" preserveAspectRatio="none">
                            <defs>
                              <linearGradient id={`sg-${row.userId}`} x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="var(--color-cyan)" stopOpacity="0.2" />
                                <stop offset="100%" stopColor="var(--color-cyan)" stopOpacity="0.8" />
                              </linearGradient>
                            </defs>
                            <polyline
                              points={sparkPts}
                              fill="none"
                              stroke={`url(#sg-${row.userId})`}
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          {gapToNext && (
                            <div className="card-progress-box">
                              <div className="card-progress-text">
                                <span>Next rank gap</span>
                                <span style={{ color: 'var(--color-cyan)' }}>{gapToNext} kg</span>
                              </div>
                              <div className="progress-container">
                                <div className="progress-fill blue" style={{ width: `${progressPct}%` }} />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}


        {/* --- VIEW: CORPORATE ANALYTICS --- */}
        {activeTab === 'corporate' && orgSummary && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            {/* KPI Corporate row */}
            <div className="metrics-row">
              <div className="metric-card">
                <span className="title">Organization Name</span>
                <span className="value" style={{ fontSize: '1.5rem', padding: '4px 0' }}>{orgSummary.orgName}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Corporate reporting dashboard</span>
              </div>

              <div className="metric-card">
                <span className="title">Invite Code</span>
                <span className="value" style={{ color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>{orgSummary.inviteCode}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Share code to onboard employees</span>
              </div>

              <div className="metric-card">
                <span className="title">Active Members</span>
                <span className="value" style={{ fontFamily: 'var(--font-mono)' }}>{orgSummary.memberCount}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Employees tracking carbon logs</span>
              </div>

              <div className="metric-card">
                <span className="title">Company Total</span>
                <span className="value" style={{ fontFamily: 'var(--font-mono)' }}>{orgSummary.totalCo2e} kg</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>COâ‚‚e aggregate this month</span>
              </div>
            </div>

            <div className="charts-grid">
              <div className="glass-panel" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '20px' }}>Company Emissions by Category</h3>
                <div style={{ flex: 1, minHeight: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={orgSummary.categoryBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="category" stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-display)' }} />
                      <YAxis stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-mono)' }} />
                      <Tooltip formatter={(value) => `${value} kg CO2e`} />
                      <Bar dataKey="amount" fill="var(--color-cyan)" radius={[4, 4, 0, 0]}>
                        {orgSummary.categoryBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category] || '#ccc'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-panel">
                <h3 style={{ fontSize: '1.15rem', marginBottom: '20px' }}>Employee Footprint Leaderboard</h3>
                <div className="custom-table-container" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Employee</th>
                        <th>Month Emissions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orgSummary.employeeFootprints.map((emp) => (
                        <tr key={emp.userId}>
                          <td style={{ fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>#{emp.rank}</td>
                          <td>{emp.username}</td>
                          <td style={{ color: 'var(--color-pink)', fontWeight: '700', fontFamily: 'var(--font-mono)' }}>{emp.totalCo2e} kg</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW: 3D BADGES GALLERY --- */}
        {activeTab === 'badges' && (
          <div className="fade-in">
            <div style={{ marginBottom: '24px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '800px', lineHeight: '1.6' }}>
                Discover all the achievements you can unlock on CarbonTrack. Complete eco-friendly actions and climb the leaderboard to collect these rare 3D badges! Hover over a badge to see how to earn it.
              </p>
            </div>

            <div className="badges-gallery-grid">
              {[...BADGE_DEFINITIONS].map(badge => {
                const isUnlocked = summary.earnedBadges.includes(badge.name) || 
                  (badge.name === 'Earth Savior' && summary.benchmarking?.userRank === 1) ||
                  (badge.name === 'Climate Guardian' && summary.benchmarking?.userRank === 2) ||
                  (badge.name === 'Eco Warrior' && summary.benchmarking?.userRank === 3);
                return { ...badge, isUnlocked };
              })
              .sort((a, b) => {
                if (a.isUnlocked && !b.isUnlocked) return -1;
                if (!a.isUnlocked && b.isUnlocked) return 1;
                return 0;
              })
              .map(badge => {
                const { isUnlocked } = badge;
                return (
                  <div key={badge.id} className={`badge-3d-scene ${!isUnlocked ? 'badge-locked' : ''}`}>
                    <div className="badge-3d-object">
                      <div className="badge-face badge-front" style={{ '--badge-gradient': badge.gradient, '--badge-glow': badge.glow }}>
                        <div className="badge-icon-wrapper" style={{ '--badge-gradient': badge.gradient, '--badge-glow': badge.glow }}>
                          {badge.icon}
                        </div>
                        <h4 style={{ fontSize: '1.3rem', color: '#fff', margin: '0 0 10px 0', textShadow: '0 2px 4px rgba(0,0,0,0.5)', fontFamily: 'var(--font-display)' }}>{badge.name}</h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.4', margin: '0 0 12px 0', padding: '0 10px' }}>
                          {badge.description}
                        </p>
                        {!isUnlocked && (
                          <span style={{ background: 'rgba(255,255,255,0.06)', padding: '4px 12px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: 'auto', fontFamily: 'var(--font-display)' }}>
                            Locked
                          </span>
                        )}
                        {isUnlocked && (
                          <span style={{ background: 'rgba(0, 240, 255, 0.12)', border: '1px solid rgba(0, 240, 255, 0.3)', padding: '4px 12px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--color-cyan)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: 'auto', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                            Unlocked
                          </span>
                        )}
                      </div>
                      <div className="badge-face badge-back" style={{ '--badge-gradient': badge.gradient }}>
                        <h4 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '16px', fontFamily: 'var(--font-display)' }}>{badge.name}</h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', margin: '0 0 20px 0' }}>
                          {badge.description}
                        </p>
                        <div style={{ fontSize: '3rem', opacity: 0.2 }}>
                          {badge.icon}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- VIEW: ECO HUB (LIVING HOLOGRAPHIC CARBON FOREST) --- */}
        {activeTab === 'ecohub' && (() => {
          const totalFootprint = summary.totalCo2e || 145.6;
          const totalTreesNeeded = Math.ceil(totalFootprint / 22) || 7;
          
          // Determine Dynamic Weather based on total emissions
          let weatherType = 'sunny';
          let weatherLabel = 'â˜€ï¸ Clear & Sunny (Low Emissions)';
          if (totalFootprint > 300) {
            weatherType = 'smog';
            weatherLabel = 'ðŸŒ«ï¸ High Emissions - Smog Haze Overlay';
          } else if (totalFootprint > 150) {
            weatherType = 'cloudy';
            weatherLabel = 'â›… Medium Emissions - Overcast Cloudiness';
          } else if (totalFootprint < 80) {
            weatherType = 'rainbow';
            weatherLabel = 'ðŸŒˆ Excellent Sustainability - Rainbow & Vibrant Aura';
          }

          const distVal = parseFloat(travelDistance) || 0;
          const commuteChartData = [
            { mode: 'Petrol Car', co2: Math.round(distVal * 0.18 * 10) / 10, fill: '#ff3366' },
            { mode: 'Diesel Car', co2: Math.round(distVal * 0.17 * 10) / 10, fill: '#ffc800' },
            { mode: 'Short Flight', co2: Math.round(distVal * 0.15 * 10) / 10, fill: '#ff007f' },
            { mode: 'Electric Car', co2: Math.round(distVal * 0.05 * 10) / 10, fill: '#39ff14' },
            { mode: 'Train / Bus', co2: Math.round(distVal * 0.03 * 10) / 10, fill: '#00f0ff' }
          ];

          const petrolCarCo2 = distVal * 0.18;
          const trainCo2 = distVal * 0.03;
          const savings = Math.max(0, petrolCarCo2 - trainCo2);
          const treesEquivalent = savings / 22;

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="fade-in">
              {/* Forest Analytics & Health Dashboard */}
              <div className="metrics-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                <div className="metric-card">
                  <span className="title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Activity size={16} color="var(--color-green)" /> Forest Health</span>
                  <span className="value" style={{ color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>94%</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Vibrant ecosystem & active leaf canopy</span>
                </div>

                <div className="metric-card">
                  <span className="title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Globe size={16} color="var(--color-cyan)" /> Carbon Absorption</span>
                  <span className="value" style={{ fontFamily: 'var(--font-mono)' }}>{totalFootprint.toFixed(1)} <span style={{ fontSize: '0.9rem' }}>kg COâ‚‚</span></span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>annual offset target required</span>
                </div>

                <div className="metric-card">
                  <span className="title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Sparkles size={16} color="var(--color-pink)" /> Biodiversity Score</span>
                  <span className="value" style={{ color: 'var(--color-pink)', fontFamily: 'var(--font-mono)' }}>88 <span style={{ fontSize: '0.9rem' }}>/ 100</span></span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Butterflies, birds & flora unlocked</span>
                </div>

                <div className="metric-card">
                  <span className="title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Droplets size={16} color="var(--color-amber)" /> Oxygen Generated</span>
                  <span className="value" style={{ color: 'var(--color-amber)', fontFamily: 'var(--font-mono)' }}>{Math.round(totalTreesNeeded * 118)} <span style={{ fontSize: '0.9rem' }}>kg Oâ‚‚</span></span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>annual atmospheric oxygen production</span>
                </div>
              </div>

              {/* Day / Night Lighting & Weather Status Banner */}
              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', padding: '16px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>Day / Night Cycle:</span>
                  <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <button onClick={() => setForestTimeOfDay('morning')} style={{ background: forestTimeOfDay === 'morning' ? 'var(--color-cyan)' : 'transparent', color: forestTimeOfDay === 'morning' ? '#000' : 'var(--text-secondary)', border: 'none', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sunrise size={14} /> Morning
                    </button>
                    <button onClick={() => setForestTimeOfDay('afternoon')} style={{ background: forestTimeOfDay === 'afternoon' ? 'var(--color-cyan)' : 'transparent', color: forestTimeOfDay === 'afternoon' ? '#000' : 'var(--text-secondary)', border: 'none', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sun size={14} /> Afternoon
                    </button>
                    <button onClick={() => setForestTimeOfDay('sunset')} style={{ background: forestTimeOfDay === 'sunset' ? 'var(--color-cyan)' : 'transparent', color: forestTimeOfDay === 'sunset' ? '#000' : 'var(--text-secondary)', border: 'none', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'cloudy' ? '600' : '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sunset size={14} /> Sunset
                    </button>
                    <button onClick={() => setForestTimeOfDay('night')} style={{ background: forestTimeOfDay === 'night' ? 'var(--color-cyan)' : 'transparent', color: forestTimeOfDay === 'night' ? '#000' : 'var(--text-secondary)', border: 'none', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Moon size={14} /> Night
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0, 240, 255, 0.08)', padding: '6px 14px', borderRadius: '20px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
                  <CloudSun size={18} color="var(--color-cyan)" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}>Weather: {weatherLabel}</span>
                </div>
              </div>

              {/* LIVING HOLOGRAPHIC CARBON FOREST ARENA */}
              <div className={`living-forest-container time-${forestTimeOfDay}`}>
                {/* Weather Overlay */}
                <div className={`weather-overlay weather-${weatherType}`} />

                {/* Floating CO2 particles */}
                {Array.from({ length: 12 }).map((_, pIdx) => (
                  <div
                    key={`particle-${pIdx}`}
                    className="co2-particle"
                    style={{
                      left: `${(pIdx * 8 + 6) % 92}%`,
                      top: `${60 + (pIdx % 4) * 10}%`,
                      animationDelay: `${pIdx * 0.35}s`
                    }}
                  />
                ))}

                {/* Flying Fauna */}
                <div className="fauna-butterfly" style={{ top: '25%', left: '20%' }}>ðŸ¦‹</div>
                <div className="fauna-butterfly" style={{ top: '40%', right: '25%', animationDelay: '2s' }}>ðŸ¦‹</div>
                <div className="fauna-bird" style={{ top: '15%' }}>ðŸ¦</div>
                <div className="fauna-bird" style={{ top: '22%', animationDelay: '4s' }}>ðŸ¦</div>

                {/* Forest Header Bar */}
                <div style={{ position: 'relative', zIndex: 10, padding: '24px 30px 10px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.4rem', color: '#ffffff', margin: '0 0 6px 0', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span>Living Holographic Carbon Forest</span>
                      <span style={{ background: 'rgba(57, 255, 20, 0.2)', border: '1px solid #39ff14', color: '#39ff14', padding: '2px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800 }}>LIVE ECOSYSTEM</span>
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
                      Trees grow dynamically based on your carbon reduction progress. Click any tree to inspect its offset metrics!
                    </p>
                  </div>
                </div>

                {/* Interactive Living Trees Grid */}
                <div className="living-forest-grid">
                  {Array.from({ length: Math.max(12, totalTreesNeeded) }).map((_, idx) => {
                    // Calculate tree growth stage based on carbon progress
                    const treeOffsetVal = (idx + 1) * 22;
                    let stage = 'seed';
                    let stageEmoji = 'ðŸŒ±';
                    let stageName = 'Seed';

                    if (totalFootprint >= treeOffsetVal) {
                      stage = 'mature';
                      stageEmoji = 'ðŸŒ²';
                      stageName = 'Mature Tree';
                    } else if (totalFootprint >= treeOffsetVal - 10) {
                      stage = 'young';
                      stageEmoji = 'ðŸŒ³';
                      stageName = 'Young Tree';
                    } else if (totalFootprint >= treeOffsetVal - 18) {
                      stage = 'sapling';
                      stageEmoji = 'ðŸŒ¿';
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
                      growthPct: Math.min(100, Math.round((totalFootprint / treeOffsetVal) * 100)),
                      netZeroContrib: ((1 / totalTreesNeeded) * 100).toFixed(1)
                    };

                    return (
                      <div
                        key={idx}
                        className="tree-card-node"
                        onClick={() => setSelectedTree(treeData)}
                      >
                        <div className="tree-emoji-icon">{stageEmoji}</div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-display)' }}>
                          Node #{idx + 1}
                        </span>
                        <span className={`stage-badge stage-${stage}`}>{stageName}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TREE DETAILS MODAL OVERLAY */}
              {selectedTree && (
                <div className="modal-overlay" onClick={() => setSelectedTree(null)}>
                  <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', padding: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '2.5rem' }}>{selectedTree.stageEmoji}</span>
                        <div>
                          <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{selectedTree.name}</h3>
                          <span className={`stage-badge stage-${selectedTree.stage}`}>{selectedTree.stageName}</span>
                        </div>
                      </div>
                      <button onClick={() => setSelectedTree(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <X size={20} />
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>COâ‚‚ Absorbed</span>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>{selectedTree.co2Absorbed} kg</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Current Health</span>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)' }}>{selectedTree.health}</div>
                      </div>
                    </div>

                    <div style={{ marginBottom: '18px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-secondary)' }}>
                        <span>Growth Percentage</span>
                        <span>{selectedTree.growthPct}%</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill green" style={{ width: `${selectedTree.growthPct}%` }} />
                      </div>
                    </div>

                    <div style={{ background: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '10px', padding: '12px 16px', fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
                      <strong>Net-Zero Contribution:</strong> This node represents <strong>{selectedTree.netZeroContrib}%</strong> of your annual atmospheric carbon offset target!
                    </div>
                  </div>
                </div>
              )}

              {/* AI Eco Guide & Carbon Growth Prediction Section */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {/* AI Eco Guide */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                    <Bot size={20} color="var(--color-cyan)" />
                    <span>AI Eco Guide Observations</span>
                  </h3>
                  <div style={{ background: 'rgba(0, 240, 255, 0.04)', border: '1px solid rgba(0, 240, 255, 0.15)', borderRadius: '10px', padding: '14px', fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: '1.55' }}>
                    "Your recent transport improvements helped <strong>Tree Node #4</strong> reach <strong>Mature Canopy</strong> stage this month! Cut another <strong>15 kg COâ‚‚</strong> to unlock 2 more trees!"
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <span>Forest Carbon Neutrality:</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--color-green)' }}>84% Complete</span>
                  </div>
                </div>

                {/* Carbon Growth Prediction */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                    <TrendingUp size={20} color="var(--color-amber)" />
                    <span>Projected Forest Expansion</span>
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', background: 'rgba(255, 200, 0, 0.05)', border: '1px solid rgba(255, 200, 0, 0.18)', borderRadius: '10px', padding: '14px' }}>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Current Status</span>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{totalTreesNeeded} Trees</div>
                    </div>
                    <ChevronRight size={20} color="var(--color-amber)" />
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-amber)', fontWeight: 600 }}>If -20kg Saved</span>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>{totalTreesNeeded + 3} Trees</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Environmental Impact Conversions */}
              <div className="glass-panel">
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={22} color="var(--color-pink)" />
                  <span>Real-World Environmental Equivalents</span>
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                    <span style={{ fontSize: '2rem', display: 'block', marginBottom: '6px' }}>ðŸŒ³</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-green)', fontFamily: 'var(--font-mono)' }}>{Math.round(totalFootprint / 15)} Trees</span>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Planting equivalent trees grown for 10 years</p>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                    <span style={{ fontSize: '2rem', display: 'block', marginBottom: '6px' }}>ðŸš—</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)' }}>{Math.round(totalFootprint * 4.2)} km</span>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Petrol driving distance avoided</p>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                    <span style={{ fontSize: '2rem', display: 'block', marginBottom: '6px' }}>ðŸ’¡</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-amber)', fontFamily: 'var(--font-mono)' }}>{Math.round(totalFootprint / 2.5)} Days</span>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Home power electricity consumption</p>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                    <span style={{ fontSize: '2rem', display: 'block', marginBottom: '6px' }}>âœˆï¸</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-pink)', fontFamily: 'var(--font-mono)' }}>{(totalFootprint / 150).toFixed(1)} Flights</span>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Short-haul regional flight trips</p>
                  </div>
                </div>
              </div>

              {/* Travel & Commute Planner Panel */}
              <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '560px', maxWidth: '960px', width: '100%', margin: '0 auto' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Car size={22} color="var(--color-cyan)" />
                  <span>Commute Telemetry Planner</span>
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '24px' }}>
                  Simulate planned trip distances and analyze transportation modes side-by-side to find the greenest way to travel.
                </p>

                {/* Distance controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', background: 'rgba(255,255,255,0.02)', padding: '14px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontFamily: 'var(--font-display)' }}>Distance (Kilometers)</label>
                    <input
                      type="range"
                      min="5"
                      max="2000"
                      step="5"
                      value={travelDistance}
                      onChange={(e) => setTravelDistance(e.target.value)}
                      style={{ width: '100%', accentColor: 'var(--color-cyan)', cursor: 'pointer' }}
                    />
                  </div>
                  <div style={{ width: '110px' }}>
                    <input
                      className="input-field"
                      type="number"
                      min="1"
                      max="10000"
                      value={travelDistance}
                      onChange={(e) => setTravelDistance(e.target.value)}
                      style={{ margin: 0, padding: '8px 10px', textAlign: 'center', fontSize: '1.05rem', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>

                {/* Side-by-side Chart */}
                <div style={{ flex: 1, minHeight: 0 }}>
                  <ResponsiveContainer width="100%" height="95%">
                    <BarChart data={commuteChartData} layout="vertical" margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                      <XAxis type="number" stroke="var(--text-secondary)" fontSize={11} style={{ fontFamily: 'var(--font-mono)' }} label={{ value: 'kg COâ‚‚e', position: 'insideBottom', offset: -5, fill: 'var(--text-secondary)', fontSize: 10 }} />
                      <YAxis dataKey="mode" type="category" stroke="var(--text-secondary)" fontSize={11} width={95} style={{ fontFamily: 'var(--font-display)' }} />
                      <Tooltip formatter={(value) => `${value} kg COâ‚‚e`} contentStyle={{ background: 'rgba(6, 7, 20, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(10px)' }} />
                      <Bar dataKey="co2" radius={[0, 4, 4, 0]} barSize={14}>
                        {commuteChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Highlights Box */}
                <div style={{ background: 'rgba(0, 240, 212, 0.04)', border: '1px solid rgba(0, 240, 212, 0.15)', borderRadius: '10px', padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '16px' }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 'bold', color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}>Simulated Commute Impact:</span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                    Choosing <strong>Train / Bus</strong> instead of driving a <strong>Petrol Car</strong> for this distance avoids <strong>{savings.toFixed(1)} kg COâ‚‚e</strong>.
                    This saves carbon equivalent to growing <strong>{treesEquivalent.toFixed(2)} trees</strong> for a full year!
                  </p>
                </div>
              </div>
            </div>
          );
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

          const getBadgeText = (lvl) => {
            if (lvl === 'high') return 'ðŸ”´ High Emission';
            if (lvl === 'medium') return 'ðŸŸ¡ Medium Impact';
            if (lvl === 'low') return 'ðŸŸ¢ Low Impact';
            return 'âœ¨ Carbon Neutral';
          };

          const getCategoryScore = (cat, amt) => {
            if (amt <= 0) return 100;
            const maxVal = cat === 'FOOD' ? 150 : cat === 'TRANSPORT' ? 200 : cat === 'ELECTRICITY' ? 250 : 120;
            return Math.max(10, Math.min(99, Math.round(100 - (amt / maxVal) * 80)));
          };

          const foodScore = getCategoryScore('FOOD', foodAmount);
          const transScore = getCategoryScore('TRANSPORT', transportAmount);
          const elecScore = getCategoryScore('ELECTRICITY', electricityAmount);
          const shopScore = getCategoryScore('SHOPPING', shoppingAmount);

          return (
            <div className="chatbot-container fade-in">
              {/* Top Section: Redesigned Premium AI Insight Cards */}
              <div>
                <div className="insights-section-title">
                  <Sparkles size={22} color="var(--color-cyan)" />
                  <span>AI Sustainability Insight Cards</span>
                </div>

                <div className="insights-grid">
                  {/* Food Card */}
                  <div className={`insight-card ${foodLvl === 'high' ? 'high-food' : ''} ${foodLvl === 'excellent' ? 'excellent-status' : ''}`} style={{ '--card-accent-grad': 'linear-gradient(90deg, #84cc16, #10b981)' }}>
                    {renderCardParticles('FOOD', foodLvl)}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{ background: 'rgba(132, 204, 22, 0.12)', color: '#84cc16' }}>
                            <Utensils size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">Food & Diet</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Veg, Non-veg, Plant-based</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                          background: foodLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : foodLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                          color: foodLvl === 'high' ? 'var(--color-rose)' : foodLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-green)',
                          borderColor: foodLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : foodLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)'
                        }}>{getBadgeText(foodLvl)}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', margin: '10px 0', fontSize: '1.2rem' }}>
                        <span title="Vegetarian Meals">ðŸ¥—</span>
                        <span title="Plant-based Foods">ðŸŒ±</span>
                        <span title="Fresh Fruits">ðŸŽ</span>
                        <span title="Vegetables">ðŸ¥¦</span>
                        <span title="Chicken/Poultry">ðŸ—</span>
                        <span title="Fish">ðŸŸ</span>
                      </div>

                      <p className="insight-description">
                        Current: <strong>{foodAmount.toFixed(1)} kg COâ‚‚</strong>. {
                          foodLvl === 'high' ? 'Your diet has a high carbon footprint. Try cutting back red meat and reducing grocery waste.' :
                          foodLvl === 'medium' ? 'Your food emissions are moderate. Swapping a few meals for vegetarian options can save up to 15 kg COâ‚‚/mo.' :
                          'Excellent green diet! You choose low-carbon plant foods and healthy options.'
                        }
                      </p>
                    </div>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Sustainability Score</span>
                        <span style={{ fontWeight: 'bold', color: '#84cc16' }}>{foodScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill green" style={{ width: `${foodScore}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Transport Card */}
                  <div className={`insight-card ${transLvl === 'high' ? 'high-transport' : ''} ${transLvl === 'excellent' ? 'excellent-status' : ''}`} style={{ '--card-accent-grad': 'linear-gradient(90deg, #00f0ff, #3b82f6)' }}>
                    {renderCardParticles('TRANSPORT', transLvl)}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{ background: 'rgba(0, 240, 255, 0.12)', color: '#00f0ff' }}>
                            <Bike size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">Transport Commute</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Bus, Train, Metro, EV, Walk</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                          background: transLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : transLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                          color: transLvl === 'high' ? 'var(--color-rose)' : transLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-cyan)',
                          borderColor: transLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : transLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(0, 240, 255, 0.3)'
                        }}>{getBadgeText(transLvl)}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', margin: '10px 0', fontSize: '1.2rem' }}>
                        <span title="Bus">ðŸšŒ</span>
                        <span title="Train">ðŸš†</span>
                        <span title="Metro">ðŸš‡</span>
                        <span title="Bicycle">ðŸš²</span>
                        <span title="Walking">ðŸš¶</span>
                        <span title="EV">âš¡</span>
                      </div>

                      <p className="insight-description">
                        Current: <strong>{transportAmount.toFixed(1)} kg COâ‚‚</strong>. {
                          transLvl === 'high' ? 'High commute emissions! Prioritize public transit, bike, or walk short distances to lower footprint.' :
                          transLvl === 'medium' ? 'Moderate transport emissions. Swapping driving for public transit or an EV can save 22 kg COâ‚‚/mo.' :
                          'Fantastic! You rely on sustainable, active, or public transportation.'
                        }
                      </p>
                    </div>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Efficiency Index</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--color-cyan)' }}>{transScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill blue" style={{ width: `${transScore}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Electricity Card */}
                  <div className={`insight-card ${elecLvl === 'high' ? 'high-electricity' : ''} ${elecLvl === 'excellent' ? 'excellent-status' : ''}`} style={{ '--card-accent-grad': 'linear-gradient(90deg, #ff9f00, #ffc800)' }}>
                    {renderCardParticles('ELECTRICITY', elecLvl)}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{ background: 'rgba(255, 159, 0, 0.12)', color: '#ff9f00' }}>
                            <Lightbulb size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">Home Electricity</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Solar, LED, Smart Plugs</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                          background: elecLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : elecLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 159, 0, 0.15)',
                          color: elecLvl === 'high' ? 'var(--color-rose)' : elecLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-amber)',
                          borderColor: elecLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : elecLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 159, 0, 0.3)'
                        }}>{getBadgeText(elecLvl)}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', margin: '10px 0', fontSize: '1.2rem' }}>
                        <span title="Solar Panels">â˜€ï¸</span>
                        <span title="LED Bulbs">ðŸ’¡</span>
                        <span title="Wind Power">ðŸŒ€</span>
                        <span title="Smart Plugs">ðŸ”Œ</span>
                      </div>

                      <p className="insight-description">
                        Current: <strong>{electricityAmount.toFixed(1)} kg COâ‚‚</strong>. {
                          elecLvl === 'high' ? 'High home utility emissions. Switch off standby appliances and upgrade to smart LEDs.' :
                          elecLvl === 'medium' ? 'Moderate energy draw. Swapping to LED lighting and smart power strips can save 12 kg COâ‚‚/mo.' :
                          'Excellent home energy efficiency! Your electric footprint is highly optimized.'
                        }
                      </p>
                    </div>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Energy Rating</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--color-amber)' }}>{elecScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill yellow" style={{ width: `${elecScore}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Shopping Card */}
                  <div className={`insight-card ${shopLvl === 'high' ? 'high-shopping' : ''} ${shopLvl === 'excellent' ? 'excellent-status' : ''}`} style={{ '--card-accent-grad': 'linear-gradient(90deg, #ff007f, #ec4899)' }}>
                    {renderCardParticles('SHOPPING', shopLvl)}
                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div className="insight-header">
                        <div className="insight-title-group">
                          <div className="insight-icon-box" style={{ background: 'rgba(255, 0, 127, 0.12)', color: '#ff007f' }}>
                            <ShoppingBasket size={20} />
                          </div>
                          <div>
                            <span className="insight-card-title">Eco Shopping</span>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Reusable, Recycled, Local</div>
                          </div>
                        </div>
                        <span className="saving-badge" style={{
                          background: shopLvl === 'high' ? 'rgba(239, 68, 68, 0.15)' : shopLvl === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 0, 127, 0.15)',
                          color: shopLvl === 'high' ? 'var(--color-rose)' : shopLvl === 'medium' ? 'var(--color-amber)' : 'var(--color-pink)',
                          borderColor: shopLvl === 'high' ? 'rgba(239, 68, 68, 0.3)' : shopLvl === 'medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 0, 127, 0.3)'
                        }}>{getBadgeText(shopLvl)}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', margin: '10px 0', fontSize: '1.2rem' }}>
                        <span title="Reusable Bags">ðŸ›ï¸</span>
                        <span title="Sustainable Clothing">ðŸ‘•</span>
                        <span title="Recycled Goods">â™»ï¸</span>
                        <span title="Eco Shopping">ðŸŒ±</span>
                      </div>

                      <p className="insight-description">
                        Current: <strong>{shoppingAmount.toFixed(1)} kg COâ‚‚</strong>. {
                          shopLvl === 'high' ? 'High consumption emissions! Transition to second-hand clothing, local items, and low waste.' :
                          shopLvl === 'medium' ? 'Moderate shopping emissions. Purchasing recycled and conscious brands can save 10 kg COâ‚‚/mo.' :
                          'Conscious retail choices! You choose reusable, organic, and recycled products.'
                        }
                      </p>
                    </div>

                    <div style={{ position: 'relative', zIndex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>Eco-Retail Index</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--color-pink)' }}>{shopScore} / 100</span>
                      </div>
                      <div className="progress-container">
                        <div className="progress-fill rose" style={{ width: `${shopScore}%` }} />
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
                      <h3 style={{ fontSize: '1.05rem', margin: 0, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontWeight: 700 }}>CarbonTrack Conversational AI</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-green)' }}></span>
                        Live Database Sync Active
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => {
                        setChatMessages([
                          {
                            sender: 'bot',
                            text: "ðŸ‘‹ **New Chat Started!** How can I assist you with your carbon footprint today?",
                            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          }
                        ]);
                      }}
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                      title="Clear Conversation"
                    >
                      <RotateCcw size={14} /> Clear Chat
                    </button>
                  </div>
                </div>

                {/* Chat Messages Container */}
                <div className="chat-messages">
                  {chatMessages.filter(m => m.sender === 'user').length === 0 && (
                    <div className="chat-idle-wrapper">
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
                            {Array.from({ length: 4 }).map((_, idx) => (
                              <span key={idx} className="particle excellent-leaf" style={{
                                left: `${15 + idx * 20}%`,
                                animationDelay: `${idx * 0.8}s`,
                                animationDuration: '3s',
                                width: '6px',
                                height: '6px',
                                bottom: '5px',
                                position: 'absolute'
                              }} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '12px', textAlign: 'center', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Sparkles size={14} className="trophy-shine" color="var(--color-cyan)" />
                        <span>CarbonTrack AI is waiting to chat... Ask a question below to begin!</span>
                      </div>
                    </div>
                  )}

                  {chatMessages.map((msg, index) => (
                    <div key={index} className={`chat-bubble ${msg.sender}`}>
                      {msg.sender === 'bot' && (
                        <div className="bot-avatar" style={{ width: '32px', height: '32px', flexShrink: 0 }}>
                          <Bot size={16} />
                        </div>
                      )}

                      <div className="bubble-content" style={{ position: 'relative' }}>
                        <FormattedText text={msg.text} />
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '4px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          <span>{msg.timestamp || 'Just now'}</span>
                          
                          {msg.sender === 'bot' && msg.text && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(msg.text);
                                setCopiedMsgIdx(index);
                                setTimeout(() => setCopiedMsgIdx(null), 1500);
                              }}
                              style={{ background: 'none', border: 'none', color: copiedMsgIdx === index ? 'var(--color-green)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}
                              title="Copy Response"
                            >
                              {copiedMsgIdx === index ? <Check size={12} /> : <Copy size={12} />}
                              {copiedMsgIdx === index ? 'Copied' : 'Copy'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="chat-bubble bot">
                      <div className="bot-avatar" style={{ width: '32px', height: '32px', flexShrink: 0 }}>
                        <Bot size={16} />
                      </div>
                      <div className="bubble-content" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 18px' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Analyzing carbon database records...</span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <span className="typing-dot"></span>
                          <span className="typing-dot"></span>
                          <span className="typing-dot"></span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Suggested Prompt Chips */}
                <div className="quick-prompts-container">
                  {[
                    "Why is my food emission high?",
                    "Explain my dashboard",
                    "Which category contributes the most?",
                    "Explain global warming",
                    "Suggest a weekly carbon reduction plan",
                    "How can I reduce transport emissions?",
                    "Compare me with the community",
                    "Generate a personalized monthly sustainability plan"
                  ].map((prompt, idx) => (
                    <button
                      key={idx}
                      className="quick-chip"
                      onClick={() => handleSendChatMessage(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* Chat Input Bar */}
                <form
                  className="chat-input-box"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChatMessage();
                  }}
                >
                  <input
                    type="text"
                    className="chat-input"
                    placeholder="Ask CarbonTrack AI anything (e.g. 'Explain global warming', 'Suggest a weekly plan')..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isTyping}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={!chatInput.trim() || isTyping}
                    style={{ padding: '10px 18px', borderRadius: '8px' }}
                  >
                    <Send size={16} />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>
          );
        })()}
      </div>

      {/* --- MODAL: LOG ACTIVITY --- */}
      {isLogModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Leaf color="var(--color-cyan)" size={22} />
                <span>Log Environmental Activity</span>
              </h3>
              <button onClick={() => setIsLogModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleLogSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Category</label>
                  <select
                    className="input-field"
                    value={logCat}
                    onChange={(e) => handleLogCatChange(e.target.value)}
                  >
                    <option value="TRANSPORT">Transport (Travel Commutes)</option>
                    <option value="ELECTRICITY">Electricity (Home Utilities)</option>
                    <option value="FOOD">Food (Dietary Intake)</option>
                    <option value="SHOPPING">Shopping (Product Spend)</option>
                  </select>
                </div>

                <div className="input-group">
                  <label>Activity Type</label>
                  <select
                    className="input-field"
                    value={logType}
                    onChange={(e) => setLogType(e.target.value)}
                  >
                    {Object.entries(EMISSION_COEFFICIENTS[logCat]).map(([key, val]) => (
                      <option key={key} value={key}>{val.name}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label>Quantity ({EMISSION_COEFFICIENTS[logCat][logType].unit})</label>
                  <input
                    className="input-field"
                    type="number"
                    step="0.001"
                    placeholder={`e.g. amount in ${EMISSION_COEFFICIENTS[logCat][logType].unit.toLowerCase()}`}
                    value={logQty}
                    onChange={(e) => setLogQty(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Log Date</label>
                  <input
                    className="input-field"
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    required
                  />
                </div>

                {/* Dynamic Real-Time Preview Card */}
                <div className="live-calc-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Zap size={18} color="var(--color-cyan)" />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Live Estimated Impact:</span>
                  </div>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)' }}>
                    {liveEstimatedCo2.toFixed(2)} kg COâ‚‚e
                  </span>
                </div>

                {logSuccessMsg && (
                  <div style={{ color: 'var(--color-green)', fontSize: '0.88rem', marginTop: '16px', textAlign: 'center', fontWeight: '500' }}>
                    {logSuccessMsg}
                  </div>
                )}
                {logErrorMsg && (
                  <div style={{ color: 'var(--color-pink)', fontSize: '0.88rem', marginTop: '16px', textAlign: 'center', fontWeight: '500' }}>
                    {logErrorMsg}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button className="btn-secondary" type="button" onClick={() => setIsLogModalOpen(false)}>Cancel</button>
                <button className="btn-primary" type="submit">Submit Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: CREATE GOAL --- */}
      {isGoalModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Trophy color="var(--color-amber)" size={22} />
                <span>Configure Reduction Goal</span>
              </h3>
              <button onClick={() => setIsGoalModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleGoalSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Target Category</label>
                  <select
                    className="input-field"
                    value={goalCat}
                    onChange={(e) => setGoalCat(e.target.value)}
                  >
                    <option value="OVERALL">Overall Footprint (Total COâ‚‚e)</option>
                    <option value="TRANSPORT">Transport Category</option>
                    <option value="ELECTRICITY">Electricity Category</option>
                    <option value="FOOD">Food Category</option>
                    <option value="SHOPPING">Shopping Category</option>
                  </select>
                </div>

                <div className="input-group">
                  <label>Target Reduction Percentage (%)</label>
                  <input
                    className="input-field"
                    type="number"
                    min="1"
                    max="100"
                    placeholder="e.g. 15 for 15% reduction"
                    value={goalReduction}
                    onChange={(e) => setGoalReduction(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Start Date</label>
                  <input
                    className="input-field"
                    type="date"
                    value={goalStart}
                    onChange={(e) => setGoalStart(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>End Date (Deadline)</label>
                  <input
                    className="input-field"
                    type="date"
                    value={goalEnd}
                    onChange={(e) => setGoalEnd(e.target.value)}
                    required
                  />
                </div>

                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4', background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.04)', marginTop: '10px' }}>
                  <strong>Evaluation rule:</strong> CarbonTrack evaluates your average footprint during the matching previous duration length to establish a baseline budget limit. You will succeed if your actual emissions stay below this limit at the deadline!
                </p>

                {goalSuccessMsg && (
                  <div style={{ color: 'var(--color-green)', fontSize: '0.88rem', marginTop: '16px', textAlign: 'center', fontWeight: '500' }}>
                    {goalSuccessMsg}
                  </div>
                )}
                {goalErrorMsg && (
                  <div style={{ color: 'var(--color-pink)', fontSize: '0.88rem', marginTop: '16px', textAlign: 'center', fontWeight: '500' }}>
                    {goalErrorMsg}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button className="btn-secondary" type="button" onClick={() => setIsGoalModalOpen(false)}>Cancel</button>
                <button className="btn-primary" type="submit">Establish Target</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: USER PROFILE --- */}
      {isProfileModalOpen && (
        <div className="modal-overlay" onClick={(e) => {
          if (e.target.className === 'modal-overlay') setIsProfileModalOpen(false);
        }} style={{ backdropFilter: 'blur(10px)' }}>
          <div className="modal-content" style={{ maxWidth: '420px', textAlign: 'center', padding: '40px 30px' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-20px', marginRight: '-10px' }}>
              <button onClick={() => setIsProfileModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#020208', fontWeight: 800, textTransform: 'uppercase', fontSize: '2.5rem', boxShadow: '0 0 20px rgba(0,240,255,0.6)', margin: '0 auto 20px auto' }}>
              {user?.username?.charAt(0) || 'U'}
            </div>
            
            <h2 style={{ margin: '0 0 5px 0', fontSize: '1.6rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{user?.username || 'User'}</h2>
            <p style={{ margin: '0 0 20px 0', color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px', fontFamily: 'var(--font-display)' }}>{user?.role || 'Member'}</p>
            
            {summary.benchmarking && summary.benchmarking.userRank && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px' }}>
                <div style={{ background: 'linear-gradient(135deg, rgba(255, 200, 0, 0.15), rgba(217, 119, 6, 0.05))', border: '1px solid rgba(255, 200, 0, 0.3)', padding: '8px 20px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 15px rgba(255, 200, 0, 0.1)' }}>
                  <Award size={18} color="var(--color-amber)" />
                  <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-amber)', fontFamily: 'var(--font-display)' }}>
                    Rank #{summary.benchmarking.userRank}
                  </span>
                </div>
              </div>
            )}
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '15px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Total Emissions</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-cyan)', fontFamily: 'var(--font-mono)' }}>{summary.totalCo2e.toFixed(1)} <span style={{fontSize: '0.8rem', fontWeight: 400}}>kg</span></div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '15px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '5px' }}>Active Streak</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-amber)', fontFamily: 'var(--font-mono)' }}>{summary.currentStreak || 0} <span style={{fontSize: '0.8rem', fontWeight: 400}}>Days</span> ðŸ”¥</div>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Earned Badges</span>
                <span style={{ background: 'rgba(255,0,127,0.2)', color: 'var(--color-pink)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>{summary.earnedBadges.length} Total</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {summary.earnedBadges.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '10px 0' }}>No badges earned yet. Keep logging!</div>
                ) : (
                  summary.earnedBadges.map((badge, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '10px 15px', borderRadius: '6px' }}>
                      <span style={{ fontSize: '1.5rem' }}>
                        {getBadgeEmoji(badge)}
                      </span>
                      <span style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-primary)' }}>{badge}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'center' }}>
              <button 
                onClick={() => setIsLightMode(!isLightMode)} 
                style={{ width: '100%', padding: '14px', borderRadius: '6px', border: '1px solid var(--border-card-active)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontWeight: 600, fontSize: '1rem', transition: 'var(--transition)', boxShadow: 'var(--shadow-sm)' }}
              >
                {isLightMode ? <Moon size={20} color="var(--color-pink)" /> : <Sun size={20} color="var(--color-amber)" />}
                {isLightMode ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Floating AI Chatbot Button (Visible on all pages when logged in) */}
      {token && (
        <div
          className="floating-chatbot-btn"
          onClick={() => {
            setIsChatbotUnlocked(true);
            setActiveTab('chatbot');
          }}
        >
          <Bot size={28} color="#ffffff" />
          <span className="tooltip">CarbonTrack AI</span>
        </div>
      )}
    </div>
  );
}

import { FC, useEffect, useRef } from "react";

export type BackgroundVariant = "auth" | "worldmap" | "weather" | "cinematic";

interface CinematicBackgroundProps {
  variant?: BackgroundVariant;
  weatherCondition?: string;
}

const normalizeWeather = (condition?: string): "clear" | "rain" | "thunder" | "snow" | "clouds" => {
  const c = (condition || "").toLowerCase();
  if (c.includes("thunder") || c.includes("storm")) return "thunder";
  if (c.includes("rain") || c.includes("drizzle")) return "rain";
  if (c.includes("snow") || c.includes("sleet")) return "snow";
  if (c.includes("cloud") || c.includes("mist") || c.includes("fog") || c.includes("haze")) return "clouds";
  return "clear";
};

const CinematicBackground: FC<CinematicBackgroundProps> = ({
  variant = "cinematic",
  weatherCondition,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const weatherMode = normalizeWeather(weatherCondition);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particles tailored per variant
    const count = variant === "weather" ? (weatherMode === "rain" || weatherMode === "thunder" ? 160 : 95) : 70;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 2 + 0.5, // depth factor for 3D parallax
      vx: (Math.random() - 0.5) * 0.6,
      vy: Math.random() * 1.5 + 0.5,
      size: Math.random() * 2.6 + 0.8,
      alpha: Math.random() * 0.6 + 0.2,
    }));

    let lightningAlpha = 0;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      if (variant === "weather") {
        if (weatherMode === "rain" || weatherMode === "thunder") {
          // 3D angled rain streaks
          ctx.lineCap = "round";
          for (const p of particles) {
            const speed = (10 + p.z * 7);
            p.x += 1.8 * p.z;
            p.y += speed;
            if (p.y > height) {
              p.y = -20;
              p.x = Math.random() * width;
            }
            if (p.x > width) p.x = 0;

            ctx.strokeStyle = `rgba(174, 214, 255, ${0.22 * p.z})`;
            ctx.lineWidth = p.z * 0.9;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + 4 * p.z, p.y + 18 * p.z);
            ctx.stroke();
          }

          if (weatherMode === "thunder") {
            if (frame % 190 === 0 && Math.random() > 0.35) {
              lightningAlpha = 0.45;
            }
            if (lightningAlpha > 0.01) {
              ctx.fillStyle = `rgba(220, 238, 255, ${lightningAlpha})`;
              ctx.fillRect(0, 0, width, height);
              lightningAlpha *= 0.88;
            }
          }
        } else if (weatherMode === "snow") {
          for (const p of particles) {
            p.y += p.z * 1.1;
            p.x += Math.sin(frame * 0.015 + p.z * 3) * 0.8;
            if (p.y > height) {
              p.y = -10;
              p.x = Math.random() * width;
            }
            ctx.fillStyle = `rgba(255, 255, 255, ${0.35 * p.z})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.z * 0.8, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Clear or clouds: floating volumetric light dust
          for (const p of particles) {
            p.x += p.vx * p.z * 0.5;
            p.y -= 0.25 * p.z;
            if (p.y < -10) p.y = height + 10;
            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;

            ctx.fillStyle =
              weatherMode === "clear"
                ? `rgba(255, 224, 130, ${0.28 * p.alpha})`
                : `rgba(255, 255, 255, ${0.24 * p.alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.z, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Auth, Worldmap, or Cinematic ambient 3D particles
        const color =
          variant === "worldmap"
            ? "14, 116, 144"
            : variant === "auth"
              ? "125, 211, 252"
              : "56, 189, 248";

        for (const p of particles) {
          p.x += p.vx * p.z;
          p.y -= 0.35 * p.z;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;

          ctx.fillStyle = `rgba(${color}, ${p.alpha * 0.55})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.z * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [variant, weatherMode]);

  return (
    <div
      className={`cinematic-bg cinematic-bg--${variant} ${
        variant === "weather" ? `cinematic-weather--${weatherMode}` : ""
      }`}
      aria-hidden="true"
    >
      {/* 3D Perspective Grid Floor */}
      <div className="cinematic-grid-3d" />

      {/* Ambient 3D Volumetric Orbs */}
      <div className="cinematic-orb cinematic-orb-1" />
      <div className="cinematic-orb cinematic-orb-2" />
      <div className="cinematic-orb cinematic-orb-3" />

      {/* Lightly Shaded 3D World Map for World Population / Dashboard */}
      {variant === "worldmap" && (
        <div className="worldmap-3d-layer">
          <svg
            className="worldmap-svg"
            viewBox="0 0 1200 600"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="landShade" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(14, 116, 144, 0.14)" />
                <stop offset="50%" stopColor="rgba(59, 130, 246, 0.10)" />
                <stop offset="100%" stopColor="rgba(16, 185, 129, 0.12)" />
              </linearGradient>
            </defs>
            {/* Graticule lines */}
            <g stroke="rgba(14, 116, 144, 0.10)" strokeWidth="1" fill="none">
              <line x1="0" y1="150" x2="1200" y2="150" />
              <line x1="0" y1="300" x2="1200" y2="300" />
              <line x1="0" y1="450" x2="1200" y2="450" />
              <line x1="300" y1="0" x2="300" y2="600" />
              <line x1="600" y1="0" x2="600" y2="600" />
              <line x1="900" y1="0" x2="900" y2="600" />
            </g>
            {/* Stylized Lightly Shaded Continents */}
            <g fill="url(#landShade)" stroke="rgba(14, 116, 144, 0.22)" strokeWidth="1.5">
              {/* North America */}
              <path d="M120,110 L260,85 L340,130 L315,205 L265,245 L220,285 L185,260 L150,210 L105,165 Z" />
              {/* South America */}
              <path d="M250,305 L325,310 L370,375 L345,465 L295,535 L265,500 L255,410 L235,345 Z" />
              {/* Europe */}
              <path d="M510,110 L620,95 L655,140 L625,190 L555,205 L505,175 Z" />
              {/* Africa */}
              <path d="M515,220 L625,215 L685,280 L665,380 L605,465 L555,435 L535,340 L495,275 Z" />
              {/* Asia */}
              <path d="M640,95 L870,85 L990,145 L1015,235 L930,295 L830,305 L750,275 L675,230 L645,170 Z" />
              {/* Australia */}
              <path d="M885,375 L1005,365 L1040,440 L975,485 L895,455 Z" />
            </g>
            {/* Glowing Population Nodes */}
            <g className="worldmap-nodes">
              <circle cx="220" cy="180" r="5" />
              <circle cx="305" cy="390" r="5" />
              <circle cx="565" cy="150" r="5" />
              <circle cx="595" cy="310" r="5" />
              <circle cx="810" cy="200" r="6" />
              <circle cx="940" cy="220" r="5" />
              <circle cx="965" cy="425" r="5" />
            </g>
          </svg>
        </div>
      )}

      {/* 3D Live Weather CSS Atmospheric Layers */}
      {variant === "weather" && (
        <div className="weather-3d-atmosphere">
          {weatherMode === "clear" && (
            <div className="weather-sun-3d">
              <div className="weather-sun-core" />
              <div className="weather-sun-rays" />
            </div>
          )}
          {(weatherMode === "clouds" || weatherMode === "rain" || weatherMode === "thunder" || weatherMode === "snow") && (
            <>
              <div className="weather-cloud-3d cloud-layer-1" />
              <div className="weather-cloud-3d cloud-layer-2" />
              <div className="weather-cloud-3d cloud-layer-3" />
            </>
          )}
        </div>
      )}

      {/* 3D Particle / Weather Canvas */}
      <canvas ref={canvasRef} className="cinematic-canvas" />
    </div>
  );
};

export default CinematicBackground;

import React, { useEffect, useRef } from 'react';

interface LivingBackgroundProps {
  matrixMode?: boolean;
}

export default function LivingBackground({ matrixMode = false }: LivingBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse tracking for parallax
    let mouseX = width / 2;
    let mouseY = height / 2;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Star particles
    const numStars = 90;
    const stars = Array.from({ length: numStars }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.5,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.8 + 0.2,
      pulse: Math.random() * 0.05,
    }));

    // Neural nodes
    const numNodes = 25;
    const nodes = Array.from({ length: numNodes }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 3 + 2,
    }));

    // Matrix characters setup
    const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const fontSize = 16;
    const columns = Math.floor(width / fontSize);
    const rainDrops: number[] = Array.from({ length: columns }, () => Math.floor(Math.random() * -100));

    let scanLineY = 0;

    const render = () => {
      if (!ctx) return;

      if (matrixMode) {
        // Matrix Code Rain Effect
        ctx.fillStyle = 'rgba(0, 10, 5, 0.15)';
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#00FF66';
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < rainDrops.length; i++) {
          const text = katakana.charAt(Math.floor(Math.random() * katakana.length));
          const x = i * fontSize;
          const y = rainDrops[i] * fontSize;

          // Glowing lead character
          if (Math.random() > 0.9) {
            ctx.fillStyle = '#FFFFFF';
          } else {
            ctx.fillStyle = '#00FF66';
          }

          ctx.fillText(text, x, y);

          if (y > height && Math.random() > 0.975) {
            rainDrops[i] = 0;
          }
          rainDrops[i]++;
        }
      } else {
        // Futuristic Tech Symposium Background
        ctx.clearRect(0, 0, width, height);

        // 1. Digital Grid lines
        const gridSpacing = 60;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.04)';
        ctx.lineWidth = 1;

        for (let x = 0; x < width; x += gridSpacing) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += gridSpacing) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // 2. Laser scan line
        scanLineY = (scanLineY + 1.2) % height;
        const grad = ctx.createLinearGradient(0, scanLineY - 20, 0, scanLineY + 20);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.12)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, scanLineY - 20, width, 40);

        // 3. Render moving star particles with mouse parallax
        stars.forEach((star) => {
          star.x += star.speedX;
          star.y += star.speedY;

          if (star.x < 0) star.x = width;
          if (star.x > width) star.x = 0;
          if (star.y < 0) star.y = height;
          if (star.y > height) star.y = 0;

          // Mouse gravity shift
          const dx = mouseX - star.x;
          const dy = mouseY - star.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const offsetX = dist < 200 ? (dx / dist) * 2 : 0;
          const offsetY = dist < 200 ? (dy / dist) * 2 : 0;

          ctx.beginPath();
          ctx.arc(star.x + offsetX, star.y + offsetY, star.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 230, 253, ${star.opacity})`;
          ctx.fill();
        });

        // 4. Neural Network lines connecting nodes
        for (let i = 0; i < nodes.length; i++) {
          const nodeA = nodes[i];
          nodeA.x += nodeA.vx;
          nodeA.y += nodeA.vy;

          if (nodeA.x < 0 || nodeA.x > width) nodeA.vx *= -1;
          if (nodeA.y < 0 || nodeA.y > height) nodeA.vy *= -1;

          // Draw node
          ctx.beginPath();
          ctx.arc(nodeA.x, nodeA.y, nodeA.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
          ctx.fill();

          // Connect nearby nodes
          for (let j = i + 1; j < nodes.length; j++) {
            const nodeB = nodes[j];
            const dist = Math.hypot(nodeA.x - nodeB.x, nodeA.y - nodeB.y);
            if (dist < 160) {
              ctx.beginPath();
              ctx.moveTo(nodeA.x, nodeA.y);
              ctx.lineTo(nodeB.x, nodeB.y);
              ctx.strokeStyle = `rgba(168, 85, 247, ${0.25 * (1 - dist / 160)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [matrixMode]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700"
      style={{ opacity: matrixMode ? 0.95 : 0.8 }}
    />
  );
}

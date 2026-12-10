const canvas = document.querySelector('.particle-field');
const context = canvas?.getContext('2d');

if (canvas && context) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileLayout = window.matchMedia('(max-width: 600px)');
  const maxLinkDistance = 150;
  let width = 0;
  let height = 0;
  let particles = [];
  let animationFrame = null;

  const resizeCanvas = () => {
    if (mobileLayout.matches) {
      width = 0;
      height = 0;
      canvas.width = 0;
      canvas.height = 0;
      particles = [];
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = Math.min(64, Math.max(18, Math.floor((width * height) / 22000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      velocityX: (Math.random() - 0.5) * 0.3,
      velocityY: (Math.random() - 0.5) * 0.3
    }));
  };

  const drawParticles = () => {
    animationFrame = null;

    if (mobileLayout.matches) {
      return;
    }

    context.clearRect(0, 0, width, height);

    for (let index = 0; index < particles.length; index += 1) {
      const particle = particles[index];

      if (!reducedMotion.matches && !document.hidden) {
        particle.x += particle.velocityX;
        particle.y += particle.velocityY;

        if (particle.x < 0 || particle.x > width) particle.velocityX *= -1;
        if (particle.y < 0 || particle.y > height) particle.velocityY *= -1;
      }

      for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
        const other = particles[otherIndex];
        const distance = Math.hypot(particle.x - other.x, particle.y - other.y);

        if (distance < maxLinkDistance) {
          const opacity = (1 - distance / maxLinkDistance) * 0.16;
          context.strokeStyle = `rgba(0, 195, 255, ${opacity})`;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      }

      context.fillStyle = 'rgba(0, 211, 255, 0.8)';
      context.beginPath();
      context.arc(particle.x, particle.y, 1.3, 0, Math.PI * 2);
      context.fill();
    }

    if (!reducedMotion.matches && !document.hidden && !mobileLayout.matches) {
      animationFrame = window.requestAnimationFrame(drawParticles);
    }
  };

  const refreshParticles = () => {
    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    resizeCanvas();
    drawParticles();
  };

  refreshParticles();
  window.addEventListener('resize', refreshParticles);
  document.addEventListener('visibilitychange', refreshParticles);
  reducedMotion.addEventListener('change', refreshParticles);
  mobileLayout.addEventListener('change', refreshParticles);
}

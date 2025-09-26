'use client';

import { useEffect, useRef, useLayoutEffect } from 'react';
import { motion, AnimatePresence, Transition } from 'framer-motion';
import { gsap } from 'gsap';
import Lenis from 'lenis';

// Smooth scroll provider component
export interface SmoothScrollProviderProps {
  children: React.ReactNode;
  options?: {
    duration?: number;
    easing?: (t: number) => number;
    orientation?: 'vertical' | 'horizontal';
    gestureOrientation?: 'vertical' | 'horizontal' | 'both';
    smoothWheel?: boolean;
    wheelMultiplier?: number;
    touchMultiplier?: number;
    infinite?: boolean;
    autoResize?: boolean;
  };
}

export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({
  children,
  options = {}
}) => {
  const lenisRef = useRef<Lenis | null>(null);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;

    const {
      duration = 1.2,
      easing = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation = 'vertical',
      gestureOrientation = 'vertical',
      smoothWheel = true,
      wheelMultiplier = 1,
      touchMultiplier = 2,
      infinite = false,
      autoResize = true
    } = options;

    lenisRef.current = new Lenis({
      duration,
      easing,
      orientation,
      gestureOrientation,
      smoothWheel,
      wheelMultiplier,
      touchMultiplier,
      infinite,
      autoResize
    });

    function raf(time: number) {
      lenisRef.current?.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, [options]);

  return <>{children}</>;
};

// Page transition animations
export const pageTransitionVariants = {
  initial: { 
    opacity: 0, 
    y: 20,
    scale: 0.98 
  },
  in: { 
    opacity: 1, 
    y: 0,
    scale: 1 
  },
  out: { 
    opacity: 0, 
    y: -20,
    scale: 1.02 
  }
};

export const slideTransitionVariants = {
  initial: { 
    x: '100%',
    opacity: 0 
  },
  in: { 
    x: 0,
    opacity: 1 
  },
  out: { 
    x: '-100%',
    opacity: 0 
  }
};

export const scaleTransitionVariants = {
  initial: { 
    scale: 0.8, 
    opacity: 0,
    rotateX: 15 
  },
  in: { 
    scale: 1, 
    opacity: 1,
    rotateX: 0 
  },
  out: { 
    scale: 1.1, 
    opacity: 0,
    rotateX: -15 
  }
};

export const curtainTransitionVariants = {
  initial: { 
    clipPath: 'inset(0 100% 0 0)',
    opacity: 0 
  },
  in: { 
    clipPath: 'inset(0 0% 0 0)',
    opacity: 1 
  },
  out: { 
    clipPath: 'inset(0 0 0 100%)',
    opacity: 0 
  }
};

// Page transition component
export interface PageTransitionProps {
  children: React.ReactNode;
  variant?: 'default' | 'slide' | 'scale' | 'curtain';
  duration?: number;
  delay?: number;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  variant = 'default',
  duration = 0.5,
  delay = 0,
  className = ''
}) => {
  const variants = {
    default: pageTransitionVariants,
    slide: slideTransitionVariants,
    scale: scaleTransitionVariants,
    curtain: curtainTransitionVariants
  }[variant];

  const transition: Transition = {
    duration,
    delay,
    ease: [0.25, 0.46, 0.45, 0.94],
    type: 'tween'
  };

  return (
    <motion.div
      className={className}
      initial="initial"
      animate="in"
      exit="out"
      variants={variants}
      transition={transition}
    >
      {children}
    </motion.div>
  );
};

// Route transition wrapper
export interface RouteTransitionProps {
  children: React.ReactNode;
  location: string;
  variant?: 'default' | 'slide' | 'scale' | 'curtain';
}

export const RouteTransition: React.FC<RouteTransitionProps> = ({
  children,
  location,
  variant = 'default'
}) => {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={location} variant={variant}>
        {children}
      </PageTransition>
    </AnimatePresence>
  );
};

// Magnetic hover effect component
export interface MagneticProps {
  children: React.ReactNode;
  intensity?: number;
  className?: string;
  disabled?: boolean;
}

export const Magnetic: React.FC<MagneticProps> = ({
  children,
  intensity = 0.3,
  className = '',
  disabled = false
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled || typeof window === 'undefined') return;

    const element = elementRef.current;
    if (!element) return;

    let bounds: DOMRect;
    let mouseX = 0;
    let mouseY = 0;

    const updateBounds = () => {
      bounds = element.getBoundingClientRect();
    };

    const handleMouseEnter = () => {
      updateBounds();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!bounds) return;

      const relativeX = e.clientX - bounds.left;
      const relativeY = e.clientY - bounds.top;
      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;

      mouseX = (relativeX - centerX) * intensity;
      mouseY = (relativeY - centerY) * intensity;

      gsap.to(element, {
        x: mouseX,
        y: mouseY,
        duration: 0.3,
        ease: 'power2.out'
      });
    };

    const handleMouseLeave = () => {
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)'
      });
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', updateBounds);

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', updateBounds);
    };
  }, [intensity, disabled]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
};

// Cursor follower component
export interface CursorFollowerProps {
  size?: number;
  mixBlendMode?: string;
  backgroundColor?: string;
  borderRadius?: string;
  zIndex?: number;
  disabled?: boolean;
}

export const CursorFollower: React.FC<CursorFollowerProps> = ({
  size = 20,
  mixBlendMode = 'difference',
  backgroundColor = '#ffffff',
  borderRadius = '50%',
  zIndex = 9999,
  disabled = false
}) => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const mousePosition = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled || typeof window === 'undefined') return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    const updateCursor = (e: MouseEvent) => {
      mousePosition.current = { x: e.clientX, y: e.clientY };
      
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: 'power2.out'
      });
    };

    const handleMouseEnter = () => {
      gsap.to(cursor, {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: 'power2.out'
      });
    };

    const handleMouseLeave = () => {
      gsap.to(cursor, {
        opacity: 0,
        scale: 0,
        duration: 0.3,
        ease: 'power2.out'
      });
    };

    window.addEventListener('mousemove', updateCursor);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Hide default cursor
    document.body.style.cursor = 'none';

    return () => {
      window.removeEventListener('mousemove', updateCursor);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.body.style.cursor = 'auto';
    };
  }, [disabled]);

  if (disabled || typeof window === 'undefined') return null;

  return (
    <div
      ref={cursorRef}
      className={`fixed pointer-events-none w-[${size}px] h-[${size}px] rounded-full z-[${zIndex}] transform -translate-x-1/2 -translate-y-1/2 opacity-0 scale-0`}
      style={{
        backgroundColor,
        borderRadius,
        mixBlendMode: mixBlendMode as React.CSSProperties['mixBlendMode']
      }}
    />
  );
};

// Loading animation component
export interface LoadingAnimationProps {
  type?: 'spinner' | 'dots' | 'pulse' | 'wave';
  size?: number;
  color?: string;
  className?: string;
}

export const LoadingAnimation: React.FC<LoadingAnimationProps> = ({
  type = 'spinner',
  size = 40,
  color = 'currentColor',
  className = ''
}) => {
  const containerVariants = {
    start: {
      transition: {
        staggerChildren: 0.2
      }
    },
    end: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    start: {
      opacity: 0.3,
      scale: 0.5
    },
    end: {
      opacity: 1,
      scale: 1
    }
  };

  const renderSpinner = () => (
    <motion.div
      className={`inline-block ${className}`}
      style={{
        width: size,
        height: size,
        border: `2px solid transparent`,
        borderTopColor: color,
        borderRadius: '50%'
      }}
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: 'linear'
      }}
    />
  );

  const renderDots = () => (
    <motion.div
      className={`flex space-x-1 ${className}`}
      variants={containerVariants}
      initial="start"
      animate="end"
    >
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          style={{
            width: size / 4,
            height: size / 4,
            backgroundColor: color,
            borderRadius: '50%'
          }}
          variants={itemVariants}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut'
          }}
        />
      ))}
    </motion.div>
  );

  const renderPulse = () => (
    <motion.div
      className={`rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color
      }}
      animate={{
        scale: [1, 1.2, 1],
        opacity: [1, 0.7, 1]
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    />
  );

  const renderWave = () => (
    <motion.div
      className={`flex items-center space-x-1 ${className}`}
      variants={containerVariants}
      initial="start"
      animate="end"
    >
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          style={{
            width: size / 8,
            height: size,
            backgroundColor: color,
            borderRadius: '2px'
          }}
          animate={{
            scaleY: [1, 0.3, 1]
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
            ease: 'easeInOut'
          }}
        />
      ))}
    </motion.div>
  );

  const animations = {
    spinner: renderSpinner,
    dots: renderDots,
    pulse: renderPulse,
    wave: renderWave
  };

  return animations[type]();
};

const animationComponents = {
  SmoothScrollProvider,
  PageTransition,
  RouteTransition,
  Magnetic,
  CursorFollower,
  LoadingAnimation
};

export default animationComponents;
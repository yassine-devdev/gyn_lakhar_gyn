'use client';

import { useEffect, useRef, useCallback, useMemo } from 'react';
import { useMotionValue, useSpring, useTransform, useInView, useAnimation } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
}

// Animation property types
export type AnimationProperties = {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  opacity?: number;
  width?: number;
  height?: number;
  backgroundColor?: string;
  borderRadius?: number;
  [key: string]: string | number | undefined;
};
export interface SpringConfig {
  tension?: number;
  friction?: number;
  mass?: number;
  velocity?: number;
  precision?: number;
}

export interface ScrollAnimationConfig {
  trigger: string | HTMLElement;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean;
  markers?: boolean;
  onUpdate?: (progress: number) => void;
}

export interface TextAnimationConfig {
  text: string;
  duration?: number;
  delay?: number;
  ease?: string;
  onComplete?: () => void;
}

export interface ParallaxConfig {
  speed?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  smooth?: boolean;
}

// Hook for physics-based spring animations
export const usePhysicsSpring = (
  value: number,
  config: SpringConfig = {}
) => {
  const {
    tension = 300,
    friction = 30,
    mass = 1,
    velocity = 0,
    precision = 0.01
  } = config;

  const motionValue = useMotionValue(value);
  const springValue = useSpring(motionValue, {
    stiffness: tension,
    damping: friction,
    mass,
    velocity,
    restDelta: precision,
    restSpeed: precision
  });

  const setValue = useCallback((newValue: number) => {
    motionValue.set(newValue);
  }, [motionValue]);

  return { value: springValue, setValue };
};

// Hook for scroll-triggered animations
export const useScrollAnimation = (
  config: ScrollAnimationConfig
) => {
  const elementRef = useRef<HTMLElement>(null);
  const animationRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (!elementRef.current || typeof window === 'undefined') return;

    const element = elementRef.current;
    const {
      trigger = element,
      start = 'top bottom',
      end = 'bottom top',
      scrub = false,
      pin = false,
      markers = false,
      onUpdate
    } = config;

    // Create scroll trigger animation
    animationRef.current = gsap.fromTo(
      element,
      { 
        opacity: 0, 
        y: 50,
        scale: 0.95
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger,
          start,
          end,
          scrub,
          pin,
          markers,
          onUpdate: onUpdate ? (self: { progress: number }) => onUpdate(self.progress) : undefined
        }
      }
    );

    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [config]);

  return elementRef;
};

// Hook for text animations (typewriter, reveal, etc.)
export const useTextAnimation = (
  config: TextAnimationConfig
) => {
  const elementRef = useRef<HTMLElement>(null);
  const animationRef = useRef<gsap.core.Tween | null>(null);

  const {
    text,
    duration = 2,
    delay = 0,
    ease = 'power2.inOut',
    onComplete
  } = config;

  const startAnimation = useCallback(() => {
    if (!elementRef.current || typeof window === 'undefined') return;

    const element = elementRef.current;
    
    // Typewriter effect
    animationRef.current = gsap.to(element, {
      duration,
      delay,
      ease,
      text: {
        value: text,
        delimiter: ''
      },
      onComplete
    });
  }, [text, duration, delay, ease, onComplete]);

  const resetAnimation = useCallback(() => {
    if (elementRef.current) {
      elementRef.current.textContent = '';
    }
  }, []);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, []);

  return { elementRef, startAnimation, resetAnimation };
};

// Hook for parallax effects
export const useParallax = (
  config: ParallaxConfig = {}
) => {
  const elementRef = useRef<HTMLElement>(null);
  const { speed = 0.5, direction = 'up', smooth = true } = config;

  const scrollY = useMotionValue(0);
  const y = useTransform(
    scrollY,
    [0, 1000],
    direction === 'up' 
      ? [0, -1000 * speed] 
      : direction === 'down'
      ? [0, 1000 * speed]
      : [0, 0]
  );

  const x = useTransform(
    scrollY,
    [0, 1000],
    direction === 'left'
      ? [0, -1000 * speed]
      : direction === 'right'
      ? [0, 1000 * speed]
      : [0, 0]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateScrollY = () => {
      scrollY.set(window.scrollY);
    };

    if (smooth) {
      // Use RAF for smooth updates
      let rafId: number;
      const smoothUpdate = () => {
        updateScrollY();
        rafId = requestAnimationFrame(smoothUpdate);
      };
      rafId = requestAnimationFrame(smoothUpdate);
      
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    } else {
      window.addEventListener('scroll', updateScrollY, { passive: true });
      return () => window.removeEventListener('scroll', updateScrollY);
    }
  }, [scrollY, smooth]);

  return { elementRef, x, y, scrollY };
};

// Hook for entrance animations
export const useEntranceAnimation = (
  type: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scale' | 'flip' = 'fadeIn',
  delay: number = 0,
  duration: number = 0.8
) => {
  const elementRef = useRef<HTMLElement>(null);
  const controls = useAnimation();
  const isInView = useInView(elementRef, { 
    once: true, 
    margin: '-100px 0px' 
  });

  const variants = useMemo(() => ({
    fadeIn: {
      hidden: { opacity: 0 },
      visible: { opacity: 1 }
    },
    slideUp: {
      hidden: { opacity: 0, y: 50 },
      visible: { opacity: 1, y: 0 }
    },
    slideDown: {
      hidden: { opacity: 0, y: -50 },
      visible: { opacity: 1, y: 0 }
    },
    slideLeft: {
      hidden: { opacity: 0, x: 50 },
      visible: { opacity: 1, x: 0 }
    },
    slideRight: {
      hidden: { opacity: 0, x: -50 },
      visible: { opacity: 1, x: 0 }
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1 }
    },
    flip: {
      hidden: { opacity: 0, rotateX: -90 },
      visible: { opacity: 1, rotateX: 0 }
    }
  }), []);

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  return {
    elementRef,
    controls,
    variants: variants[type],
    animate: controls,
    initial: 'hidden',
    transition: {
      duration,
      delay,
      ease: [0.25, 0.46, 0.45, 0.94],
      type: 'spring',
      stiffness: 100,
      damping: 15
    }
  };
};

// Hook for stagger animations
export const useStaggerAnimation = (
  children: number,
  delay: number = 0.1,
  duration: number = 0.6
) => {
  const containerRef = useRef<HTMLElement>(null);
  const controls = useAnimation();
  const isInView = useInView(containerRef, { 
    once: true, 
    margin: '-50px 0px' 
  });

  const containerVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: delay,
        delayChildren: 0.2
      }
    }
  }), [delay]);

  const itemVariants = useMemo(() => ({
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  }), [duration]);

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  return {
    containerRef,
    containerVariants,
    itemVariants,
    controls,
    initial: 'hidden',
    animate: controls
  };
};

// Hook for morphing animations
export const useMorphAnimation = () => {
  const elementRef = useRef<HTMLElement>(null);

  const morphTo = useCallback((
    properties: AnimationProperties,
    duration: number = 0.5,
    ease: string = 'power2.inOut'
  ) => {
    if (!elementRef.current || typeof window === 'undefined') return;

    return gsap.to(elementRef.current, {
      ...properties,
      duration,
      ease
    });
  }, []);

  const morphFrom = useCallback((
    fromProperties: AnimationProperties,
    toProperties: AnimationProperties,
    duration: number = 0.5,
    ease: string = 'power2.inOut'
  ) => {
    if (!elementRef.current || typeof window === 'undefined') return;

    return gsap.fromTo(elementRef.current, fromProperties, {
      ...toProperties,
      duration,
      ease
    });
  }, []);

  return { elementRef, morphTo, morphFrom };
};

const animationHooks = {
  usePhysicsSpring,
  useScrollAnimation,
  useTextAnimation,
  useParallax,
  useEntranceAnimation,
  useStaggerAnimation,
  useMorphAnimation
};

export default animationHooks;
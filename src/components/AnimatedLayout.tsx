'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { SmoothScrollProvider, PageTransition, CursorFollower } from './AnimationComponents';
import { useUIStore } from '../store';

interface AnimatedLayoutProps {
  children: React.ReactNode;
}

export const AnimatedLayout: React.FC<AnimatedLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const { theme, preferences } = useUIStore();

  const smoothScrollOptions = {
    duration: preferences.reducedMotion ? 0.3 : 1.2,
    smoothWheel: !preferences.reducedMotion,
    wheelMultiplier: 1,
    touchMultiplier: 2
  };

  return (
    <SmoothScrollProvider options={smoothScrollOptions}>
      <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
        <AnimatePresence mode="wait">
          <PageTransition
            key={pathname}
            variant="default"
            duration={preferences.reducedMotion ? 0.2 : 0.5}
            className="min-h-screen"
          >
            {children}
          </PageTransition>
        </AnimatePresence>
        
        {/* Custom cursor (disabled on touch devices and when reduced motion is preferred) */}
        <CursorFollower
          disabled={preferences.reducedMotion}
          size={20}
          backgroundColor={theme === 'dark' ? '#ffffff' : '#000000'}
          mixBlendMode="difference"
        />
      </div>
    </SmoothScrollProvider>
  );
};

// Enhanced motion wrapper for sections
export interface MotionSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
}

export const MotionSection: React.FC<MotionSectionProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.6,
  direction = 'up',
  distance = 50
}) => {
  const { preferences } = useUIStore();

  const getInitialPosition = () => {
    if (preferences.reducedMotion) return {};
    
    const positions = {
      up: { y: distance, opacity: 0 },
      down: { y: -distance, opacity: 0 },
      left: { x: distance, opacity: 0 },
      right: { x: -distance, opacity: 0 }
    };
    
    return positions[direction];
  };

  const getAnimatePosition = () => ({
    x: 0,
    y: 0,
    opacity: 1
  });

  return (
    <motion.section
      className={className}
      initial={getInitialPosition()}
      whileInView={getAnimatePosition()}
      viewport={{ once: true, margin: '-100px' }}
      transition={{
        duration: preferences.reducedMotion ? 0.2 : duration,
        delay: preferences.reducedMotion ? 0 : delay,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
    >
      {children}
    </motion.section>
  );
};

// Staggered container for animating multiple items
export interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  childDelay?: number;
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  staggerDelay = 0.1,
  childDelay = 0.6
}) => {
  const { preferences } = useUIStore();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: preferences.reducedMotion ? 0.05 : staggerDelay,
        delayChildren: preferences.reducedMotion ? 0.1 : 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: preferences.reducedMotion ? 10 : 20,
      scale: preferences.reducedMotion ? 0.98 : 0.95
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1
    }
  };

  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div 
          key={index} 
          variants={itemVariants}
          transition={{
            duration: preferences.reducedMotion ? 0.2 : childDelay,
            ease: [0.25, 0.46, 0.45, 0.94]
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Floating action element with physics
export interface FloatingElementProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'subtle' | 'moderate' | 'strong';
  direction?: 'vertical' | 'horizontal' | 'both';
}

export const FloatingElement: React.FC<FloatingElementProps> = ({
  children,
  className = '',
  intensity = 'moderate',
  direction = 'vertical'
}) => {
  const { preferences } = useUIStore();

  if (preferences.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const intensityValues = {
    subtle: { distance: 5, duration: 6 },
    moderate: { distance: 10, duration: 4 },
    strong: { distance: 20, duration: 3 }
  };

  const { distance, duration } = intensityValues[intensity];

  const getAnimation = () => {
    const animations = {
      vertical: {
        y: [0, -distance, 0]
      },
      horizontal: {
        x: [0, distance, 0]
      },
      both: {
        y: [0, -distance, 0],
        x: [0, distance / 2, 0]
      }
    };

    return animations[direction];
  };

  const transitionConfig = {
    duration,
    repeat: Infinity,
    ease: 'easeInOut' as const
  };

  return (
    <motion.div 
      className={className} 
      animate={getAnimation()}
      transition={transitionConfig}
    >
      {children}
    </motion.div>
  );
};

const layoutComponents = {
  AnimatedLayout,
  MotionSection,
  StaggerContainer,
  FloatingElement
};

export default layoutComponents;
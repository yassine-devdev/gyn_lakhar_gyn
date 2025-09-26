'use client';

import React from 'react';
import { useTextAnimation } from '../hook/useAnimations';
import { 
  MotionSection, 
  StaggerContainer, 
  FloatingElement 
} from './AnimatedLayout';
import { Magnetic, LoadingAnimation } from './AnimationComponents';

// Hero section with entrance animations
export const AnimatedHero: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/5 to-secondary/5">
      {/* Background elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center px-6">
        <MotionSection direction="up" delay={0} className="mb-6">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Welcome to the Future
          </h1>
        </MotionSection>

        <MotionSection direction="up" delay={0.2} className="mb-8">
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Experience seamless animations and micro-interactions that bring your application to life
          </p>
        </MotionSection>

        <MotionSection direction="up" delay={0.4}>
          <Magnetic intensity={0.4} className="inline-block">
            <button className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:bg-primary/90 transition-colors">
              Get Started
            </button>
          </Magnetic>
        </MotionSection>
      </div>

      {/* Floating decorative elements */}
      <FloatingElement 
        intensity="subtle" 
        direction="both"
        className="absolute top-20 left-20"
      >
        <div className="w-8 h-8 bg-primary/30 rounded-full" />
      </FloatingElement>
      
      <FloatingElement 
        intensity="moderate" 
        direction="vertical"
        className="absolute top-40 right-32"
      >
        <div className="w-6 h-6 bg-secondary/40 rounded-full" />
      </FloatingElement>
      
      <FloatingElement 
        intensity="strong" 
        direction="horizontal"
        className="absolute bottom-32 left-1/3"
      >
        <div className="w-4 h-4 bg-accent/50 rounded-full" />
      </FloatingElement>
    </section>
  );
};

// Features section with staggered animations
export const AnimatedFeatures: React.FC = () => {
  const features = [
    {
      title: 'Physics-Based Animations',
      description: 'Natural, spring-physics powered animations that feel responsive and alive.',
      icon: '⚡'
    },
    {
      title: 'Scroll-Triggered Effects',
      description: 'Content that animates as you scroll, creating engaging storytelling experiences.',
      icon: '📜'
    },
    {
      title: 'Magnetic Interactions',
      description: 'Elements that respond to your cursor with subtle magnetic attraction effects.',
      icon: '🧲'
    },
    {
      title: 'Smooth Scrolling',
      description: 'Butter-smooth scrolling experience that enhances navigation fluidity.',
      icon: '🔄'
    },
    {
      title: 'Loading Animations',
      description: 'Beautiful loading states that keep users engaged during wait times.',
      icon: '⏳'
    },
    {
      title: 'Page Transitions',
      description: 'Seamless transitions between pages that maintain navigation context.',
      icon: '🔀'
    }
  ];

  return (
    <MotionSection className="py-24 px-6" delay={0.2}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Advanced Animation Features
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A comprehensive suite of animation tools designed for modern web applications
          </p>
        </div>

        <StaggerContainer 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          staggerDelay={0.1}
        >
          {features.map((feature, index) => (
            <div key={index}>
              <Magnetic intensity={0.2} className="h-full">
                <div className="p-8 rounded-2xl bg-card border border-border/50 hover:border-border transition-colors h-full">
                  <div className="text-4xl mb-4 text-center">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-3 text-center">{feature.title}</h3>
                  <p className="text-muted-foreground text-center leading-relaxed">{feature.description}</p>
                </div>
              </Magnetic>
            </div>
          ))}
        </StaggerContainer>
      </div>
    </MotionSection>
  );
};

// Animated text showcase
export const AnimatedTextShowcase: React.FC = () => {
  const textAnimation = useTextAnimation({
    text: 'This text appears with a typewriter effect, bringing dynamic storytelling to your interface.',
    duration: 3,
    delay: 0.5
  });

  React.useEffect(() => {
    const timer = setTimeout(() => {
      textAnimation.startAnimation();
    }, 1000);

    return () => clearTimeout(timer);
  }, [textAnimation]);

  return (
    <MotionSection className="py-24 px-6 bg-muted/30" delay={0.3}>
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-8">
          Dynamic Text Animation
        </h2>
        
        <div className="text-xl md:text-2xl text-muted-foreground leading-relaxed mb-8 min-h-[4rem]">
          <span 
            ref={textAnimation.elementRef}
            className="inline-block"
          />
        </div>

        <button
          onClick={() => {
            textAnimation.resetAnimation();
            setTimeout(() => textAnimation.startAnimation(), 100);
          }}
          className="px-6 py-3 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/90 transition-colors"
        >
          Replay Animation
        </button>
      </div>
    </MotionSection>
  );
};

// Loading states showcase
export const LoadingShowcase: React.FC = () => {
  const loadingTypes = ['spinner', 'dots', 'pulse', 'wave'] as const;

  return (
    <MotionSection className="py-24 px-6" delay={0.4}>
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-8">
          Loading Animation Variants
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {loadingTypes.map((type) => (
            <div key={type} className="p-8 rounded-xl bg-card border">
              <h3 className="text-lg font-semibold mb-4 capitalize">{type}</h3>
              <div className="flex justify-center">
                <LoadingAnimation 
                  type={type}
                  size={40}
                  color="hsl(var(--primary))"
                />
              </div>
            </div>
          ))}
        </div>
        
        <p className="text-muted-foreground text-lg">
          Choose from multiple loading animation styles to match your design language
        </p>
      </div>
    </MotionSection>
  );
};

// Combined showcase component
export const AnimationShowcase: React.FC = () => {
  return (
    <div className="min-h-screen">
      <AnimatedHero />
      <AnimatedFeatures />
      <AnimatedTextShowcase />
      <LoadingShowcase />
    </div>
  );
};

const showcaseComponents = {
  AnimatedHero,
  AnimatedFeatures,
  AnimatedTextShowcase,
  LoadingShowcase,
  AnimationShowcase
};

export default showcaseComponents;
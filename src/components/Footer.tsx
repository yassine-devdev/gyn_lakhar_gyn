'use client';
import React, { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';

const Footer = () => {
  const [openPopup, setOpenPopUp] = useState(false);

  const variants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 100,
        damping: 15,
        delay: i * 0.05,
      },
    }),
    hidden: { 
      y: 30,
      opacity: 0, 
      scale: 0.95
    },
  };

  const containerVariants = {
    visible: {
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2,
      },
    },
    hidden: {},
  };

  const letterVariants = {
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      rotateX: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 200,
        damping: 20,
        delay: i * 0.15,
      },
    }),
    hidden: {
      y: 100,
      opacity: 0,
      rotateX: -90,
    },
  };

  const handleNewsLetterData = (e: FormEvent) => {
    e.preventDefault();
    const target = e.target as HTMLFormElement;
    const formData = new FormData(target);

    const clientEmail = formData.get('newsletter_email')!;

    // TODO: Integrate with actual newsletter service
    console.log('Newsletter subscription:', clientEmail.toString());
    
    setOpenPopUp(true);
    target.reset();
    if (setOpenPopUp) {
      setTimeout(() => {
        setOpenPopUp(false);
      }, 2000);
    }
  };

  return (
    <>
      {/* Toast Notification with modern styling */}
      {openPopup && (
        <motion.div 
          initial={{ opacity: 0, y: -50, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -50, scale: 0.8 }}
          className="fixed top-6 right-6 z-50 bg-gradient-to-r from-green-400 to-green-600 text-white px-8 py-4 rounded-2xl shadow-2xl backdrop-blur-sm border border-white/20"
        >
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            <p className="font-medium">Thanks for subscribing! 🎉</p>
          </div>
        </motion.div>
      )}

      {/* Main Footer Container */}
      <footer className='relative min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-900 overflow-hidden'>
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-40 left-40 w-80 h-80 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className='relative z-10 container mx-auto px-6 md:px-12 py-16 md:py-24'>
          {/* Main Content Grid */}
          <motion.div 
            className='grid lg:grid-cols-2 gap-16 lg:gap-24 items-start'
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {/* Left Column - Newsletter Section */}
            <motion.div className='space-y-8' variants={variants} custom={0}>
              <div>
                <motion.h1 
                  className='text-4xl md:text-6xl font-bold leading-tight bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent'
                  variants={variants}
                  custom={1}
                >
                  Let&lsquo;s grow your educational needs{' '}
                  <motion.span 
                    className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                    animate={{ 
                      backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    together
                  </motion.span>
                </motion.h1>
              </div>

              <motion.div className='space-y-6' variants={variants} custom={2}>
                <p className='text-xl md:text-2xl font-light text-gray-600 leading-relaxed'>
                  Sign up for our newsletter*
                </p>
                
                {/* Newsletter Form with Glassmorphism */}
                <motion.div 
                  className='group relative'
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <div className='absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur opacity-30 group-hover:opacity-50 transition-opacity duration-300'></div>
                  <div className='relative bg-black/90 backdrop-blur-sm border border-white/10 rounded-full p-2 shadow-2xl'>
                    <form
                      onSubmit={(e) => handleNewsLetterData(e)}
                      className='flex items-center'
                    >
                      <input
                        type='email'
                        name='newsletter_email'
                        required
                        className='flex-1 bg-transparent text-white placeholder-gray-400 px-6 py-4 focus:outline-none text-lg'
                        placeholder='Enter your email address...'
                      />
                      <motion.button
                        type='submit'
                        className='bg-white text-black px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2'
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        title='Subscribe to newsletter'
                        aria-label='Subscribe to newsletter'
                      >
                        <span>Subscribe</span>
                        <motion.svg
                          width='20'
                          height='20'
                          viewBox='0 0 15 15'
                          fill='none'
                          xmlns='http://www.w3.org/2000/svg'
                          className='ml-2'
                          animate={{ x: [0, 4, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <path
                            d='M8.14645 3.14645C8.34171 2.95118 8.65829 2.95118 8.85355 3.14645L12.8536 7.14645C13.0488 7.34171 13.0488 7.65829 12.8536 7.85355L8.85355 11.8536C8.65829 12.0488 8.34171 12.0488 8.14645 11.8536C7.95118 11.6583 7.95118 11.3417 8.14645 11.1464L11.2929 8H2.5C2.22386 8 2 7.77614 2 7.5C2 7.22386 2.22386 7 2.5 7H11.2929L8.14645 3.85355C7.95118 3.65829 7.95118 3.34171 8.14645 3.14645Z'
                            fill='currentColor'
                            fillRule='evenodd'
                            clipRule='evenodd'
                          />
                        </motion.svg>
                      </motion.button>
                    </form>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Right Column - Navigation */}
            <motion.div 
              className='flex flex-col md:flex-row gap-16 md:gap-24 justify-end'
              variants={variants}
              custom={3}
            >
              {/* Sitemap */}
              <motion.div className='space-y-6' variants={variants} custom={4}>
                <h3 className='text-2xl font-bold text-gray-900 tracking-tight'>SITEMAP</h3>
                <nav className='space-y-4'>
                  {[
                    { href: '/', label: 'Home' },
                    { href: '/who-we-are', label: 'Who We Are' },
                    { href: '/our-vision', label: 'Our Vision' },
                    { href: '/our-features', label: 'Our Features' },
                    { href: '/login', label: 'Login' },
                    { href: '/sign-up', label: 'Sign Up' },
                    { href: '/contact-us', label: 'Contact Us' },
                  ].map((item, index) => (
                    <motion.div 
                      key={item.href}
                      variants={variants}
                      custom={5 + index}
                    >
                      <Link 
                        href={item.href}
                        className='text-lg text-gray-600 hover:text-blue-600 transition-all duration-300 hover:translate-x-2 inline-block relative group'
                      >
                        <span className="relative z-10">{item.label}</span>
                        <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300 group-hover:w-full"></span>
                      </Link>
                    </motion.div>
                  ))}
                </nav>
              </motion.div>

              {/* Social Links */}
              <motion.div className='space-y-6' variants={variants} custom={12}>
                <h3 className='text-2xl font-bold text-gray-900 tracking-tight'>SOCIAL</h3>
                <nav className='space-y-4'>
                  {[
                    { href: 'https://www.linkedin.com/company/growyourneed', label: 'LinkedIn' },
                    { href: 'https://twitter.com/growyourneed', label: 'Twitter' },
                    { href: 'https://www.instagram.com/growyourneed', label: 'Instagram' },
                    { href: 'https://www.facebook.com/growyourneed', label: 'Facebook' },
                  ].map((item, index) => (
                    <motion.div 
                      key={item.href}
                      variants={variants}
                      custom={13 + index}
                    >
                      <a 
                        href={item.href}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-lg text-gray-600 hover:text-blue-600 transition-all duration-300 hover:translate-x-2 inline-block relative group underline decoration-gray-300 hover:decoration-blue-600'
                      >
                        {item.label}
                      </a>
                    </motion.div>
                  ))}
                </nav>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Animated Logo Section */}
          <motion.div 
            className='mt-24 mb-16'
            initial="hidden"
            animate="visible"
          >
            <div className='relative'>
              <div className='absolute inset-0 flex justify-center items-center'>
                <div className='w-32 h-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent'></div>
              </div>
              <div className='relative bg-white px-8'>
                <motion.div 
                  className='flex justify-center items-center space-x-6'
                  initial="hidden"
                  animate="visible"
                  variants={containerVariants}
                >
                  {['G', 'Y', 'N'].map((letter, index) => (
                    <motion.div
                      key={index}
                      custom={index}
                      variants={letterVariants}
                      className='relative'
                    >
                      <motion.div
                        className='text-7xl md:text-8xl font-black bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent drop-shadow-sm'
                        whileHover={{ 
                          scale: 1.1,
                          rotateY: 15,
                          textShadow: "0 0 20px rgba(59, 130, 246, 0.5)"
                        }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      >
                        {letter}
                      </motion.div>
                      <motion.div
                        className='absolute inset-0 text-7xl md:text-8xl font-black text-blue-600/20 blur-sm -z-10'
                        animate={{
                          scale: [1, 1.1, 1],
                          opacity: [0.2, 0.4, 0.2],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: index * 0.3,
                        }}
                      >
                        {letter}
                      </motion.div>
                    </motion.div>
                  ))}
                </motion.div>
                <motion.p 
                  className='text-center text-xl text-gray-500 font-medium mt-6 tracking-widest'
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                >
                  GROW YOUR NEED
                </motion.p>
              </div>
            </div>
          </motion.div>

          {/* Footer Bottom */}
          <motion.div 
            className='flex flex-col md:flex-row justify-between items-center pt-12 border-t border-gray-200'
            variants={variants}
            custom={17}
          >
            <motion.p 
              className='text-gray-500 font-medium'
              variants={variants}
              custom={18}
            >
              © 2025 Grow Your Need. All Rights Reserved.
            </motion.p>
            <motion.div variants={variants} custom={19}>
              <Link 
                href='/privacy-policy' 
                className='text-gray-500 font-semibold hover:text-blue-600 transition-colors duration-300'
              >
                Privacy Policy
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </footer>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </>
  );
};

export default Footer;
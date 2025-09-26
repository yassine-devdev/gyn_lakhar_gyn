import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { createElement } from 'react';

export const runtime = 'edge';

const gradients = {
  default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  light: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  dark: 'linear-gradient(135deg, #4c63d2 0%, #152331 100%)',
  education: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
} as const;

const templates = {
  default: {
    width: 1200,
    height: 630,
    fontSize: 64,
    titleMaxLength: 60,
  },
  article: {
    width: 1200,
    height: 630,
    fontSize: 48,
    titleMaxLength: 80,
  },
  profile: {
    width: 400,
    height: 400,
    fontSize: 32,
    titleMaxLength: 40,
  },
} as const;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const title = searchParams.get('title') ?? 'Grow Your Need';
    const description = searchParams.get('description') ?? 'Educational Technology Platform';
    const theme = (searchParams.get('theme') ?? 'default') as keyof typeof gradients;
    const template = (searchParams.get('template') ?? 'default') as keyof typeof templates;

    const config = templates[template] ?? templates.default;
    const gradient = gradients[theme] ?? gradients.default;
    
    const truncatedTitle = title.length > config.titleMaxLength 
      ? `${title.substring(0, config.titleMaxLength - 3)}...`
      : title;

    const truncatedDescription = description.length > 100
      ? `${description.substring(0, 97)}...`
      : description;

    // Create elements using React.createElement
    const ogImage = createElement('div', {
      style: {
        background: gradient,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '80px',
        fontFamily: 'Inter, system-ui, sans-serif',
        position: 'relative',
        color: 'white',
      },
    }, [
      createElement('div', {
        key: 'header',
        style: {
          display: 'flex',
          alignItems: 'center',
          marginBottom: '40px',
        },
      }, [
        createElement('div', {
          key: 'logo',
          style: {
            width: '60px',
            height: '60px',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '20px',
            fontSize: '24px',
            fontWeight: 'bold',
          },
        }, '🚀'),
        createElement('span', {
          key: 'brand',
          style: {
            fontSize: '28px',
            fontWeight: 600,
            opacity: 0.9,
          },
        }, 'Grow Your Need'),
      ]),
      createElement('h1', {
        key: 'title',
        style: {
          fontSize: config.fontSize,
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: '30px',
          maxWidth: '100%',
          textShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
        },
      }, truncatedTitle),
      ...(description ? [createElement('p', {
        key: 'description',
        style: {
          fontSize: '32px',
          fontWeight: 400,
          lineHeight: 1.4,
          opacity: 0.9,
          marginBottom: '40px',
          maxWidth: '80%',
        },
      }, truncatedDescription)] : []),
      createElement('div', {
        key: 'footer',
        style: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '8px',
          background: 'rgba(255, 255, 255, 0.3)',
        },
      }),
    ]);

    return new ImageResponse(
      ogImage,
      {
        width: config.width,
        height: config.height,
      }
    );
  } catch (error) {
    console.error('Error generating OG image:', error);
    
    const fallbackImage = createElement('div', {
      style: {
        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '48px',
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
      },
    }, 'Grow Your Need');

    return new ImageResponse(
      fallbackImage,
      {
        width: 1200,
        height: 630,
      }
    );
  }
}
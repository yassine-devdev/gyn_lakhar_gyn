

# Landing pages — Navigation & layout spec

This document defines the primary landing pages, navigation structure, and header layout for the public-facing site.

Navigation items (NAV_ITEMS)
- WHO.we.ARE
	- About Us
	- Our Story
	- Team
	- Mission
- OuR.VISION
	- Goals
	- Future Plans
	- Innovation
	- Impact
- OuR.FEATURES
	- Core Features
	- Tools
	- Capabilities
	- Benefits
- OuR.CONTACT
	- Contact Info
	- Support
	- Location
	- Feedback

Header layout
- Left: logo (aligned to the far left corner)
- Center / Right: navigation items (horizontal on desktop)
- Far right: primary call-to-action buttons: `Login`, `Sign up` (distinct visual styles)

Mobile behavior
- Collapsed hamburger menu for navigation
- Logo remains left; CTA(s) move into the header or into the menu depending on breakpoint

Pages (total: 6 canonical pages)
1. Home / Hero
2. About (WHO.we.ARE)
3. Vision (OuR.VISION)
4. Features (OuR.FEATURES)
5. Contact (OuR.CONTACT)
6. Sign In / Sign Up (auth flows)

Design notes
- Keep header clean — logo visually separated from navigation.
- CTAs should have clear hierarchy: `Login` (ghost/secondary) and `Sign up` (primary).
- Ensure accessible markup and keyboard navigation for the header and menu.

Analytics & SEO
- Each landing page should have open graph metadata and a canonical URL.
- Track click-throughs on NAV_ITEMS and CTA conversions (Sign-up, Contact form submissions).

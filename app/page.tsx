'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import { useGSAP } from '@gsap/react';
import Link from 'next/link';

type Group = {
  id: string;
  handle: string;
  title: string;
};

export default function Home() {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const groupsRef = useRef<HTMLAnchorElement[]>([]);

  const [groups, setGroups] = useState<Group[]>([]);
  const [width, setWidth] = useState(null);

  const [error, setError] = useState(null);

  // --------------------------------
  // 1. Fetch async data
  // --------------------------------
  useEffect(() => {
    async function fetchGroups() {
      const res = await fetch(`/api/category`);

      if (!res.ok) {
        setError('Failed to fetch categories');
      } else {
        const data = await res.json();
        setGroups(data);
      }
    }
    fetchGroups();
  }, []);

  // --------------------------------
  // 1. Applying responsiveness
  // --------------------------------
  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
      console.log(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // --------------------------------
  // 3. GSAP with useGSAP
  // --------------------------------
  useGSAP(
    () => {
      if (!groups.length) return;

      const elements = groupsRef.current;
      const carousel = carouselRef.current;
      const devWidth = width || window.innerWidth;

      const angle = 360 / elements.length;

      let radius: number, scrollLim: number;

      // Responsive radius & scroll limit based on viewport width
      switch (true) {
        case devWidth > 1200:
          radius = 450;
          scrollLim = 2000;
          break;
        case devWidth > 800:
          radius = 300;
          scrollLim = 1500;
          break;
        case devWidth > 600:
          radius = 250;
          scrollLim = 1000;
          break;
        case devWidth < 320:
          radius = 80;
          scrollLim = 800;
          break;
        default:
          radius = 150;
          scrollLim = 800;
      }

      // Position items in a 3D circle
      elements.forEach((el, i) => {
        gsap.set(el, {
          rotateY: angle * i,
          transformOrigin: `50% 50% ${-radius}px`,
          z: radius,
        });
      });

      gsap.registerPlugin(ScrollTrigger);

      gsap.to(carousel, {
        rotateY: '-=360',
        ease: 'none',

        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: `+=${scrollLim}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
        },
      });
    },
    {
      scope: heroRef, // 👈 auto-scoping & cleanup
      // dependencies: [groupsRef.current, heroRef],
      dependencies: [groups],
    },
  );

  // --------------------------------
  // 3. Reset refs before render
  // --------------------------------
  groupsRef.current = [];

  return (
    <>
      <div className="hero-title">Explore Our Collection</div>

      {error && <div className="error">{error}</div>}

      {!error && (
        <div className="hero" ref={heroRef}>
          <div className="carousel" ref={carouselRef}>
            {groups.map((group, i) => (
              <Link
                href={`/shop/${group.handle}`}
                key={group.id}
                className="group"
                ref={(el) => {
                  if (el) groupsRef.current[i] = el;
                }}
              >
                <img src={`/images/${group.handle}.png`} alt={group.handle} />
                <div className="label">{group.title}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <video className="bg-video" src="/bg_vid.mp4" muted loop autoPlay></video>
    </>
  );
}

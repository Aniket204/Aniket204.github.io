import { useEffect } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { initSmoothScroll } from './lib/scroll';
import { onReady } from './lib/events';
import { Background } from './components/Background';
import { Boot } from './components/Boot';
import { Cursor } from './components/Cursor';
import { Nav } from './components/Nav';
import { Hud } from './components/Hud';
import { CommandPalette } from './components/CommandPalette';
import { Toaster } from './components/Toaster';
import { Hero } from './sections/Hero/Hero';
import { About } from './sections/About/About';
import { FocusMarquee } from './components/Marquee';
import { StackLab } from './sections/StackLab/StackLab';
import { Experience } from './sections/Experience/Experience';
import { Projects } from './sections/Projects/Projects';
import { Contact } from './sections/Contact/Contact';

export function App() {
  useEffect(() => initSmoothScroll(), []);

  // Re-measure every ScrollTrigger once fonts and the boot overlay are done,
  // so pinned sections created in different components line up correctly.
  useEffect(() => {
    let raf = 0;
    const refresh = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    };
    document.fonts?.ready.then(refresh);
    const off = onReady(refresh);
    window.addEventListener('load', refresh);
    return () => {
      off();
      window.removeEventListener('load', refresh);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#about">Skip to content</a>
      <Background />
      <Boot />
      <Nav />
      <Hud />
      <main id="main">
        <Hero />
        <About />
        <FocusMarquee />
        <StackLab />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <CommandPalette />
      <Toaster />
      <Cursor />
    </>
  );
}

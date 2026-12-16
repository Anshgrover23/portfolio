'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { HOME_SECTION_IDS } from '@/hooks/useActiveSection';
import { analyticsEnabled, capture, startAnalytics } from '@/lib/analytics';

const profiles = new Map([
  ['https://github.com/Anshgrover23', 'github'],
  ['https://www.linkedin.com/in/anshgrover23', 'linkedin'],
  ['https://x.com/Anshgrover23', 'x'],
  ['https://algora.io/Anshgrover23', 'algora'],
  ['https://topmate.io/anshgrover', 'topmate'],
]);

function trackClick({ target }: MouseEvent) {
  if (!(target instanceof Element)) return;
  const link = target.closest('a');
  if (!link) return;

  const { protocol, origin, pathname, hash } = link;
  // Only report known destinations. Never capture link text or mailto contents.
  if (
    protocol === 'mailto:' ||
    link.href === 'https://cal.com/anshgrover/meeting'
  ) {
    capture('contact_clicked', {
      method: protocol === 'mailto:' ? 'email' : 'booking',
    });
    return;
  }

  const profile = profiles.get(link.href.replace(/\/$/, ''));
  if (profile) {
    capture('social_clicked', { profile });
    return;
  }

  if (link.dataset.project) {
    capture('project_clicked', {
      project: link.dataset.project,
      destination: link.hostname,
    });
    return;
  }
  if (origin !== location.origin) return;

  const section = HOME_SECTION_IDS.find(id => hash === '#' + id);
  if (pathname === '/' && section) {
    capture('section_clicked', { section });
  } else if (pathname === '/ansh-resume.pdf') {
    capture(link.download ? 'resume_download_clicked' : 'resume_opened');
  } else if (pathname === '/resume') {
    capture('resume_clicked');
  } else if (/^\/(projects|work|blog)(\/|$)/.test(pathname)) {
    const [, area, slug] = pathname.split('/');
    if (area === 'projects' && !slug) {
      capture('section_clicked', { section: 'experience' });
    } else if (area === 'work') {
      capture('project_clicked', { project: slug, destination: 'case_study' });
    } else if (area === 'projects') {
      capture('experience_clicked', { company: slug });
    } else {
      capture('writing_clicked', { article: slug || 'index' });
    }
  }
}

function observeSections() {
  // Ignore sections that flash past during a smooth scroll to a later anchor.
  const pending = new Map<Element, number>();
  const observer = new IntersectionObserver(
    entries => {
      for (const { target, isIntersecting } of entries) {
        clearTimeout(pending.get(target));
        pending.delete(target);
        if (!isIntersecting) continue;
        pending.set(
          target,
          window.setTimeout(() => {
            capture('section_viewed', { section: target.id });
            observer.unobserve(target);
            pending.delete(target);
          }, 400)
        );
      }
    },
    { rootMargin: '-80px 0px -80px 0px' }
  );

  for (const id of HOME_SECTION_IDS) {
    const section = document.getElementById(id);
    if (section && id !== 'home') observer.observe(section);
  }
  return () => {
    observer.disconnect();
    pending.forEach(timer => clearTimeout(timer));
  };
}

export function PortfolioAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!analyticsEnabled()) return;
    startAnalytics();
    document.addEventListener('click', trackClick, true);
    return () => document.removeEventListener('click', trackClick, true);
  }, []);

  useEffect(() => {
    if (!analyticsEnabled()) return;
    capture('$pageview');
    if (pathname === '/') return observeSections();
  }, [pathname]);

  return null;
}

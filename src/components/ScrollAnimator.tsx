"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* Admin panels are in; admin tables are not. Figures you are scanning
   should be on screen the moment you scroll to them, not fade in under
   your eyes. */
const targets = '[data-reveal], [data-stagger] > *, [data-anim], main .section-heading, main .product-card, main .occasion-card, main .step-card, main .value-card, main .faq-item, main .review-card, .admin-content > .admin-module, .admin-content > .admin-top, .admin-stats, .setup-block';
export default function ScrollAnimator() {
  const pathname = usePathname();
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('ga-motion-in');
        io.unobserve(entry.target);
      }
    }, {threshold: 0.01});
    const scan = () => {
      document.querySelectorAll(targets).forEach(el => {
        if (seen.has(el) || el.closest('.admin-table, .admin-table-wrap, .admin-side, .unified-side, .reveal, .reveal-group, .drawer, .site-header, .footer, [data-no-anim]')) return;
        seen.add(el);
        io.observe(el);
      });
    };
    scan();
    let frame = 0;
    const observer = new MutationObserver(() => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan(); }); });
    observer.observe(document.body, {childList:true, subtree:true});
    return () => { observer.disconnect(); io.disconnect(); cancelAnimationFrame(frame); };
  }, [pathname]);
  return null;
}

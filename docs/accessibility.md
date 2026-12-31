# Accessibility checklist

Use this checklist when changing the catalog or adding a live demo.

- [ ] **Keyboard:** Provide a skip link to the main catalog. Check that Tab and Shift+Tab follow the reading order. Use native buttons for actions (Enter or Space) and links for navigation (Enter). Keep focus on the active control when search, filter, or sort updates the results.
- [ ] **Focus:** Keep a clear `:focus-visible` indicator in both themes. Make sure sticky controls and clipped card edges don't hide it.
- [ ] **Detail drawer:** If modal, name it from its heading, move focus inside on open, keep Tab inside, and make the background inert. Support Escape and a visible Close button. Return focus to the opener, or to a catalog control if the opener is gone. Don't trap focus in a non-modal drawer.
- [ ] **Reduced motion:** Honor `prefers-reduced-motion` in CSS and JavaScript. Replace parallax, loops, and sliding transitions with static states that still convey feedback. Make looping previews user-started and pausable; avoid flashing.
- [ ] **Contrast:** In light and dark themes, check the lowest contrast over gradients and translucent surfaces: at least 4.5:1 for normal text and 3:1 for large text and essential control and state indicators. Don't use color alone to convey state.
- [ ] **Semantics:** Use landmarks and logical headings. Label search, filters, sort, and icon-only controls. Expose pressed or expanded states as appropriate. Announce result counts, empty states, and demo confirmations with a polite status region without moving focus.
- [ ] **Live demos:** Separate the details button from the demo controls. Make hover-only content reachable with keyboard and touch; offer buttons as an alternative to drag or swipe. Hide decorative layers from assistive technology and provide text values for meaningful charts or progress.

**Quick check:** Without a mouse, search, filter, use a demo, then open and dismiss its details. Check where focus returns. Repeat in both themes and with reduced motion enabled. Spot-check control labels and announcements with a screen reader.

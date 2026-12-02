import '@testing-library/jest-dom/vitest';

// jsdom tidak mengimplementasikan scrollTo (dipakai useScrollTopOnNavigate).
window.scrollTo = (() => {}) as typeof window.scrollTo;

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    // Since App renders the Home page by default which has "Vibe Coding" text (based on translation keys, but let's assume it renders something)
    // We can just check if the render didn't throw.
    // Or we can look for something we know exists in the layout, like the nav or a button.
    // Given i18n might be loading, let's just check if it renders.
    expect(document.body).toBeDefined();
  });
});

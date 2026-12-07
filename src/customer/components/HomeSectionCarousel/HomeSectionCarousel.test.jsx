import { render, screen } from '@testing-library/react';
import { getVisibleItemCount } from './HomeSectionCarousel';
import HomeSectionCarousel from './HomeSectionCarousel';

describe('getVisibleItemCount', () => {
  it('matches the carousel breakpoints on mobile, tablet, and desktop', () => {
    expect(getVisibleItemCount(390)).toBe(1);
    expect(getVisibleItemCount(768)).toBe(3);
    expect(getVisibleItemCount(1440)).toBe(5.5);
  });
});

test('keeps an empty section compact and preserves its heading', () => {
  const { container } = render(
    <HomeSectionCarousel data={[]} sectionName="Women's Jackets" />,
  );

  expect(screen.getByRole('heading', { name: "Women's Jackets" })).toBeInTheDocument();
  expect(screen.getByText('No products currently available.')).toBeInTheDocument();
  expect(container.firstChild).toHaveClass('rounded-lg', 'border-dashed');
});

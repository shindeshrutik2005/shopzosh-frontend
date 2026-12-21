import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import ScrollManager from './ScrollManager';

function TestLayout() {
  const navigate = useNavigate();

  return (
    <div>
      <ScrollManager />
      <nav>
        <Link to="/">Home Link</Link>
        <Link to="/about">About Link</Link>
        <Link to="/product/153#reviews">Reviews Anchor Link</Link>
        <button type="button" onClick={() => navigate('/about')}>
          Go About
        </button>
        <button type="button" onClick={() => navigate('/women/clothing/dresses')}>
          Dresses Category
        </button>
        <button
          type="button"
          onClick={() => navigate({ pathname: '/women/clothing/dresses', search: '?color=Blue&page=1' })}
        >
          Filter Color
        </button>
        <button
          type="button"
          onClick={() => navigate({ pathname: '/women/clothing/dresses', search: '?page=2' })}
        >
          Next Page
        </button>
      </nav>
      <Routes>
        <Route path="/" element={<div>Home Page</div>} />
        <Route path="/about" element={<div>About Page</div>} />
        <Route path="/women/clothing/dresses" element={<div>Dresses Page</div>} />
        <Route
          path="/product/153"
          element={
            <div>
              <div>Product 153</div>
              <section id="reviews">Reviews Section</section>
            </div>
          }
        />
      </Routes>
    </div>
  );
}

describe('ScrollManager', () => {
  let scrollToSpy;

  beforeEach(() => {
    scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    scrollToSpy.mockRestore();
  });

  test('scrolls to top on page change and same-page link click, but not on filters, pagination, or hash anchors', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <TestLayout />
      </MemoryRouter>,
    );

    scrollToSpy.mockClear();

    // Navigate to another route -> scrolls to top
    fireEvent.click(screen.getByText('About Link'));
    expect(scrollToSpy).toHaveBeenCalledTimes(1);

    scrollToSpy.mockClear();

    // Click link to the same current page (/about) -> scrolls to top
    fireEvent.click(screen.getByText('Go About'));
    expect(scrollToSpy).toHaveBeenCalledTimes(1);

    scrollToSpy.mockClear();

    // Navigate to dresses listing -> scrolls to top
    fireEvent.click(screen.getByText('Dresses Category'));
    expect(scrollToSpy).toHaveBeenCalledTimes(1);

    scrollToSpy.mockClear();

    // Updating filters and pagination -> does NOT scroll to top
    fireEvent.click(screen.getByText('Filter Color'));
    fireEvent.click(screen.getByText('Next Page'));
    expect(scrollToSpy).not.toHaveBeenCalled();

    // Clicking category link back to clean /women/clothing/dresses -> scrolls to top
    fireEvent.click(screen.getByText('Dresses Category'));
    expect(scrollToSpy).toHaveBeenCalledTimes(1);

    scrollToSpy.mockClear();

    // Hash section navigation -> does NOT force scrollWindowToTop
    fireEvent.click(screen.getByText('Reviews Anchor Link'));
    expect(scrollToSpy).not.toHaveBeenCalled();
  });
});

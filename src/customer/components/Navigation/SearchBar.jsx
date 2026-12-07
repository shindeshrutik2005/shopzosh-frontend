import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import MagnifyingGlassIcon from '@heroicons/react/24/outline/MagnifyingGlassIcon';
import XMarkIcon from '@heroicons/react/24/outline/XMarkIcon';
import ChevronDownIcon from '@heroicons/react/24/outline/ChevronDownIcon';
import { api } from '../../../config/apiConfig';

const RECENT_SEARCHES_KEY = 'shopzosh_recent_searches';

export default function SearchBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounceRef = useRef(null);
  const lastFetchRef = useRef(0);

  useEffect(() => {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored));
      } catch {
        setRecentSearches([]);
      }
    }
  }, []);

  const saveRecentSearch = (search) => {
    const trimmed = search.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...recentSearches.filter((s) => s !== trimmed)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  const handleSearch = (searchQuery) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    saveRecentSearch(trimmed);
    setQuery('');
    setShowDropdown(false);
    setSelectedIndex(-1);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`, { replace: true });
  };

  const fetchSuggestions = async (searchQuery) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const fetchId = Date.now();
    lastFetchRef.current = fetchId;
    try {
      const response = await api.get('/api/products/search/suggestions', {
        params: { query: trimmed },
      });
      if (fetchId === lastFetchRef.current) {
        const data = response.data || [];
        const uniqueSuggestions = [...new Set(data)].slice(0, 10);
        setSuggestions(uniqueSuggestions);
        setSelectedIndex(-1);
      }
    } catch {
      if (fetchId === lastFetchRef.current) {
        setSuggestions([]);
        setSelectedIndex(-1);
      }
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    setSelectedIndex(-1);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 200);
  };

  const handleFocus = () => {
    if (query.trim() || recentSearches.length > 0) {
      setShowDropdown(true);
    }
  };

  const handleBlur = () => {
    setTimeout(() => setShowDropdown(false), 200);
  };

  const handleKeyDown = (e) => {
    const items = suggestions.length > 0 ? suggestions : recentSearches;
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + items.length) % items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = selectedIndex >= 0 ? items[selectedIndex] : query;
      handleSearch(selected);
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setSelectedIndex(-1);
      inputRef.current?.blur();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSearch(suggestion);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const showDropdownContent = showDropdown && (suggestions.length > 0 || recentSearches.length > 0);

  return (
    <div className="relative hidden lg:block w-full min-w-[430px] max-w-[782px]">
      <div className="relative">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder="Search for products, brands and more"
            className="w-full h-10 pl-10 pr-12 rounded-full border border-gray-200 bg-gray-50 text-gray-900 placeholder-gray-500 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition-all"
            autoComplete="off"
            aria-label="Search products"
            aria-autocomplete="list"
            aria-controls="search-suggestions"
            aria-expanded={showDropdownContent}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Clear search"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          )}
        </div>

        {showDropdownContent && (
          <div
            ref={dropdownRef}
            id="search-suggestions"
            role="listbox"
            className="absolute left-0 right-0 top-full z-50 mt-2 w-full rounded-xl border border-gray-200 bg-white shadow-lg ring-1 ring-black/5 overflow-hidden"
          >
            {suggestions.length > 0 && (
              <>
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  Suggestions
                </div>
                <ul role="listbox" className="max-h-60 overflow-y-auto">
                  {suggestions.map((suggestion, index) => (
                    <li
                      key={suggestion}
                      role="option"
                      aria-selected={selectedIndex === index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`px-3 py-2.5 text-sm text-gray-900 cursor-pointer select-none transition-colors ${
                        selectedIndex === index ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <MagnifyingGlassIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <span>{suggestion}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {recentSearches.length > 0 && suggestions.length === 0 && (
              <>
                <div className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <span>Recent searches</span>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem(RECENT_SEARCHES_KEY);
                      setRecentSearches([]);
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700"
                  >
                    Clear
                  </button>
                </div>
                <ul role="listbox" className="max-h-40 overflow-y-auto">
                  {recentSearches.map((search, index) => (
                    <li
                      key={search}
                      role="option"
                      aria-selected={selectedIndex === index}
                      onClick={() => handleSuggestionClick(search)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`px-3 py-2.5 text-sm text-gray-900 cursor-pointer select-none transition-colors ${
                        selectedIndex === index ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <MagnifyingGlassIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <span>{search}</span>
                        <ChevronDownIcon className="ml-auto h-4 w-4 text-gray-300" />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {query && suggestions.length === 0 && recentSearches.length === 0 && (
              <div className="px-3 py-4 text-center text-sm text-gray-500">
                No suggestions found for &ldquo;{query}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Type definitions for the API response
interface Country {
  name: {
    common: string;
    official: string;
  };
  population: number;
  region: string;
  capital: string[];
  flags: {
    png: string;
    svg: string;
    alt: string;
  };
  cca2: string;
}

const regions = ["Africa", "Americas", "Asia", "Europe", "Oceania"];

export default function Home() {
  const router = useRouter();
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    setIsDarkMode(initialTheme === 'dark');
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  // Fetch countries data from API
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('https://restcountries.com/v3.1/independent?status=true');
        
        if (!response.ok) {
          throw new Error('Failed to fetch countries data');
        }
        
        const data = await response.json();
        setCountries(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  // Toggle theme function
  const toggleTheme = () => {
    const newTheme = isDarkMode ? 'light' : 'dark';
    setIsDarkMode(!isDarkMode);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const filteredCountries = countries.filter(country => {
    const matchesSearch = country.name.common.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = !selectedRegion || country.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  // Format population number with commas
  const formatPopulation = (population: number) => {
    return population.toLocaleString();
  };

  // Navigate to country detail page
  const navigateToCountry = (countryName: string) => {
    router.push(`/country/${encodeURIComponent(countryName)}`);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
      {/* Header */}
      <header className="shadow-lg" style={{ backgroundColor: 'var(--header-bg)', boxShadow: 'var(--shadow)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-lg sm:text-2xl font-bold">Where in the world?</h1>
            <button 
              onClick={toggleTheme}
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold hover:opacity-80 transition-opacity"
            >
              <span className="text-lg sm:text-xl">{isDarkMode ? '🌙' : '☀️'}</span>
              <span className="hidden sm:inline">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Search and Filter Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
          {/* Search Bar */}
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5" style={{ color: 'var(--text-secondary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search for a country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              style={{ 
                backgroundColor: 'var(--input-bg)', 
                color: 'var(--foreground)',
                border: `1px solid var(--border-color)`,
                boxShadow: 'var(--shadow)'
              }}
            />
          </div>

          {/* Region Filter Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center justify-between w-48 px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 hover:opacity-90 transition-opacity"
              style={{ 
                backgroundColor: 'var(--input-bg)', 
                color: 'var(--foreground)',
                border: `1px solid var(--border-color)`,
                boxShadow: 'var(--shadow)'
              }}
            >
              <span>{selectedRegion || "Filter by Region"}</span>
              <svg className={`h-4 w-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {isDropdownOpen && (
              <div 
                className="absolute top-full left-0 w-full mt-1 rounded-md shadow-lg z-10"
                style={{ 
                  backgroundColor: 'var(--input-bg)', 
                  border: `1px solid var(--border-color)`,
                  boxShadow: 'var(--shadow)'
                }}
              >
                {regions.map((region) => (
                  <button
                    key={region}
                    onClick={() => {
                      setSelectedRegion(region);
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:opacity-80 transition-opacity first:rounded-t-md last:rounded-b-md"
                    style={{ color: 'var(--foreground)' }}
                  >
                    {region}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div 
              className="inline-block animate-spin rounded-full h-12 w-12 border-b-2"
              style={{ borderColor: 'var(--foreground)' }}
            ></div>
            <p className="text-lg mt-4" style={{ color: 'var(--text-secondary)' }}>Loading countries...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 text-lg">Error: {error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Countries Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8">
            {filteredCountries.map((country) => (
              <div 
                key={country.cca2} 
                className="rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
                style={{ 
                  backgroundColor: 'var(--card-bg)', 
                  boxShadow: 'var(--shadow)'
                }}
                onClick={() => navigateToCountry(country.name.common)}
              >
                {/* Flag */}
                <div className="h-40 sm:h-48 flex items-center justify-center overflow-hidden">
                  <img 
                    src={country.flags.png} 
                    alt={country.flags.alt}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to emoji flag if image fails to load
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<div class="text-4xl sm:text-6xl">🏳️</div>`;
                      }
                    }}
                  />
                </div>
                
                {/* Country Info */}
                <div className="p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4" style={{ color: 'var(--foreground)' }}>
                    {country.name.common}
                  </h3>
                  <div className="space-y-1 text-xs sm:text-sm">
                    <p style={{ color: 'var(--foreground)' }}>
                      <span className="font-semibold">Population:</span> {formatPopulation(country.population)}
                    </p>
                    <p style={{ color: 'var(--foreground)' }}>
                      <span className="font-semibold">Region:</span> {country.region}
                    </p>
                    <p style={{ color: 'var(--foreground)' }}>
                      <span className="font-semibold">Capital:</span> {country.capital.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && !error && filteredCountries.length === 0 && (
          <div className="text-center py-12">
            <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>No countries found matching your search criteria.</p>
          </div>
        )}
      </main>
    </div>
  );
}

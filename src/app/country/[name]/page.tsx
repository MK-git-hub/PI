'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';

// Type definitions for the API response
interface Country {
  name: {
    common: string;
    official: string;
    nativeName: {
      [key: string]: {
        official: string;
        common: string;
      };
    };
  };
  population: number;
  region: string;
  subregion: string;
  capital: string[];
  tld: string[];
  currencies: {
    [key: string]: {
      name: string;
      symbol: string;
    };
  };
  languages: {
    [key: string]: string;
  };
  borders: string[];
  flags: {
    png: string;
    svg: string;
    alt: string;
  };
  cca3: string;
}

export default function CountryDetail({ params }: { params: Promise<{ name: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [country, setCountry] = useState<Country | null>(null);
  const [borderCountries, setBorderCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    setIsDarkMode(initialTheme === 'dark');
    document.documentElement.setAttribute('data-theme', initialTheme);
  }, []);

  // Fetch country data
  useEffect(() => {
    const fetchCountry = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Decode the country name from URL
        const countryName = decodeURIComponent(resolvedParams.name);
        
        // Fetch country data
        const response = await fetch(`https://restcountries.com/v3.1/name/${countryName}?fullText=true`);
        
        if (!response.ok) {
          throw new Error('Country not found');
        }
        
        const data = await response.json();
        const countryData = data[0];
        setCountry(countryData);

        // Fetch border countries if they exist
        if (countryData.borders && countryData.borders.length > 0) {
          const borderResponse = await fetch(`https://restcountries.com/v3.1/alpha?codes=${countryData.borders.join(',')}`);
          if (borderResponse.ok) {
            const borderData = await borderResponse.json();
            setBorderCountries(borderData);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchCountry();
  }, [resolvedParams.name]);

  // Toggle theme function
  const toggleTheme = () => {
    const newTheme = isDarkMode ? 'light' : 'dark';
    setIsDarkMode(!isDarkMode);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  // Format population number with commas
  const formatPopulation = (population: number) => {
    return population.toLocaleString();
  };

  // Get native name
  const getNativeName = (nativeName: any) => {
    const firstKey = Object.keys(nativeName)[0];
    return nativeName[firstKey]?.common || '';
  };

  // Get currencies
  const getCurrencies = (currencies: any) => {
    return Object.values(currencies).map((currency: any) => currency.name).join(', ');
  };

  // Get languages
  const getLanguages = (languages: any) => {
    return Object.values(languages).join(', ');
  };

  // Navigate to border country
  const navigateToCountry = (countryName: string) => {
    router.push(`/country/${encodeURIComponent(countryName)}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
        <div className="text-center py-12">
          <div 
            className="inline-block animate-spin rounded-full h-12 w-12 border-b-2"
            style={{ borderColor: 'var(--foreground)' }}
          ></div>
          <p className="text-lg mt-4" style={{ color: 'var(--text-secondary)' }}>Loading country details...</p>
        </div>
      </div>
    );
  }

  if (error || !country) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
        <div className="text-center py-12">
          <p className="text-red-500 text-lg">Error: {error || 'Country not found'}</p>
          <button 
            onClick={() => router.back()} 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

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
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-6 py-2 rounded-md hover:opacity-80 transition-opacity mb-8 sm:mb-12"
          style={{ 
            backgroundColor: 'var(--card-bg)', 
            boxShadow: 'var(--shadow)',
            border: `1px solid var(--border-color)`
          }}
        >
          <span className="text-xl">←</span>
          Back
        </button>

        {/* Country Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start lg:items-center">
          {/* Flag */}
          <div className="w-full order-1 lg:order-1">
            <img 
              src={country.flags.png} 
              alt={country.flags.alt}
              className="w-full h-auto rounded-lg shadow-lg max-w-md mx-auto lg:max-w-none"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                const parent = target.parentElement;
                if (parent) {
                  parent.innerHTML = '<div class="w-full h-64 bg-gray-300 rounded-lg flex items-center justify-center text-6xl">🏳️</div>';
                }
              }}
            />
          </div>

          {/* Country Information */}
          <div className="space-y-6 order-2 lg:order-2">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">{country.name.common}</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Left Column */}
              <div className="space-y-2">
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Native Name:</span> {getNativeName(country.name.nativeName)}
                </p>
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Population:</span> {formatPopulation(country.population)}
                </p>
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Region:</span> {country.region}
                </p>
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Sub Region:</span> {country.subregion}
                </p>
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Capital:</span> {country.capital.join(', ')}
                </p>
              </div>

              {/* Right Column */}
              <div className="space-y-2">
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Top Level Domain:</span> {country.tld.join(', ')}
                </p>
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Currencies:</span> {getCurrencies(country.currencies)}
                </p>
                <p className="text-sm sm:text-base">
                  <span className="font-semibold">Languages:</span> {getLanguages(country.languages)}
                </p>
              </div>
            </div>

            {/* Border Countries */}
            {borderCountries.length > 0 && (
              <div className="mt-6 sm:mt-8">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <span className="font-semibold text-sm sm:text-base">Border Countries:</span>
                  <div className="flex flex-wrap gap-2">
                    {borderCountries.map((borderCountry) => (
                      <button
                        key={borderCountry.cca3}
                        onClick={() => navigateToCountry(borderCountry.name.common)}
                        className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-md hover:opacity-80 transition-opacity text-xs sm:text-sm"
                        style={{ 
                          backgroundColor: 'var(--card-bg)', 
                          boxShadow: 'var(--shadow)',
                          border: `1px solid var(--border-color)`
                        }}
                      >
                        {borderCountry.name.common}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  eduImpactApi,
  isMockApiEnabled,
  setMockApiEnabled,
} from '../services/eduImpactApi';
import type { Country } from '../types';

interface FilterContextValue {
  selectedCountry: string;
  setSelectedCountry: (iso3: string) => void;
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  availableYears: number[];
  countries: Country[];
  countriesLoading: boolean;
  mockMode: boolean;
  toggleMockMode: (enabled: boolean) => void;
  resetFilters: () => void;
}

const DEFAULT_YEARS = [2020, 2019, 2018, 2017, 2016, 2015, 2010];

const FilterContext = createContext<FilterContextValue | undefined>(undefined);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<number>(2020);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countriesLoading, setCountriesLoading] = useState<boolean>(true);
  const [mockMode, setMockMode] = useState<boolean>(isMockApiEnabled());

  useEffect(() => {
    let active = true;
    setCountriesLoading(true);
    eduImpactApi
      .getCountries()
      .then((res) => {
        if (active) {
          setCountries(res.data);
        }
      })
      .catch(() => {
        if (active) setCountries([]);
      })
      .finally(() => {
        if (active) setCountriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mockMode]);

  const toggleMockMode = (enabled: boolean) => {
    setMockApiEnabled(enabled);
    setMockMode(enabled);
  };

  const resetFilters = () => {
    setSelectedCountry('ALL');
    setSelectedYear(2020);
  };

  return (
    <FilterContext.Provider
      value={{
        selectedCountry,
        setSelectedCountry,
        selectedYear,
        setSelectedYear,
        availableYears: DEFAULT_YEARS,
        countries,
        countriesLoading,
        mockMode,
        toggleMockMode,
        resetFilters,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return ctx;
}

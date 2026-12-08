import { useEffect, useState } from 'react';
import { Suggestions } from '@/types';
import { subscribeToSuggestions } from '@/services/suggestions';

const EMPTY: Suggestions = {
  memberNames: [],
  hospitals: [],
  departments: [],
  doctors: [],
};

/**
 * Aileye ait autocomplete önerilerini real-time dinler.
 */
export function useSuggestions(familyCode: string | null) {
  const [suggestions, setSuggestions] = useState<Suggestions>(EMPTY);

  useEffect(() => {
    if (!familyCode) {
      setSuggestions(EMPTY);
      return;
    }
    const unsubscribe = subscribeToSuggestions(familyCode, setSuggestions);
    return () => unsubscribe();
  }, [familyCode]);

  return suggestions;
}
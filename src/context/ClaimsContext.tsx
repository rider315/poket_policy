import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {createClaim, fetchClaims} from '../api/mockApi';
import type {Claim, ClaimDraft} from '../types';
import {mergeClaims} from '../utils/mergeClaims';

/**
 * Owns the list of claims while the customer is signed in.
 *
 * This provider is mounted *inside* the signed-in part of the tree (see
 * `RootNavigator`), so signing out unmounts it and every claim raised during
 * the session disappears with it. That is how "logout clears state" is met
 * without any manual reset code.
 */

/**
 * How long a freshly submitted claim sits at `Submitted` before the mock
 * backend moves it to `Under review`. Only there to make the timeline visibly
 * progress during a demo.
 */
const REVIEW_PICKUP_DELAY_MS = 8000;

interface ClaimsContextValue {
  claims: Claim[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  reload: () => void;
  /** Resolves with the stored claim so the caller can navigate to it. */
  submitClaim: (draft: ClaimDraft) => Promise<Claim>;
  claimsForPolicy: (policyId: string) => Claim[];
  findClaim: (claimId: string) => Claim | undefined;
}

const ClaimsContext = createContext<ClaimsContextValue | undefined>(undefined);

export function ClaimsProvider({children}: {children: React.ReactNode}) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Pending "move to review" timers, cleared when the provider unmounts. */
  const reviewTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const load = useCallback(async (mode: 'initial' | 'refresh') => {
    if (mode === 'refresh') {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const loaded = await fetchClaims();
      // Merged rather than replaced, so a refresh keeps the claims raised
      // during this session. See `mergeClaims` for why.
      setClaims(previous => mergeClaims(previous, loaded));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'We could not load your claims.',
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load('initial');
    return () => {
      reviewTimersRef.current.forEach(clearTimeout);
      reviewTimersRef.current = [];
    };
  }, [load]);

  const reload = useCallback(() => {
    load('refresh');
  }, [load]);

  /** Appends an `Under review` event to one claim. */
  const moveToReview = useCallback((claimId: string) => {
    setClaims(previous =>
      previous.map(claim => {
        const alreadyMoved = claim.id !== claimId || claim.status !== 'Submitted';
        if (alreadyMoved) {
          return claim;
        }
        return {
          ...claim,
          status: 'Under review',
          timeline: [
            ...claim.timeline,
            {
              status: 'Under review',
              at: new Date().toISOString(),
              note: 'Assigned to a claims officer for assessment.',
            },
          ],
        };
      }),
    );
  }, []);

  const submitClaim = useCallback(
    async (draft: ClaimDraft) => {
      const claim = await createClaim(draft);
      setClaims(previous => [claim, ...previous]);

      const timer = setTimeout(
        () => moveToReview(claim.id),
        REVIEW_PICKUP_DELAY_MS,
      );
      reviewTimersRef.current.push(timer);

      return claim;
    },
    [moveToReview],
  );

  const claimsForPolicy = useCallback(
    (policyId: string) => claims.filter(claim => claim.policyId === policyId),
    [claims],
  );

  const findClaim = useCallback(
    (claimId: string) => claims.find(claim => claim.id === claimId),
    [claims],
  );

  const value = useMemo(
    () => ({
      claims,
      isLoading,
      isRefreshing,
      error,
      reload,
      submitClaim,
      claimsForPolicy,
      findClaim,
    }),
    [
      claims,
      isLoading,
      isRefreshing,
      error,
      reload,
      submitClaim,
      claimsForPolicy,
      findClaim,
    ],
  );

  return (
    <ClaimsContext.Provider value={value}>{children}</ClaimsContext.Provider>
  );
}

export function useClaims(): ClaimsContextValue {
  const context = useContext(ClaimsContext);
  if (!context) {
    throw new Error('useClaims must be used inside a ClaimsProvider');
  }
  return context;
}

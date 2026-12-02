import type {NavigatorScreenParams} from '@react-navigation/native';

/**
 * Route names and their parameters, in one place.
 *
 * Screens import these so `navigation.navigate(...)` and `route.params` are
 * both type checked, and a renamed route fails at compile time instead of at
 * runtime.
 */

export type PoliciesStackParamList = {
  PolicyList: undefined;
  PolicyDetail: {policyId: string};
  RaiseClaim: {policyId: string; policyNumber: string; policyTitle: string};
};

export type ClaimsStackParamList = {
  ClaimsList: undefined;
  ClaimDetail: {claimId: string};
};

export type AppTabParamList = {
  PoliciesTab: NavigatorScreenParams<PoliciesStackParamList>;
  ClaimsTab: NavigatorScreenParams<ClaimsStackParamList>;
};

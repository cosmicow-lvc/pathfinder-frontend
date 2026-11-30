import { gql } from '@apollo/client';

export const OPTIMIZE_MUTATION = gql`
  mutation OptimizeRoute($input: OptimizeRouteInput!) {
    optimizeRoute(input: $input) { orderedStops { cityId cityName order distanceKm } totalDistanceKm totalDurationMinutes estimatedCost criteria }
  }
`;

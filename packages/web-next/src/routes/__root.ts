import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router';

import type { Collections } from '#lib/collections';

export type RouterContext = {
  queryClient: QueryClient;
  collections: Collections;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
});

import { createRouter } from '@octanejs/tanstack-router/compiled';
import { routeTree } from './routeTree.gen';

export function getRouter() {
	return createRouter({ routeTree, scrollRestoration: true, defaultPreload: 'intent' });
}

declare module '@octanejs/tanstack-router/compiled' {
	interface Register { router: ReturnType<typeof getRouter> }
}

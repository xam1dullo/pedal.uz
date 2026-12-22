import { createFileRoute } from '@octanejs/tanstack-router/compiled';
import { NotFound } from './__root.tsrx';

export const Route = createFileRoute('/404')({
	head: () => ({ meta: [{ title: 'Sahifa topilmadi | pedal' }, { name: 'robots', content: 'noindex' }] }),
	component: NotFound,
});

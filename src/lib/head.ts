const SITE = 'https://pedal.uz';

export function pageHead(path: string, title: string, description: string) {
	const url = SITE + (path === '/' ? '/' : path);
	return {
		meta: [
			{ title },
			{ name: 'description', content: description },
			{ property: 'og:title', content: title },
			{ property: 'og:description', content: description },
			{ property: 'og:url', content: url },
			{ property: 'og:type', content: 'website' },
			{ property: 'og:locale', content: 'uz_UZ' },
			{ property: 'og:image', content: SITE + '/og.png' },
			{ name: 'twitter:card', content: 'summary_large_image' },
		],
		links: [{ rel: 'canonical', href: url }],
	};
}

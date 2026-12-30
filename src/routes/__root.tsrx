import { Body, Head, HeadContent, Html, Link, Outlet, Scripts, createRootRoute } from '@octanejs/tanstack-router/compiled';
import css from '../styles/app.css?url';
import { DEMO_URL, PRODUCT_URL } from '../lib/automaktab.ts';

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ name: 'theme-color', content: '#3a3d42' },
		],
		links: [
			{ rel: 'preload', href: '/fonts/barlow-condensed-700.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
			{ rel: 'preload', href: '/fonts/barlow-400.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
			{ rel: 'stylesheet', href: css },
			{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
		],
	}),
	shellComponent: RootDocument,
	component: Layout,
	notFoundComponent: NotFound,
});

function RootDocument(props: { children?: unknown }) @{
	<Html lang="uz">
		<Head><HeadContent /></Head>
		<Body>{props.children}<Scripts /></Body>
	</Html>
}

function Layout() @{
	<>
		<a class="skip" href="#asosiy">Asosiy qismga oʻtish</a>
		<header class="top">
			<Link to="/" class="logo" aria-label="pedal, bosh sahifa">pedal</Link>
			<nav aria-label="Asosiy">
				<a href="/#trenajyor">Trenajyor</a>
				<Link to="/mashqlar">12 mashq</Link>
				<Link to="/savollar">Savollar</Link>
			</nav>
			<a class="btn top-cta" href={DEMO_URL}>Demo</a>
		</header>
		<main id="asosiy"><Outlet /></main>
		<footer class="foot">
			<p>pedal.uz <a href={PRODUCT_URL}>AutoMaktab</a> platformasining amaliy haydash tomonini tanishtiradi.</p>
			<p>Trenajyor mashq uchun. U avtodromdagi instruktor bilan darsning oʻrnini bosmaydi, baholari ham imtihon baholari emas.</p>
			<ul>
				<li><a href={PRODUCT_URL}>automaktab.uz</a> mahsulot sayti</li>
				<li><a href="https://autodrive.uz">autodrive.uz</a> rahbarlar uchun</li>
				<li><a href="https://drivli.uz">drivli.uz</a> nazariya va testlar</li>
			</ul>
		</footer>
	</>
}

export function NotFound() @{
	<section class="page">
		<h1 class="paint-h"><span>Yoʻl tugadi</span></h1>
		<p class="lead">Bunday sahifa yoʻq. Manzilni tekshiring yoki trenajyorga qayting.</p>
		<p><a class="btn" href="/">Trenajyorga qaytish</a></p>
	</section>
}

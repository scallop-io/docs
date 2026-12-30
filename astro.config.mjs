import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import { SITE } from '#scripts/content/config.mjs';
import { dropFallbackPages, pagesSitemap, singleSitemap } from '#scripts/integrations.mjs';
import { localApi } from '#scripts/localApi.mjs';
import { codeTheme } from '#src/styles/codeTheme.mjs';

export default defineConfig({
	site: SITE,
	trailingSlash: 'never',
	build: { format: 'file' },
	devToolbar: { enabled: false },
	vite: { plugins: [localApi] },
	integrations: [
		// Starlight must come last
		dropFallbackPages,
		pagesSitemap,
		singleSitemap,
		starlight({
			title: 'Scallop',
			titleDelimiter: '|',
			logo: { src: './.gitbook/assets/logotype_primary_color.svg', replacesTitle: true },
			favicon: '/favicon.svg',
			locales: {
				root: { label: 'English', lang: 'en' },
				zh: { label: '繁體中文', lang: 'zh-TW' },
			},
			disable404Route: true,
			routeMiddleware: './src/route.ts',
			components: {
				Head: './src/components/head.astro',
				LanguageSelect: './src/components/language.astro',
				LastUpdated: './src/components/lastUpdated.astro',
				PageSidebar: './src/components/pageSidebar.astro',
				PageTitle: './src/components/pageTitle.astro',
				Search: './src/components/search.astro',
				Sidebar: './src/components/sidebar.astro',
				// dark only
				ThemeProvider: './src/components/empty.astro',
				ThemeSelect: './src/components/empty.astro',
			},
			customCss: [
				'@fontsource/poppins/500.css',
				'@fontsource/poppins/600.css',
				'@fontsource/roboto/400.css',
				'@fontsource/roboto/500.css',
				'@fontsource/roboto/700.css',
				'@fontsource/roboto-mono/400.css',
				'./src/styles/theme.css',
				'./src/styles/header.css',
				'./src/styles/navigation.css',
				'./src/styles/pageTop.css',
				'./src/styles/content.css',
			],
			expressiveCode: {
				themes: [codeTheme],
				defaultProps: { frame: 'none' },
				styleOverrides: {
					borderRadius: '8px',
					borderColor: 'transparent',
					codeFontFamily: 'var(--sl-font-mono)',
					codeFontSize: '0.875rem',
					codeBackground: 'var(--code)',
					frames: { shadowColor: 'transparent', inlineButtonBorder: 'transparent' },
				},
			},
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
			head: [{ tag: 'meta', attrs: { property: 'og:image', content: `${SITE}/og.png` } }],
		}),
	],
});

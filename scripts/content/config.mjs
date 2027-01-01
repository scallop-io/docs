import { readFileSync } from 'node:fs';

export const SITE = 'https://docs.scallop.io';

/** Source folder -> URL prefix. */
export const LANGS = { en: '', zh: 'zh' };

export const OUTPUT = {
	pages: 'src/content/docs',
	generated: 'src/generated',
	public: 'public',
};

/** GitBook section ids that differ from ours: { page: { heading: [ids] } } */
export const ANCHORS = JSON.parse(readFileSync('scripts/anchors.json', 'utf8'));

export const LABELS = {
	en: {
		download: 'Download',
		open: 'Open',
		info: 'Information',
		warning: 'Warning',
		danger: 'Danger',
		success: 'Success',
	},
	zh: { download: '下載', open: '開啟', info: '資訊', warning: '警告', danger: '危險', success: '成功' },
};

export const EMBED_DESCRIPTIONS = {
	'https://github.com/scallop-io/sui-lending-protocol':
		'An over collateralized lending protocol on SUI network',
	'https://github.com/scallop-io/sui-scallop-sdk':
		'This is the typescript sdk for the scallop lending platform on SUI network',
	'https://github.com/scallop-io/sui-kit': 'Toolkit for interacting with SUI network in typescript',
};

/** English page -> Chinese page, only where the paths differ. */
export const TRANSLATED_PATHS = {
	'': 'zh',
	glosary: 'zh/chang-jian-shu-yu',
	'whats-new/usdc-native': 'zh/whats-new/borrowing',
	'scallop-lend/obligation': 'zh/scallop-lend/zhai-wu',
	'scallop-lend/isolated-asset': 'zh/scallop-lend/ge-li-zi-chan',
	'scallop-lend/emerging-asset': 'zh/scallop-lend/xin-xing-zi-chan',
	'protocol/data': 'zh/protocol/shu-ju',
	'protocol/fee': 'zh/protocol/fei-yong',
	'protocol/outflow-limit': 'zh/protocol/liu-chu-xian-zhi',
	'token/referral': 'zh/token/tui-jian-ma',
	'token/team-control-sca-address': 'zh/token/tuan-dui-kong-zhi-sca-di-zhi',
	'integrations/package-addresses': 'zh/integrations/bao-he-xiang-guan-wu-jian-di-zhi',
	'integrations/package-addresses/mainnet': 'zh/integrations/bao-he-xiang-guan-wu-jian-di-zhi/zhu-wang',
	'integrations/developer-resources': 'zh/integrations/kai-fa-zhe-zi-yuan',
	'scalloper-guide/how-to-supply-on-scallop': 'zh/scalloper-guide/zen-mo-zai-scallop-shang-fang-dai-cun-kuan',
	'scalloper-guide/how-to-borrow-on-scallop': 'zh/scalloper-guide/zen-mo-zai-scallop-shang-jie-kuan',
	'scalloper-guide/how-to-avoid-liquidation': 'zh/scalloper-guide/zen-mo-bi-mian-qing-suan',
	'scalloper-guide/how-to-trade-perps': 'zh/scalloper-guide/zen-mo-jiao-yi-yong-xu-he-yue',
	'scalloper-guide/how-to-provide-perps-liquidity':
		'zh/scalloper-guide/zen-mo-ti-gong-yong-xu-he-yue-liu-dong-xing',
};

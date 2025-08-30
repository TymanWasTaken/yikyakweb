import { SidechatAPIClient } from 'sidechat.js';
import type { LayoutLoad } from './$types';

export const ssr = false;

export const load: LayoutLoad = () => {
	return {
		client: new SidechatAPIClient(localStorage.getItem('token'))
	};
};

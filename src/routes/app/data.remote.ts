import { query } from '$app/server';
import z from 'zod';

/**
 * @param {object} args
 * @param {string} args.url The URL of the asset to fetch
 * @param {string} args.token The user's bearer token for the Sidechat API
 * 
 * @returns {Promise<ArrayBuffer>} The asset content as an {@link ArrayBuffer}
 */
export const fetchAsset = query(
	z.object({
		url: z.url(),
		token: z.string()
	}),
	({ url, token }) => {
		return fetch(url, {
			headers: {
				Authorization: `Bearer ${token}`
			}
		}).then(r => r.arrayBuffer());
	}
);

const units: { unit: Intl.RelativeTimeFormatUnit; ms: number }[] = [
	{ unit: 'year', ms: 31536000000 },
	{ unit: 'month', ms: 2628000000 },
	{ unit: 'day', ms: 86400000 },
	{ unit: 'hour', ms: 3600000 },
	{ unit: 'minute', ms: 60000 },
	{ unit: 'second', ms: 1000 }
];
const relativeTimeFormat = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });
const longDateFormat = new Intl.DateTimeFormat('en-US', {
	weekday: 'long',
	year: 'numeric',
	month: 'long',
	day: 'numeric',
	hour: 'numeric',
	minute: 'numeric',
	second: 'numeric'
});

export function getRelativeTimeString(date: Date): string {
	const difference = date.getTime() - new Date().getTime();

	for (const { unit, ms } of units) {
		if (Math.abs(difference) >= ms || unit === 'second') {
			return relativeTimeFormat.format(Math.round(difference / ms), unit);
		}
	}

	return '';
}

export function formatDateLong(date: Date): string {
	return longDateFormat.format(date);
}

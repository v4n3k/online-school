export function getRemainingDays(dateString: string | null): number | null {
	if (!dateString) return null;
	const now = new Date();
	const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
	const [y, m, d] = dateString.split('-').map(Number);
	const targetUTC = Date.UTC(y, m - 1, d);
	const diff = targetUTC - todayUTC;
	return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function pluralDays(n: number): string {
	if (n % 10 === 1 && n % 100 !== 11) return 'день';
	if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20))
		return 'дня';
	return 'дней';
}

export function formatExamDate(dateString: string): string {
	const date = new Date(dateString);
	return date
		.toLocaleDateString('ru-RU', {
			timeZone: 'UTC',
			day: 'numeric',
			month: 'long',
			year: 'numeric',
		})
		.replace(' г.', '');
}

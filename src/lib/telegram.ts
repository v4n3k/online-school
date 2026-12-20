import 'server-only';

import type { ContactFields } from './contact';

export async function sendContactToTelegram({ name, phone }: ContactFields) {
	const token = process.env.TELEGRAM_BOT_TOKEN;
	const chatId = process.env.TELEGRAM_CHAT_ID;
	if (!token || !chatId) throw new Error('Telegram credentials missing');

	const formattedPhone = phone.replace(/^(\+7)(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3-$4-$5');
	const text = [
		'<b>🔥 Новая заявка на пробное занятие</b>',
		'',
		`👤 <b>Имя:</b> ${name}`,
		`📞 <b>Телефон:</b> ${formattedPhone}`,
	].join('\n');

	const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
	});

	if (!response.ok) throw new Error('Telegram request failed');
}

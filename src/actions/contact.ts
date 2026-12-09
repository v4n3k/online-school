'use server';

export type ContactState = {
	status: 'idle' | 'success' | 'error';
	message: string;
	errors: {
		name?: string;
		phone?: string;
	};
};

function validateName(name: string): string | undefined {
	if (!name.trim()) return 'Укажите имя';
	if (name.trim().length < 2) return 'Имя должно содержать хотя бы 2 символа';
	if (!/^[а-яёА-ЯЁ\s-]+$/.test(name.trim()))
		return 'Имя может содержать только буквы, пробел и дефис';
	return undefined;
}

function validatePhone(phone: string): string | undefined {
	const cleaned = phone.replace(/\s|\(|\)|-/g, '');
	if (!cleaned) return 'Укажите номер телефона';
	if (!/^(\+7|8)\d{10}$/.test(cleaned))
		return 'Введите номер в формате +7 XXX XXX-XX-XX';
	return undefined;
}

export async function submitContact(
	prev: ContactState,
	formData: FormData,
): Promise<ContactState> {
	const name = (formData.get('name') as string) ?? '';
	const phone = (formData.get('phone') as string) ?? '';

	const errors: ContactState['errors'] = {
		name: validateName(name),
		phone: validatePhone(phone),
	};

	if (errors.name || errors.phone) {
		return { status: 'error', message: '', errors };
	}

	const botToken = process.env.TELEGRAM_BOT_TOKEN;
	const chatId = process.env.TELEGRAM_CHAT_ID;

	if (!botToken || !chatId) {
		console.error('Telegram credentials not configured');
		return {
			status: 'error',
			message:
				'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
			errors: {},
		};
	}

	try {
		const text = [
			'🔥 <b>Новая заявка на пробное занятие</b>',
			'',
			`<b>Имя:</b> ${name}`,
			`<b>Телефон:</b> ${phone}`,
			'',
			`<i>azimut-school.ru</i>`,
		].join('\n');

		const res = await fetch(
			`https://api.telegram.org/bot${botToken}/sendMessage`,
			{
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					chat_id: chatId,
					text,
					parse_mode: 'HTML',
				}),
			},
		);

		if (!res.ok) {
			const errData = await res.text();
			console.error('Telegram API error:', errData);
			return {
				status: 'error',
				message:
					'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
				errors: {},
			};
		}

		return {
			status: 'success',
			message:
				'Спасибо! Мы получили вашу заявку и перезвоним в ближайшее время.',
			errors: {},
		};
	} catch (e) {
		console.error('Failed to send Telegram:', e);
		return {
			status: 'error',
			message:
				'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
			errors: {},
		};
	}
}
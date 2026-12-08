'use server';

import nodemailer from 'nodemailer';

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

	try {
		const transporter = nodemailer.createTransport({
			host: process.env.SMTP_HOST || 'smtp.yandex.ru',
			port: Number(process.env.SMTP_PORT) || 465,
			secure: true,
			auth: {
				user: process.env.SMTP_USER,
				pass: process.env.SMTP_PASSWORD,
			},
		});

		await transporter.sendMail({
			from: process.env.SMTP_USER,
			to: process.env.SMTP_TO,
			subject: `🔥 Новая заявка от ${name}`,
			text: [
				`Имя: ${name}`,
				`Телефон: ${phone}`,
				'---',
				`Отправлено с azimut-school.ru`,
			].join('\n'),
			html: `
				<h2>Новая заявка на пробное занятие</h2>
				<table>
					<tr><td><strong>Имя:</strong></td><td>${name}</td></tr>
					<tr><td><strong>Телефон:</strong></td><td>${phone}</td></tr>
				</table>
				<hr>
				<p style="color:#6b7280;font-size:12px">azimut-school.ru</p>
			`,
		});

		return {
			status: 'success',
			message:
				'Спасибо! Мы получили вашу заявку и перезвоним в ближайшее время.',
			errors: {},
		};
	} catch (e) {
		console.error('Failed to send email:', e);
		return {
			status: 'error',
			message:
				'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
			errors: {},
		};
	}
}
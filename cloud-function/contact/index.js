/**
 * Yandex Cloud Function — отправка заявок на почту через Yandex Cloud Email API.
 *
 * Использование:
 *   POST / HTTP/1.1
 *   Content-Type: application/json
 *   { "name": "Иван", "phone": "+7 999 123-45-67" }
 *
 * Переменные окружения в Cloud Function:
 *   SMTP_TO — email, на который приходят заявки (ivan71012@yandex.ru)
 *   SENDER_EMAIL — email отправителя (подтверждённый в Yandex Cloud Email)
 *
 * Сервисному аккаунту функции нужна роль `email.editor`.
 */

const CORS_HEADERS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type',
};

function validateName(name) {
	if (!name || !name.trim()) return 'Укажите имя';
	if (name.trim().length < 2) return 'Имя должно содержать хотя бы 2 символа';
	if (!/^[а-яёА-ЯЁ\s-]+$/.test(name.trim()))
		return 'Имя может содержать только буквы, пробел и дефис';
	return undefined;
}

function validatePhone(phone) {
	const cleaned = (phone ?? '').replace(/\s|\(|\)|-/g, '');
	if (!cleaned) return 'Укажите номер телефона';
	if (!/^(\+7|8)\d{10}$/.test(cleaned))
		return 'Введите номер в формате +7 XXX XXX-XX-XX';
	return undefined;
}

/**
 * Получает IAM-токен из сервиса метаданных Яндекс.Облака.
 * Работает только внутри Cloud Function с привязанным сервисным аккаунтом.
 */
async function getIamToken() {
	const res = await fetch(
		'http://169.254.169.254/computeMetadata/v1/instance/service-accounts/default/token',
		{ headers: { 'Metadata-Flavor': 'Google' } },
	);
	const data = await res.json();
	return data.access_token;
}

module.exports.handler = async (event) => {
	// CORS preflight
	if (event.httpMethod === 'OPTIONS') {
		return {
			statusCode: 204,
			headers: CORS_HEADERS,
			body: '',
		};
	}

	if (event.httpMethod !== 'POST') {
		return {
			statusCode: 405,
			headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: 'error', message: 'Method not allowed' }),
		};
	}

	try {
		const body = JSON.parse(event.body ?? '{}');
		const { name = '', phone = '' } = body;

		const errors = {
			name: validateName(name),
			phone: validatePhone(phone),
		};

		if (errors.name || errors.phone) {
			return {
				statusCode: 400,
				headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
				body: JSON.stringify({ status: 'error', message: '', errors }),
			};
		}

		const to = process.env.SMTP_TO;
		const sender = process.env.SENDER_EMAIL || to;

		if (!to) {
			return {
				statusCode: 500,
				headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					status: 'error',
					message:
						'Ошибка конфигурации: не указан получатель. Обратитесь в поддержку.',
				}),
			};
		}

		const iamToken = await getIamToken();

		const emailRes = await fetch(
			'https://email.api.cloud.yandex.net/email/v1/email:send',
			{
				method: 'POST',
				headers: {
					Authorization: `Bearer ${iamToken}`,
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					sender_email: sender,
					recipients: [to],
					subject: '🔥 Новая заявка с azimut-school.ru',
					body: {
						text: [
							`Имя: ${name}`,
							`Телефон: ${phone}`,
							'---',
							'Отправлено с azimut-school.ru',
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
					},
				}),
			},
		);

		const emailData = await emailRes.json();

		if (!emailRes.ok) {
			console.error('Email API error:', emailData);
			return {
				statusCode: 500,
				headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					status: 'error',
					message:
						'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
				}),
			};
		}

		return {
			statusCode: 200,
			headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				status: 'success',
				message:
					'Спасибо! Мы получили вашу заявку и перезвоним в ближайшее время.',
				errors: {},
			}),
		};
	} catch (e) {
		console.error('Failed to send email:', e);
		return {
			statusCode: 500,
			headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				status: 'error',
				message:
					'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
				errors: {},
			}),
		};
	}
};
import {
	CONTACT_FAILURE,
	normalizeContact,
	validateContact,
	type ContactResponse,
} from '@/lib/contact';
import { sendContactToTelegram } from '@/lib/telegram';

function reply(body: ContactResponse, status = 200) {
	return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

const success: ContactResponse = {
	status: 'success',
	message: 'Спасибо! Мы получили вашу заявку и перезвоним в ближайшее время.',
};

export async function POST(request: Request) {
	const contentType = request.headers.get('content-type')?.split(';')[0].trim();
	if (contentType !== 'application/json') {
		return reply({ status: 'error', message: 'Ожидается JSON.' }, 415);
	}

	const body: unknown = await request.json().catch(() => null);
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return reply({ status: 'error', message: 'Проверьте данные формы.' }, 400);
	}
	if ('_url' in body && body._url) return reply(success);

	const fields = {
		name: 'name' in body && typeof body.name === 'string' ? body.name : '',
		phone: 'phone' in body && typeof body.phone === 'string' ? body.phone : '',
	};
	const errors = validateContact(fields);
	if (errors.name || errors.phone) {
		return reply({ status: 'error', message: 'Проверьте поля формы.', errors }, 422);
	}

	try {
		await sendContactToTelegram(normalizeContact(fields));
		return reply(success);
	} catch {
		console.error('Failed to deliver contact form to Telegram');
		return reply({ status: 'error', message: CONTACT_FAILURE }, 502);
	}
}

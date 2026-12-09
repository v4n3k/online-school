const oneMinuteMs = 60_000;

const corsHeaders = {
	'Access-Control-Allow-Origin': 'https://azimut-school.ru',
	'Access-Control-Allow-Methods': 'GET, OPTIONS',
	'Access-Control-Allow-Headers': '*',
};

const noCacheHeaders = {
	'Cache-Control': 'no-store, max-age=0',
};

// ── In-memory rate limiter ───────────────────────────────────────────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): {
	allowed: boolean;
	status: number;
	message: string;
	retryAfter?: number;
} {
	const now = Date.now();
	const entry = rateLimitMap.get(ip);

	if (!entry || now > entry.resetAt) {
		rateLimitMap.set(ip, { count: 1, resetAt: now + oneMinuteMs });
		return { allowed: true, status: 200, message: '' };
	}

	entry.count++;

	if (entry.count > 3) {
		const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
		return {
			allowed: false,
			status: 429,
			message: `Слишком много запросов. Попробуйте через ${retryAfter} сек.`,
			retryAfter,
		};
	}

	return { allowed: true, status: 200, message: '' };
}

export async function OPTIONS() {
	return new Response(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: Request) {
	const url = new URL(request.url);

	// ── Honeypot ─────────────────────────────────────────────────────
	const honeypot = url.searchParams.get('_url') ?? '';
	if (honeypot) {
		// Silently pretend it succeeded — bot gets no signal
		return Response.json(
			{ status: 'success', message: 'Спасибо!', errors: {} },
			{ headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	}

	// ── Timestamp check ──────────────────────────────────────────────
	const ts = Number(url.searchParams.get('_t'));
	const now = Date.now();
	if (!ts || now - ts > oneMinuteMs * 5 || ts > now + 10_000) {
		return Response.json(
			{
				status: 'error',
				message: 'Что-то пошло не так. Попробуйте ещё раз.',
				errors: {},
			},
			{ status: 400, headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	}

	// ── Rate limit ───────────────────────────────────────────────────
	const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
		?? request.headers.get('x-real-ip')
		?? 'unknown';

	const rl = checkRateLimit(ip);
	if (!rl.allowed) {
		return Response.json(
			{
				status: 'error',
				message: rl.message,
				errors: {},
				retryAfter: rl.retryAfter,
			},
			{ status: rl.status, headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	}

	// ── Validate ─────────────────────────────────────────────────────
	const name = url.searchParams.get('name') ?? '';
	const phone = url.searchParams.get('phone') ?? '';

	const errors: { name?: string; phone?: string } = {};
	if (!name.trim()) errors.name = 'Укажите имя';
	else if (name.trim().length < 2) errors.name = 'Имя должно содержать хотя бы 2 символа';
	else if (!/^[а-яёА-ЯЁ\s-]+$/.test(name.trim()))
		errors.name = 'Имя может содержать только буквы, пробел и дефис';

	const cleanedPhone = phone.replace(/\s|\(|\)|-/g, '');
	if (!cleanedPhone) errors.phone = 'Укажите номер телефона';
	else if (!/^(\+7|8)\d{10}$/.test(cleanedPhone))
		errors.phone = 'Введите номер в формате +7 XXX XXX-XX-XX';

	if (errors.name || errors.phone) {
		return Response.json(
			{ status: 'error', message: '', errors },
			{ status: 400, headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	}

	// ── Send to Telegram ─────────────────────────────────────────────
	const botToken = process.env.TELEGRAM_BOT_TOKEN;
	const chatId = process.env.TELEGRAM_CHAT_ID;

	if (!botToken || !chatId) {
		console.error('Telegram credentials not configured');
		return Response.json(
			{
				status: 'error',
				message:
					'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
				errors: {},
			},
			{ status: 500, headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	}

	// Format phone to +7 XXX XXX-XX-XX
	const digits = cleanedPhone.replace(/\D/g, '');
	const formattedPhone = digits.length >= 11
		? `+7 ${digits.slice(1, 4)} ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`
		: phone;

	try {
		const text = [
			'<b>🔥 Новая заявка на пробное занятие</b>',
			'',
			`👤 <b>Имя:</b> ${name}`,
			`📞 <b>Телефон:</b> ${formattedPhone}`,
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
			return Response.json(
				{
					status: 'error',
					message:
						'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
					errors: {},
				},
				{ status: 500, headers: { ...noCacheHeaders, ...corsHeaders } },
			);
		}

		return Response.json(
			{
				status: 'success',
				message:
					'Спасибо! Мы получили вашу заявку и перезвоним в ближайшее время.',
				errors: {},
			},
			{ headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	} catch (e) {
		console.error('Failed to send Telegram:', e);
		return Response.json(
			{
				status: 'error',
				message:
					'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
				errors: {},
			},
			{ status: 500, headers: { ...noCacheHeaders, ...corsHeaders } },
		);
	}
}

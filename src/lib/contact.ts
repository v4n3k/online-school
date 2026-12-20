export type ContactFields = { name: string; phone: string };
export type ContactErrors = Partial<Record<keyof ContactFields, string>>;
export type ContactResponse =
	| { status: 'success'; message: string }
	| { status: 'error'; message: string; errors?: ContactErrors };

export const MAX_NAME_LENGTH = 80;
export const MAX_PHONE_LENGTH = 32;
export const CONTACT_FAILURE =
	'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.';

export function normalizeContact({ name, phone }: ContactFields): ContactFields {
	return {
		name: name.trim().replace(/\s+/g, ' '),
		phone: phone.replace(/[\s()-]/g, '').replace(/^8/, '+7'),
	};
}

export function validateContact(fields: ContactFields): ContactErrors {
	const { name, phone } = normalizeContact(fields);
	const errors: ContactErrors = {};

	if (!name) errors.name = 'Укажите имя';
	else if (fields.name.length > MAX_NAME_LENGTH)
		errors.name = `Введите не более ${MAX_NAME_LENGTH} символов`;
	else if (!/^[а-яёa-z]+(?:[ -][а-яёa-z]+)*$/i.test(name))
		errors.name = 'Введите имя буквами, разделяя слова пробелом или дефисом';
	else if (name.length < 2)
		errors.name = 'Имя должно содержать хотя бы 2 символа';

	if (!phone) errors.phone = 'Укажите номер телефона';
	else if (fields.phone.length > MAX_PHONE_LENGTH || !/^\+7\d{10}$/.test(phone))
		errors.phone = 'Введите номер в формате +7 XXX XXX-XX-XX';

	return errors;
}

export function isContactResponse(value: unknown): value is ContactResponse {
	if (!value || typeof value !== 'object' || !('status' in value)) return false;
	if (!('message' in value) || typeof value.message !== 'string') return false;
	if (value.status === 'success') return true;
	if (value.status !== 'error') return false;
	if (!('errors' in value)) return true;

	const errors = value.errors;
	return !!errors && typeof errors === 'object' && !Array.isArray(errors)
		&& (!('name' in errors) || typeof errors.name === 'string')
		&& (!('phone' in errors) || typeof errors.phone === 'string');
}

'use client';

import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import {
	CONTACT_FAILURE,
	MAX_NAME_LENGTH,
	MAX_PHONE_LENGTH,
	isContactResponse,
	validateContact,
	type ContactFields,
	type ContactResponse,
} from '@/lib/contact';
import styles from './ContactCta.module.css';

type Submission = { status: 'idle' } | { status: 'pending' } | ContactResponse;

async function sendContact(
	fields: ContactFields,
	trap: FormDataEntryValue | null,
): Promise<ContactResponse> {
	const response = await fetch('/api/contact', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ ...fields, _url: trap }),
	});

	if (response.status === 429) {
		return { status: 'error', message: 'Слишком много заявок. Попробуйте через минуту.' };
	}

	const result: unknown = await response.json();
	if (!isContactResponse(result) || (!response.ok && result.status === 'success')) {
		return { status: 'error', message: CONTACT_FAILURE };
	}
	return result;
}

const inputs = [
	{ field: 'name', label: 'Ваше имя', type: 'text', placeholder: 'Имя', maxLength: MAX_NAME_LENGTH },
	{ field: 'phone', label: 'Номер телефона', type: 'tel', placeholder: '+7 999 999-99-99', maxLength: MAX_PHONE_LENGTH },
] as const;

export function ContactForm() {
	const [fields, setFields] = useState<ContactFields>({ name: '', phone: '' });
	const [touched, setTouched] = useState({ name: false, phone: false });
	const [submission, setSubmission] = useState<Submission>({ status: 'idle' });
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLDivElement>(null);
	const pending = submission.status === 'pending';
	const validation = validateContact(fields);
	const errors = {
		...validation,
		...(submission.status === 'error' && submission.errors),
	};

	useEffect(() => {
		if (submission.status === 'success') successRef.current?.focus();
		if (submission.status === 'error') {
			formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
		}
	}, [submission]);

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (pending) return;
		setTouched({ name: true, phone: true });
		if (validation.name || validation.phone) {
			setSubmission({ status: 'error', message: 'Проверьте поля формы.' });
			return;
		}

		const trap = new FormData(event.currentTarget).get('_url');
		setSubmission({ status: 'pending' });
		try {
			setSubmission(await sendContact(fields, trap));
		} catch {
			setSubmission({ status: 'error', message: CONTACT_FAILURE });
		}
	}

	if (submission.status === 'success') {
		return (
			<div className={styles.formSuccess} role='status' tabIndex={-1} ref={successRef}>
				<div className={styles.successIcon}>
					<svg
						width='48'
						height='48'
						viewBox='0 0 24 24'
						fill='none'
						stroke='#22c55e'
						strokeWidth='2'
						strokeLinecap='round'
						strokeLinejoin='round'
					>
						<path d='M22 11.08V12a10 10 0 1 1-5.93-9.14' />
						<polyline points='22 4 12 14.01 9 11.01' />
					</svg>
				</div>
				<p className={styles.successText}>{submission.message}</p>
			</div>
		);
	}

	return (
		<form
			ref={formRef}
			method='post'
			onSubmit={handleSubmit}
			className={styles.form}
			aria-busy={pending}
			noValidate
		>
			<input
				type='text'
				name='_url'
				tabIndex={-1}
				autoComplete='off'
				style={{
					position: 'absolute',
					left: '-9999px',
					opacity: 0,
					height: 0,
					width: 0,
				}}
				aria-hidden='true'
			/>

			<div className={styles.formFields}>
				{inputs.map(({ field, label, type, placeholder, maxLength }) => {
					const error = touched[field] && errors[field];
					const id = `contact-${field}`;
					return (
						<div className={styles.field} key={field}>
							<label htmlFor={id} className={styles.label}>{label}</label>
							<input
								id={id}
								name={field}
								value={fields[field]}
								onChange={event => {
									setFields({ ...fields, [field]: event.target.value });
									if (submission.status === 'error') setSubmission({ status: 'idle' });
								}}
								onBlur={() => setTouched(previous => ({ ...previous, [field]: true }))}
								type={type}
								placeholder={placeholder}
								autoComplete={field === 'name' ? 'name' : 'tel'}
								maxLength={maxLength}
								required
								disabled={pending}
								aria-invalid={!!error}
								aria-describedby={error ? `${id}-error` : undefined}
								className={clsx(styles.input, error && styles.inputError)}
							/>
							{error && (
								<p id={`${id}-error`} className={styles.fieldError} aria-live='polite'>
									{error}
								</p>
							)}
						</div>
					);
				})}
			</div>

			<div role='alert'>
				{submission.status === 'error' && (
					<p className={styles.formError}>{submission.message}</p>
				)}
			</div>

			<button type='submit' className={styles.submitBtn} disabled={pending}>
				{pending ? (
					<span className={styles.submitLoading}>
						<svg
							width='20'
							height='20'
							viewBox='0 0 24 24'
							fill='none'
							stroke='currentColor'
							strokeWidth='2.5'
							className={styles.spinner}
						>
							<path d='M21 12a9 9 0 1 1-6.219-8.56' />
						</svg>
						Отправляем…
					</span>
				) : (
					'Записаться на бесплатное занятие'
				)}
			</button>
		</form>
	);
}

'use client';

import { useState } from 'react';
import clsx from 'clsx';
import styles from './ContactCta.module.css';

function validateName(value: string): string | undefined {
	if (!value.trim()) return 'Укажите имя';
	if (value.trim().length < 2) return 'Имя должно содержать хотя бы 2 символа';
	if (!/^[а-яёА-ЯЁ\s-]+$/.test(value.trim()))
		return 'Имя может содержать только буквы, пробел и дефис';
	return undefined;
}

function validatePhone(value: string): string | undefined {
	const cleaned = value.replace(/\s|\(|\)|-/g, '');
	if (!cleaned) return 'Укажите номер телефона';
	if (!/^(\+7|8)\d{10}$/.test(cleaned))
		return 'Введите номер в формате +7 XXX XXX-XX-XX';
	return undefined;
}

export function ContactForm() {
	const [name, setName] = useState('');
	const [phone, setPhone] = useState('');
	const [errors, setErrors] = useState<{
		name?: string;
		phone?: string;
	}>({});
	const [touched, setTouched] = useState<{
		name: boolean;
		phone: boolean;
	}>({ name: false, phone: false });
	const [pending, setPending] = useState(false);
	const [successMessage, setSuccessMessage] = useState('');
	const [serverError, setServerError] = useState('');

	const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		setName(value);
		if (touched.name) {
			setErrors(prev => ({ ...prev, name: validateName(value) }));
		}
	};

	const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;
		setPhone(value);
		if (touched.phone) {
			setErrors(prev => ({ ...prev, phone: validatePhone(value) }));
		}
	};

	const handleBlur = (field: 'name' | 'phone') => {
		setTouched(prev => ({ ...prev, [field]: true }));
		const value = field === 'name' ? name : phone;
		const validator = field === 'name' ? validateName : validatePhone;
		setErrors(prev => ({ ...prev, [field]: validator(value) }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		const nameErr = validateName(name);
		const phoneErr = validatePhone(phone);
		const newErrors = { name: nameErr, phone: phoneErr };

		setErrors(newErrors);
		setTouched({ name: true, phone: true });
		setServerError('');

		if (nameErr || phoneErr) return;

		setPending(true);

		try {
			const res = await fetch(
				process.env.NEXT_PUBLIC_CONTACT_API ?? '/api/contact',
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ name, phone }),
				},
			);

			const data = await res.json();

			if (res.ok && data.status === 'success') {
				setSuccessMessage(
					data.message ??
						'Спасибо! Мы получили вашу заявку и перезвоним в ближайшее время.',
				);
			} else {
				if (data.errors?.name || data.errors?.phone) {
					setErrors(prev => ({ ...prev, ...data.errors }));
				}
				setServerError(
					data.message ??
						'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
				);
			}
		} catch {
			setServerError(
				'Что-то пошло не так. Попробуйте ещё раз или напишите нам в мессенджер.',
			);
		}

		setPending(false);
	};

	if (successMessage) {
		return (
			<div className={styles.formSuccess}>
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
				<p className={styles.successText}>{successMessage}</p>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmit} className={styles.form} noValidate>
			<div className={styles.formFields}>
				<div className={styles.field}>
					<label htmlFor='contact-name' className={styles.label}>
						Ваше имя
					</label>
					<input
						id='contact-name'
						value={name}
						onChange={handleNameChange}
						onBlur={() => handleBlur('name')}
						type='text'
						placeholder='Имя'
						autoComplete='name'
						className={clsx(styles.input, touched.name && errors.name && styles.inputError)}
						disabled={pending}
					/>
					{touched.name && errors.name && (
						<p className={styles.fieldError}>{errors.name}</p>
					)}
				</div>

				<div className={styles.field}>
					<label htmlFor='contact-phone' className={styles.label}>
						Номер телефона
					</label>
					<input
						id='contact-phone'
						value={phone}
						onChange={handlePhoneChange}
						onBlur={() => handleBlur('phone')}
						type='tel'
						placeholder='+7 999 999-99-99'
						autoComplete='tel'
						inputMode='tel'
						className={clsx(styles.input, touched.phone && errors.phone && styles.inputError)}
						disabled={pending}
					/>
					{touched.phone && errors.phone && (
						<p className={styles.fieldError}>{errors.phone}</p>
					)}
				</div>
			</div>

			{serverError && (
				<p className={styles.formError}>{serverError}</p>
			)}

			<button
				type='submit'
				className={styles.submitBtn}
				disabled={pending}
			>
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
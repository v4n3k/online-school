'use client';

import { useActionState } from 'react';
import { submitContact, type ContactState } from '@/actions/contact';
import styles from './ContactCta.module.css';

const initialState: ContactState = {
	status: 'idle',
	message: '',
	errors: {},
};

export function ContactForm() {
	const [state, formAction, pending] = useActionState(
		submitContact,
		initialState,
	);

	if (state.status === 'success') {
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
				<p className={styles.successText}>{state.message}</p>
			</div>
		);
	}

	return (
		<form action={formAction} className={styles.form} noValidate>
			<div className={styles.formFields}>
				<div className={styles.field}>
					<label htmlFor='contact-name' className={styles.label}>
						Ваше имя
					</label>
					<input
						id='contact-name'
						name='name'
						type='text'
						placeholder='Иван'
						autoComplete='name'
						className={`${styles.input} ${
							state.errors.name ? styles.inputError : ''
						}`}
						disabled={pending}
					/>
					{state.errors.name && (
						<p className={styles.fieldError}>{state.errors.name}</p>
					)}
				</div>

				<div className={styles.field}>
					<label htmlFor='contact-phone' className={styles.label}>
						Номер телефона
					</label>
					<input
						id='contact-phone'
						name='phone'
						type='tel'
						placeholder='+7 999 999-99-99'
						autoComplete='tel'
						inputMode='tel'
						className={`${styles.input} ${
							state.errors.phone ? styles.inputError : ''
						}`}
						disabled={pending}
					/>
					{state.errors.phone && (
						<p className={styles.fieldError}>{state.errors.phone}</p>
					)}
				</div>
			</div>

			{state.status === 'error' && state.message && (
				<p className={styles.formError}>{state.message}</p>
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
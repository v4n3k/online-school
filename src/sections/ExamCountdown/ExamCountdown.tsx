'use client';

import { Container, SectionHeading, SlideUp } from '@/components';
import { EXAM_CONFIG } from '@/data/exams';
import { useReveal } from '@/hooks/useReveal';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { formatExamDate, getRemainingDays, pluralDays } from '@/lib/date';
import clsx from 'clsx';
import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import styles from './ExamCountdown.module.css';

const subscribe = () => () => {};

function CountdownValue({ days, visible }: { days: number; visible: boolean }) {
	const [displayDays, setDisplayDays] = useState(0);
	const reducedMotion = useReducedMotion();

	useEffect(() => {
		if (!visible || reducedMotion) return;
		const start = performance.now();
		let frame = requestAnimationFrame(animate);

		function animate(now: number) {
			const progress = Math.min(Math.max(now - start, 0) / 1200, 1);
			setDisplayDays(Math.round(days * (1 - Math.pow(1 - progress, 3))));
			if (progress < 1) frame = requestAnimationFrame(animate);
		}

		return () => cancelAnimationFrame(frame);
	}, [visible, reducedMotion, days]);

	const value = reducedMotion ? days : displayDays;
	return (
		<div className={styles.timerValue}>
			<span className={styles.digit}>{value}</span>
			<span className={styles.timerUnit}>{pluralDays(value)}</span>
		</div>
	);
}

export function ExamCountdown() {
	const baseId = useId();
	const [direction, setDirection] = useState(EXAM_CONFIG[0]);
	const [subjectId, setSubjectId] = useState('rus');
	const { ref: revealRef, visible } = useReveal({ threshold: 0.3 });
	const subject = direction.subjects.find(item => item.id === subjectId) ?? direction.subjects[0];
	const { date } = subject.examDate;
	// The static page cannot know the visitor's calendar day until hydration.
	const remainingDays = useSyncExternalStore(subscribe, () => getRemainingDays(date), () => null);

	return (
		<SlideUp className={styles.section} id='exam-countdown'>
			<Container>
				<SectionHeading
					kicker='Экзамены'
					title='Сколько времени осталось до экзамена?'
					subtitle='Выбери направление подготовки и предмет.'
				/>

				<div className={styles.panel}>
					<div className={styles.tabs} role='tablist' aria-label='Направление'>
						{EXAM_CONFIG.map(dir => (
							<button
								key={dir.id}
								type='button'
								role='tab'
								aria-selected={direction.id === dir.id}
								aria-controls={`${baseId}-panel`}
								className={clsx(
									styles.tab,
									direction.id === dir.id && styles.tabActive,
								)}
								onClick={() => {
									if (direction.id === dir.id) return;
									setDirection(dir);
									setSubjectId('rus');
								}}
							>
								{dir.label}
							</button>
						))}
					</div>

					<div
						id={`${baseId}-panel`}
						className={styles.filters}
						role='tabpanel'
					>
						<div className={styles.field}>
							<label htmlFor={`${baseId}-subject`} className={styles.label}>
								Предмет
							</label>
							<select
								id={`${baseId}-subject`}
								className={styles.select}
								value={subject.id}
								onChange={e => setSubjectId(e.target.value)}
							>
								{direction.subjects.map(s => (
									<option key={s.id} value={s.id}>
										{s.label}
									</option>
								))}
							</select>
						</div>
					</div>

					<div ref={revealRef} className={styles.timer}>
						<p className={styles.timerLabel}>
							До {direction.label} по {subject.labelDative} осталось
						</p>
						{!date ? (
							<p className={styles.timerSubtext}>Дата уточняется</p>
						) : remainingDays !== null && remainingDays <= 0 ? (
							<div className={styles.timerValue}>
								<span className={styles.timerEmpty}>
									Экзамен {remainingDays === 0 ? 'сегодня' : 'прошёл'}
								</span>
							</div>
						) : (
							<>
								{remainingDays !== null && (
									<CountdownValue key={date} days={remainingDays} visible={visible} />
								)}
								<p className={styles.timerDate}>{formatExamDate(date)}</p>
							</>
						)}

						<p className={styles.timerSubtext}>
							Уверенный результат начинается с подготовки
						</p>
					</div>

					<div style={{ textAlign: 'center', marginTop: 28 }}>
						<a href='#contacts' className={styles.cta}>
							Подобрать программу подготовки
						</a>
					</div>
				</div>
			</Container>
		</SlideUp>
	);
}

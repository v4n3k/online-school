'use client';

import { Container, SectionHeading, SlideUp } from '@/components';
import type { DirectionId } from '@/data/exams';
import { EXAM_CONFIG } from '@/data/exams';
import { useReveal } from '@/hooks/useReveal';
import {
	findSubjectDate,
	formatDays,
	formatExamDate,
	getDirectionLabel,
	getRemainingDays,
	getSubjectLabelDative,
	pluralDays,
} from '@/utils';
import clsx from 'clsx';
import { useEffect, useId, useRef, useState } from 'react';
import styles from './ExamCountdown.module.css';

export function ExamCountdown() {
	const baseId = useId();

	const [direction, setDirection] = useState<DirectionId>('oge');
	const [subjectId, setSubjectId] = useState<string>('rus');
	const [displayDays, setDisplayDays] = useState<number>(0);
	const { ref: revealRef, visible } = useReveal({ threshold: 0.3 });

	const dirConfig = EXAM_CONFIG.find(d => d.id === direction);
	const availableSubjects = dirConfig?.subjects ?? [];

	const subjectLabelDative = subjectId
		? getSubjectLabelDative(direction, subjectId)
		: null;

	const examDateInfo = subjectId ? findSubjectDate(direction, subjectId) : null;

	const remainingDays = examDateInfo?.date
		? getRemainingDays(examDateInfo.date)
		: null;

	const prevRemaining = useRef(remainingDays);
	useEffect(() => {
		if (!visible || remainingDays === null) return;

		prevRemaining.current = remainingDays;
		setDisplayDays(0);

		const duration = 1200;
		const startTime = performance.now();
		const startValue = 0;
		const endValue = remainingDays;

		const raf = requestAnimationFrame(function animate(now) {
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / duration, 1);
			const eased = 1 - Math.pow(1 - progress, 3);
			const current = Math.round(startValue + (endValue - startValue) * eased);

			setDisplayDays(current);

			if (progress < 1) {
				requestAnimationFrame(animate);
			}
		});

		return () => cancelAnimationFrame(raf);
	}, [visible, remainingDays]);

	const handleDirectionChange = (dir: DirectionId) => {
		if (dir === direction) return;
		setDirection(dir);
		setSubjectId('rus');
	};

	const handleSubjectChange = (value: string) => {
		setSubjectId(value);
	};

	const handleCtaClick = () => {
		try {
			sessionStorage.setItem('exam_direction', direction);
			sessionStorage.setItem(
				'exam_subject',
				subjectLabelDative ?? getDirectionLabel(direction),
			);
		} catch {}
	};

	const hasSelection = subjectId !== '';
	const noDate = hasSelection && examDateInfo?.date === null;
	const isPast =
		hasSelection && !noDate && remainingDays !== null && remainingDays <= 0;
	const isFuture =
		hasSelection && !noDate && remainingDays !== null && remainingDays > 0;

	const timerLabelText =
		subjectId && subjectLabelDative
			? `До ${getDirectionLabel(direction)} по ${subjectLabelDative} осталось`
			: null;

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
								aria-selected={direction === dir.id}
								aria-controls={`${baseId}-panel`}
								className={clsx(
									styles.tab,
									direction === dir.id && styles.tabActive,
								)}
								onClick={() => handleDirectionChange(dir.id)}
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
								value={subjectId}
								onChange={e => handleSubjectChange(e.target.value)}
							>
								{availableSubjects.map(s => (
									<option key={s.id} value={s.id}>
										{s.label}
									</option>
								))}
							</select>
						</div>
					</div>

					<div ref={revealRef} className={styles.timer}>
						{timerLabelText && (
							<p className={styles.timerLabel}>{timerLabelText}</p>
						)}

						{!hasSelection && <div className={styles.timerEmpty}>—</div>}

						{noDate && (
							<>
								<div className={styles.timerEmpty}>—</div>
								<p className={styles.timerSubtext}>Дата уточняется</p>
							</>
						)}

						{isPast && examDateInfo?.date && (
							<>
								<div className={styles.timerValue}>
									<span className={styles.timerEmpty}>
										Экзамен
										{remainingDays === 0 ? ' сегодня' : ' прошёл'}
									</span>
								</div>
							</>
						)}

						{isFuture && (
							<>
								<div className={styles.timerValue}>
									<span className={styles.digit}>
										{formatDays(displayDays)}
									</span>
									<span className={styles.timerUnit}>
										{pluralDays(displayDays)}
									</span>
								</div>
								{examDateInfo?.date && (
									<p className={styles.timerDate}>
										{formatExamDate(examDateInfo.date)}
									</p>
								)}
							</>
						)}

						<p className={styles.timerSubtext}>
							Уверенный результат начинается с подготовки
						</p>
					</div>

					<div style={{ textAlign: 'center', marginTop: 28 }}>
						<a
							href='#contacts'
							className={styles.cta}
							onClick={handleCtaClick}
							data-direction={direction}
							data-subject={subjectLabelDative ?? ''}
						>
							Подобрать программу подготовки
						</a>
					</div>
				</div>
			</Container>
		</SlideUp>
	);
}

'use client';

import { Container, SectionHeading, SlideUp } from '@/components';
import type { DirectionId } from '@/data/exams';
import { EXAM_CONFIG } from '@/data/exams';
import {
	findSubjectDate,
	formatDays,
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
	const [animateDigits, setAnimateDigits] = useState(false);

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
		if (prevRemaining.current !== remainingDays && remainingDays !== null) {
			setAnimateDigits(true);
			const timer = setTimeout(() => setAnimateDigits(false), 500);
			prevRemaining.current = remainingDays;
			return () => clearTimeout(timer);
		}
	}, [remainingDays]);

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

					<div className={styles.timer}>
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
									<span
										className={clsx(
											styles.digit,
											animateDigits && styles.digitAnimate,
										)}
									>
										{formatDays(remainingDays!)}
									</span>
									<span className={styles.timerUnit}>
										{pluralDays(remainingDays!)}
									</span>
								</div>
							</>
						)}

						{examDateInfo && examDateInfo.date && (
							<div className={styles.dateMeta}>
								<span className={styles.dateSource}>{examDateInfo.source}</span>
								<span
									className={clsx(
										styles.dateStatus,
										examDateInfo.confirmed && styles.confirmed,
										!examDateInfo.confirmed && styles.unconfirmed,
									)}
								>
									{examDateInfo.confirmed ? 'Подтверждено' : 'Не подтверждено'}
								</span>
							</div>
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

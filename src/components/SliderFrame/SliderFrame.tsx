import type { ReactNode, RefObject } from 'react';
import type { Swiper } from 'swiper';
import styles from './SliderFrame.module.css';

type SliderFrameProps = {
	children: ReactNode;
	swiperRef: RefObject<Swiper | null>;
	previousLabel: string;
	nextLabel: string;
};

export function SliderFrame({
	children,
	swiperRef,
	previousLabel,
	nextLabel,
}: SliderFrameProps) {
	return (
		<div className={styles.frame}>
			{children}
			<button
				type='button'
				className={styles.arrow}
				aria-label={previousLabel}
				onClick={() => swiperRef.current?.slidePrev()}
			>
				<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' aria-hidden='true'>
					<path d='M15 18l-6-6 6-6' strokeLinecap='round' strokeLinejoin='round' />
				</svg>
			</button>
			<button
				type='button'
				className={styles.arrow}
				aria-label={nextLabel}
				onClick={() => swiperRef.current?.slideNext()}
			>
				<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' aria-hidden='true'>
					<path d='M9 18l6-6-6-6' strokeLinecap='round' strokeLinejoin='round' />
				</svg>
			</button>
		</div>
	);
}

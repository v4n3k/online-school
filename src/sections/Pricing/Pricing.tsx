'use client';
'use no memo';

import { Button, Container, Dots, SectionHeading, SlideUp } from '@/components';
import { PLANS } from '@/data';
import clsx from 'clsx';
import { useRef, useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import 'swiper/css/navigation';
import { Autoplay, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import styles from './Pricing.module.css';

export function Pricing() {
	const plans = [...PLANS, ...PLANS];
	const [active, setActive] = useState(1);
	const swiperRef = useRef<SwiperType | null>(null);
	const [prevEl, setPrevEl] = useState<HTMLButtonElement | null>(null);
	const [nextEl, setNextEl] = useState<HTMLButtonElement | null>(null);

	return (
		<SlideUp className={styles.section} id='pricing'>
			<Container>
				<SectionHeading
					kicker='Цены'
					title='Прозрачные тарифы без скрытых платежей'
					subtitle='Первое занятие — бесплатно. Отмените в любой момент, привязка карты не нужна.'
				/>
				<div className={styles.sliderOuter}>
					<Swiper
						className={styles.slider}
						modules={[Autoplay, Navigation]}
						loop
						centeredSlides
						onSwiper={swiper => {
							swiperRef.current = swiper;
						}}
						onInit={swiper => {
							requestAnimationFrame(() => swiper.slideToLoop(1, 0));
						}}
						onSlideChange={swiper => setActive(swiper.realIndex % PLANS.length)}
						spaceBetween={24}
						slidesPerView={1.08}
						speed={700}
						navigation={{ prevEl, nextEl }}
						breakpoints={{
							720: { slidesPerView: 1.6 },
							1024: { slidesPerView: 2 },
						}}
					>
						{plans.map((plan, index) => (
							<SwiperSlide key={`${plan.name}-${index}`} className={styles.slide}>
								<article
									className={clsx(styles.card, plan.featured && styles.featured)}
								>
									{plan.featured ? (
										<span className={styles.hit}>Популярный</span>
									) : null}
									<h3 className={styles.name}>{plan.name}</h3>
									<p className={styles.price}>
										{plan.price}
										<span className={styles.period}> {plan.period}</span>
									</p>
									<p className={styles.desc}>{plan.desc}</p>
									<ul className={styles.features}>
										{plan.features.map(feature => (
											<li key={feature} className={styles.feature}>
												<span className={styles.check} aria-hidden='true'>
													<svg
														viewBox='0 0 24 24'
														fill='none'
														stroke='currentColor'
														strokeWidth='3'
													>
														<path
															d='M5 13l4 4 10-10'
															strokeLinecap='round'
															strokeLinejoin='round'
														/>
													</svg>
												</span>
												{feature}
											</li>
										))}
									</ul>
									<Button
										href='#contacts'
										variant={plan.featured ? 'primary' : 'secondary'}
										className={styles.cta}
									>
										Выбрать тариф
									</Button>
								</article>
							</SwiperSlide>
						))}
					</Swiper>
					<button
						ref={setPrevEl}
						className={styles.arrow}
						aria-label='Предыдущий тариф'
					>
						<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
							<path d='M15 18l-6-6 6-6' strokeLinecap='round' strokeLinejoin='round' />
						</svg>
					</button>
					<button
						ref={setNextEl}
						className={styles.arrow}
						aria-label='Следующий тариф'
					>
						<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
							<path d='M9 18l6-6-6-6' strokeLinecap='round' strokeLinejoin='round' />
						</svg>
					</button>
				</div>
				<Dots
					count={PLANS.length}
					active={active}
					labels={PLANS.map(p => p.name)}
					onSelect={index => {
						setActive(index);
						swiperRef.current?.slideToLoop(index);
					}}
				/>
			</Container>
		</SlideUp>
	);
}

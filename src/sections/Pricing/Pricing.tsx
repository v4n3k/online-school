'use client';
'use no memo';

import { Button, Container, Dots, SectionHeading, SliderFrame, SlideUp } from '@/components';
import { PLANS } from '@/data';
import clsx from 'clsx';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRef, useState } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import { Swiper, SwiperSlide } from 'swiper/react';
import styles from './Pricing.module.css';

export function Pricing() {
	const reducedMotion = useReducedMotion();
	const plans = [...PLANS, ...PLANS];
	const [active, setActive] = useState(1);
	const swiperRef = useRef<SwiperType | null>(null);

	return (
		<SlideUp className={styles.section} id='pricing'>
			<Container>
				<SectionHeading
					kicker='Цены'
					title='Прозрачные тарифы без скрытых платежей'
					subtitle='Первое занятие — бесплатно. Отмените в любой момент, привязка карты не нужна.'
				/>
				<SliderFrame
					swiperRef={swiperRef}
					previousLabel='Предыдущий тариф'
					nextLabel='Следующий тариф'
				>
					<Swiper
						key={reducedMotion ? 'static' : 'animated'}
						className={styles.slider}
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
						speed={reducedMotion ? 0 : 700}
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
				</SliderFrame>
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

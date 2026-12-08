import { Container, SectionHeading, SlideUp } from '@/components';
import { PROGRAMS } from '@/data';
import Image from 'next/image';
import styles from './Programs.module.css';

export function Programs() {
	return (
		<SlideUp className={styles.section} id='programs'>
			<Container>
				<SectionHeading
					kicker='Направления'
					title='Программа под каждого ученика'
					subtitle='Готовим по всем предметам ОГЭ, ЕГЭ и олимпиадным направлениям. Индивидуальный план под уровень, темп и цель — без групповых программ.'
				/>
				<div className={styles.grid}>
					{PROGRAMS.map(program => (
						<article key={program.title} className={styles.card}>
							<div className={styles.media}>
								<Image
									src={program.image}
									alt={program.imageAlt}
									fill
									sizes='(max-width: 860px) 100vw, 45vw'
								/>
							</div>
							<div className={styles.cardBody}>
								<div className={styles.cardHeader}>
									<span className={styles.kicker}>{program.kicker}</span>
								</div>
								<h3 className={styles.title}>{program.title}</h3>
								<p className={styles.text}>{program.text}</p>
								<ul className={styles.list}>
									{program.items.map(item => (
										<li key={item} className={styles.listItem}>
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
											{item}
										</li>
									))}
								</ul>
								<a href='#contacts' className={styles.link}>
									Записаться на бесплатное занятие
									<svg
										viewBox='0 0 24 24'
										fill='none'
										stroke='currentColor'
										strokeWidth='2.2'
									>
										<path
											d='M5 12h14M13 6l6 6-6 6'
											strokeLinecap='round'
											strokeLinejoin='round'
										/>
									</svg>
								</a>
							</div>
						</article>
					))}
				</div>
			</Container>
		</SlideUp>
	);
}

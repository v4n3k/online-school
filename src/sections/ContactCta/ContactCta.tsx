import { Container, SlideUp } from '@/components';
import { CHANNELS } from '@/data';
import { ContactForm } from './ContactForm';
import styles from './ContactCta.module.css';

export function ContactCta() {
	return (
		<SlideUp className={styles.section} id='contacts'>
			<Container>
				<div className={styles.panel}>
					<h2 className={styles.title}>
						Запишем на бесплатное пробное занятие
					</h2>
					<p className={styles.subtitle}>
						Позвоните или напишите нам — подберём индивидуальную программу под
						уровень ребёнка и ответим на все вопросы.
					</p>

					<ContactForm />

					<div className={styles.divider}>
						<span className={styles.dividerLine} />
						<span className={styles.dividerText}>Или напишите в мессенджер</span>
						<span className={styles.dividerLine} />
					</div>

					<div className={styles.channels}>
						<div className={styles.channelRow}>
							{CHANNELS.map(ch => {
								const Icon = ch.Icon;
								return (
									<a
										key={ch.href}
										href={ch.href}
										target='_blank'
										rel='noopener noreferrer'
										className={styles.channel}
									>
										<span className={styles.channelIcon}>
											<Icon
												className={
													ch.label === 'Telegram'
														? styles.iconTelegram
														: undefined
												}
											/>
										</span>
										<span className={styles.channelLabel}>{ch.label}</span>
									</a>
								);
							})}
						</div>
					</div>
				</div>
			</Container>
		</SlideUp>
	);
}

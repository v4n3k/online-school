'use client';
'use no memo';

import { Container, SectionHeading, SlideUp } from '@/components';
import styles from './Programs.module.css';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

const PROGRAMS = [
  {
    kicker: "ОГЭ",
    title: "Подготовка к ОГЭ",
    text: "Индивидуальная подготовка по любому предмету ОГЭ — от математики до английского. Программу строим под текущий уровень и цель ученика.",
    items: [
      "Все предметы ОГЭ — школьной программы и профильные",
      "Индивидуальная программа под ученика",
      "Регулярные пробники в формате ОГЭ",
      "Разбор типовых ошибок и ловушек",
      "Проверка домашних заданий с комментариями",
    ],
  },
  {
    kicker: "ЕГЭ",
    title: "Подготовка к ЕГЭ",
    text: "Индивидуальная подготовка к ЕГЭ по любым предметам — от математики профильного уровня до английского, обществознания и информатики.",
    items: [
      "Все предметы ЕГЭ — базового и профильного уровня",
      "Индивидуальная программа под цель — баллы, вуз, факультет",
      "Пробники в формате ЕГЭ с проверкой экспертом",
      "Разбор критериев и типичных ошибок",
      "Консультации по поступлению",
    ],
  },
  {
    kicker: "Олимпиады",
    title: "Олимпиадная подготовка",
    text: "Индивидуальная подготовка к перечневым олимпиадам и ВсОШ по выбранному предмету — от школьного этапа до заключительного.",
    items: [
      "Все предметы — олимпиадные направления по выбору",
      "Индивидуальная программа под цель ученика",
      "Разбор задач прошлых лет",
      "Тренировка на тайминг и стресс",
      "Бонусы: поступление и льготы в вузах",
    ],
  },
];

export function Programs() {
  return (
    <SlideUp className={styles.section} id="programs">
      <Container>
        <SectionHeading
          kicker="Направления"
          title="Программа под каждого ученика"
          subtitle="Готовим по всем предметам ОГЭ, ЕГЭ и олимпиадным направлениям. Индивидуальный план под уровень, темп и цель — без групповых программ."
        />
        <Swiper
          className={styles.slider}
          modules={[Navigation]}
          spaceBetween={24}
          slidesPerView={1.08}
          speed={600}
          navigation
          breakpoints={{
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 2.5 },
          }}
        >
          {PROGRAMS.map((program) => (
            <SwiperSlide key={program.title} className={styles.slide}>
              <article className={styles.card}>
                <div className={styles.cardHeader}>
                  <span className={styles.kicker}>{program.kicker}</span>
                </div>
                <h3 className={styles.title}>{program.title}</h3>
                <p className={styles.text}>{program.text}</p>
                <ul className={styles.list}>
                  {program.items.map((item) => (
                    <li key={item} className={styles.listItem}>
                      <span className={styles.check} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M5 13l4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <a href="#contacts" className={styles.link}>
                  Записаться на бесплатное занятие
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </Container>
    </SlideUp>
  );
}
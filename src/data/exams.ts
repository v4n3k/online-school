export type DirectionId = 'oge' | 'ege';

export interface ExamDateInfo {
	date: string | null;
	source: string;
	confirmed: boolean;
	sourceUrl?: string;
}

export interface SubjectOption {
	id: string;
	label: string;
	labelDative: string;
	examDate: ExamDateInfo;
}

export interface DirectionConfig {
	id: DirectionId;
	label: string;
	subjects: SubjectOption[];
}

const SOURCE_MINPROS = 'Минпросвещения РФ';
const SOURCE_MINPROS_SITE = 'https://edu.gov.ru/';

const EGE_SUBJECTS: SubjectOption[] = [
	{
		id: 'rus',
		label: 'Русский язык',
		labelDative: 'русскому языку',
		examDate: {
			date: '2027-06-04',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'math_prof',
		label: 'Математика (профильная)',
		labelDative: 'математике (профильной)',
		examDate: {
			date: '2027-06-07',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'math_base',
		label: 'Математика (базовая)',
		labelDative: 'математике (базовой)',
		examDate: {
			date: '2027-06-07',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'fiz',
		label: 'Физика',
		labelDative: 'физике',
		examDate: {
			date: '2027-06-10',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'him',
		label: 'Химия',
		labelDative: 'химии',
		examDate: {
			date: '2027-06-01',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'bio',
		label: 'Биология',
		labelDative: 'биологии',
		examDate: {
			date: '2027-06-15',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'ist',
		label: 'История',
		labelDative: 'истории',
		examDate: {
			date: '2027-06-01',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'obs',
		label: 'Обществознание',
		labelDative: 'обществознанию',
		examDate: {
			date: '2027-06-10',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'geo',
		label: 'География',
		labelDative: 'географии',
		examDate: {
			date: '2027-06-15',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'lit',
		label: 'Литература',
		labelDative: 'литературе',
		examDate: {
			date: '2027-06-01',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'eng',
		label: 'Английский язык',
		labelDative: 'английскому языку',
		examDate: {
			date: '2027-06-15',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'inf',
		label: 'Информатика',
		labelDative: 'информатике',
		examDate: {
			date: '2027-06-18',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
];

const OGE_SUBJECTS: SubjectOption[] = [
	{
		id: 'rus',
		label: 'Русский язык',
		labelDative: 'русскому языку',
		examDate: {
			date: '2027-06-11',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'math',
		label: 'Математика',
		labelDative: 'математике',
		examDate: {
			date: '2027-06-02',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'fiz',
		label: 'Физика',
		labelDative: 'физике',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'him',
		label: 'Химия',
		labelDative: 'химии',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'bio',
		label: 'Биология',
		labelDative: 'биологии',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'ist',
		label: 'История',
		labelDative: 'истории',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'obs',
		label: 'Обществознание',
		labelDative: 'обществознанию',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'geo',
		label: 'География',
		labelDative: 'географии',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'lit',
		label: 'Литература',
		labelDative: 'литературе',
		examDate: {
			date: '2027-06-08',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'eng',
		label: 'Английский язык',
		labelDative: 'английскому языку',
		examDate: {
			date: '2027-06-05',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
	{
		id: 'inf',
		label: 'Информатика',
		labelDative: 'информатике',
		examDate: {
			date: '2027-06-05',
			source: SOURCE_MINPROS,
			confirmed: true,
			sourceUrl: SOURCE_MINPROS_SITE,
		},
	},
];

export const EXAM_CONFIG: DirectionConfig[] = [
	{
		id: 'oge',
		label: 'ОГЭ',
		subjects: OGE_SUBJECTS,
	},
	{
		id: 'ege',
		label: 'ЕГЭ',
		subjects: EGE_SUBJECTS,
	},
];

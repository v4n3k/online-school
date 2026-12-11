import type { DirectionId, ExamDateInfo } from '@/data/exams';
import { EXAM_CONFIG } from '@/data/exams';

export function findSubjectDate(
	direction: DirectionId,
	subjectId: string,
): ExamDateInfo | null {
	const dir = EXAM_CONFIG.find(d => d.id === direction);
	if (!dir) return null;
	const subject = dir.subjects.find(s => s.id === subjectId);
	return subject?.examDate ?? null;
}

export function getSubjectLabelDative(
	direction: DirectionId,
	subjectId: string,
): string | null {
	const dir = EXAM_CONFIG.find(d => d.id === direction);
	if (!dir) return null;
	const subject = dir.subjects.find(s => s.id === subjectId);
	return subject?.labelDative ?? null;
}

export function getDirectionLabel(direction: DirectionId): string {
	return EXAM_CONFIG.find(d => d.id === direction)?.label ?? '';
}

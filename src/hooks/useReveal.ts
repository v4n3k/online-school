'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export type UseRevealOptions = {
	threshold?: number;
	rootMargin?: string;
};

export function useReveal<T extends HTMLElement = HTMLDivElement>(
	{ threshold = 0.2, rootMargin }: UseRevealOptions = {},
) {
	const ref = useRef<T>(null);
	const reducedMotion = useReducedMotion();
	const [state, setState] = useState<'initial' | 'waiting' | 'visible'>('initial');

	const revealed = state === 'visible';

	useEffect(() => {
		const element = ref.current;
		if (!element || revealed) return;
		if (reducedMotion || !('IntersectionObserver' in window)) {
			const frame = requestAnimationFrame(() => setState('visible'));
			return () => cancelAnimationFrame(frame);
		}

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setState('visible');
					observer.disconnect();
				} else {
					setState('waiting');
				}
			},
			{ threshold, rootMargin },
		);

		observer.observe(element);
		return () => observer.disconnect();
	}, [threshold, rootMargin, reducedMotion, revealed]);

	return {
		ref,
		visible: revealed || reducedMotion,
		waiting: state === 'waiting' && !reducedMotion,
	};
}

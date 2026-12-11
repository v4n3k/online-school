'use client';

import { useEffect, useRef, useState } from 'react';

export type UseRevealOptions = {
	threshold?: number;
	rootMargin?: string;
};

export function useReveal(options: UseRevealOptions = {}) {
	const { threshold = 0.2, rootMargin } = options;
	const ref = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			setVisible(true);
			return;
		}

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setVisible(true);
					observer.unobserve(el);
				}
			},
			{ threshold, rootMargin },
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return { ref, visible };
}

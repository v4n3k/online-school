'use client';

import { useEffect, useRef, useState } from 'react';

export type UseRevealOptions = {
	/** IntersectionObserver threshold (default: 0.2). */
	threshold?: number;
};

/**
 * Hook that observes the wrapper element and toggles a `visible` state when
 * it comes into view.  Respects `prefers-reduced-motion: reduce`.
 *
 * Returns a `ref` to attach to the wrapper element and a `visible` boolean
 * that consumers can use to toggle a class or data attribute.
 *
 * @example
 * ```tsx
 * const { ref, visible } = useReveal({ threshold: 0.2 });
 * return <div ref={ref} data-revealed={visible ? 'true' : undefined}>{children}</div>;
 * ```
 */
export function useReveal(options: UseRevealOptions = {}) {
	const { threshold = 0.2 } = options;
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
			{ threshold },
		);

		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	return { ref, visible };
}

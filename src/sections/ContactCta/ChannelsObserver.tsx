'use client';

import { useReveal, type UseRevealOptions } from '@/hooks/useReveal';

export type ChannelsObserverProps = {
	children: React.ReactNode;
	/** @default 0.2 */
	threshold?: UseRevealOptions['threshold'];
};

/**
 * Client component that wraps channel links and reveals them with a fade-in
 * animation when scrolled into view.
 *
 * Follows the same pattern as `SlideUp`: it is a `'use client'` component
 * that renders its children inside a wrapper and runs an IntersectionObserver
 * to set a data attribute that triggers the CSS animation.
 */
export function ChannelsObserver({
	children,
	threshold,
}: ChannelsObserverProps) {
	const { ref, visible } = useReveal(
		threshold !== undefined ? { threshold } : undefined,
	);

	return (
		<div ref={ref} data-ch-visible={visible ? 'true' : undefined}>
			{children}
		</div>
	);
}

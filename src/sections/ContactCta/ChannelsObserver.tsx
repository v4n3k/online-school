'use client';

import { useReveal, type UseRevealOptions } from '@/hooks/useReveal';

export type ChannelsObserverProps = {
	children: React.ReactNode;
	threshold?: UseRevealOptions['threshold'];
};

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

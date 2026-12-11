'use client';

import { useReveal, type UseRevealOptions } from '@/hooks/useReveal';

export type ChannelsObserverProps = {
	children: React.ReactNode;
	threshold?: UseRevealOptions['threshold'];
	rootMargin?: UseRevealOptions['rootMargin'];
};

export function ChannelsObserver({
	children,
	threshold,
	rootMargin = '0px 0px 40px 0px',
}: ChannelsObserverProps) {
	const { ref, visible } = useReveal({
		...(threshold !== undefined && { threshold }),
		rootMargin,
	});

	return (
		<div ref={ref} data-ch-visible={visible ? 'true' : undefined}>
			{children}
		</div>
	);
}

'use client';

import clsx from 'clsx';
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { useReveal } from '@/hooks/useReveal';
import styles from './SlideUp.module.css';

type SlideUpOwnProps<E extends ElementType> = {
	as?: E;
	children: ReactNode;
	className?: string;
};

type SlideUpProps<E extends ElementType> = SlideUpOwnProps<E> &
	Omit<ComponentPropsWithoutRef<E>, keyof SlideUpOwnProps<E>>;

export const SlideUp = <E extends ElementType = 'section'>({
	as,
	children,
	className,
	...props
}: SlideUpProps<E>) => {
	const { ref, waiting } = useReveal<HTMLElement>({ threshold: 0.1 });
	const Component = (as ?? 'section') as ElementType;
	const classes = clsx(styles.root, waiting && styles.waiting, className);

	return (
		<Component ref={ref} className={classes} {...props}>
			{children}
		</Component>
	);
};

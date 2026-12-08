import { WhatsAppIcon, TelegramIcon, MaxIcon } from '@/icons';
import type { SVGProps } from 'react';

export interface Channel {
	label: string;
	href: string;
	Icon: (props: SVGProps<SVGSVGElement>) => React.ReactNode;
}

export const CHANNELS: Channel[] = [
	{
		label: 'WhatsApp',
		href: 'https://wa.me/79168091115?s=p',
		Icon: WhatsAppIcon,
	},
	{
		label: 'Telegram',
		href: 'https://t.me/azimutschoolru',
		Icon: TelegramIcon,
	},
	{
		label: 'Max',
		href: 'https://max.ru/u/f9LHodD0cOKphr_HZD3jRmqysVn709TYgbJOBH_AAKHKxKQTE8cJSU9aa4s',
		Icon: MaxIcon,
	},
];
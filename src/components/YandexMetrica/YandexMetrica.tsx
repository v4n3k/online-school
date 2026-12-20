'use client';

import Script from 'next/script';

const COUNTER_ID = process.env.NEXT_PUBLIC_YM_COUNTER_ID;

export function YandexMetrica() {
	if (!COUNTER_ID || !/^\d+$/.test(COUNTER_ID)) {
		return null;
	}

	return (
		<>
			<Script
				id='ym-script'
				strategy='afterInteractive'
				dangerouslySetInnerHTML={{
					__html: `
						(function(m,e,t,r,i,k,a){
							m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
							m[i].l=1*new Date();
							for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}
							k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
						})
						(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");

						ym(${COUNTER_ID},"init",{
							clickmap:true,
							trackLinks:true,
							accurateTrackBounce:true,
							webvisor:true
						});
					`,
				}}
			/>
			<noscript>
				<div>
					{/* The tracking pixel must work without JavaScript. */}
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={`https://mc.yandex.ru/watch/${COUNTER_ID}`}
						style={{ position: 'absolute', left: '-9999px' }}
						alt=''
					/>
				</div>
			</noscript>
		</>
	);
}

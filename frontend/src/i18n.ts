import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';

export default getRequestConfig(async () => {
    // 쿠키에서 locale 읽기, 없으면 기본값 'ko'
    const cookieStore = await cookies();
    const locale = cookieStore.get('NEXT_LOCALE')?.value || 'ko';

    return {
        locale,
        messages: (await import(`../messages/${locale}.json`)).default
    };
});

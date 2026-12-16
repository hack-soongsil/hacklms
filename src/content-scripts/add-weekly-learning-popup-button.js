const popupOptions = 'top=100, left=100, width=800, height=600, status=no, menubar=no, toolbar=no, resizable=yes';
async function loadViewUrls() {
    const courseId = location.pathname.split('/')[2];
    const token = document.cookie.match(/(?:^|;\s*)xn_api_token=([^;]+)/)?.[1];
    const response = await fetch(`/learningx/api/v1/courses/${courseId}/modules?include_detail=true`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!response.ok) throw new Error(`강의 목록 조회 실패 (HTTP ${response.status})`);

    const urls = new Map();
    for (const week of await response.json()) {
        console.log(week);
        for (const item of week.module_items) {
            const media = item.content_data?.item_content_data;
            if (!media?.view_url) continue;
            if (item.content_type !== 'attendance_item' || item.content_data?.item_content_type !== 'commons') continue;
            if (media?.content_type === 'zoom') continue;
            if (['movie', 'pdf', 'file'].includes(media.content_type)) {
                urls.set(String(item.module_item_id), {
                    title: item.title,
                    view_url: media.view_url,
                    content_type: media.content_type,
                });
            }
        }
    }
    return urls;
}

function addButton(row, viewUrls) {
    const slot = row.querySelector('.xnmb-module_item-middle-wrapper');
    if (!slot || slot.querySelector('.hacklms-weekly-popup')) return;

	const link = row.querySelector('a.xnmb-module_item-left-title[href]');
	if (!link) return;
	const title = link.textContent.trim() || 'LMS';
	const itemId = new URL(link.href).pathname.match(/\/modules\/items\/(\d+)\/?$/)?.[1];
    // console.log('itemId', itemId);

    const button = row.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = 'hacklms-weekly-popup';
    button.title = '팝업으로 열기';
    button.setAttribute('aria-label', title + ' 팝업으로 열기');
    button.innerHTML = `
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"
             fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 4h6v6m0-6L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>
        </svg>`;
    button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const media = viewUrls.get(itemId);
        const popup = window.open(media?.view_url || link.href, media?.title || title, popupOptions);
        if (!popup) return alert('팝업이 차단되었습니다.');
        // window.open(viewUrls.get(itemId)?.view_url || link.href, '_blank', 'noopener');
    });
    slot.append(button);
}

(async () => {
    const viewUrls = await loadViewUrls().catch(error => {
        console.warn('주차학습 정보를 불러오지 못해 제목 링크를 사용합니다.', error);
        return new Map();
    });

    console.log('viewUrls', viewUrls);

    let observer;
    function observeFrame(frame) {
        observer?.disconnect();
        const doc = frame?.contentDocument;
        if (!doc) return;

        const rowSelector = '.xnmb-module_item-wrapper';
        doc.querySelectorAll(rowSelector).forEach(row => addButton(row, viewUrls));
        observer = new MutationObserver(records => {
            const rows = new Set();
            for (const record of records) {
                for (const node of record.addedNodes) {
                    if (node.nodeType !== Node.ELEMENT_NODE || !doc.contains(node)) continue;
                    if (node.matches(rowSelector)) rows.add(node);
                    node.querySelectorAll(rowSelector).forEach(row => rows.add(row));
                }
            }
            rows.forEach(row => addButton(row, viewUrls));
        });
        observer.observe(doc, { childList: true, subtree: true });
    }

    const selector = 'iframe#tool_content';
    document.addEventListener('load', event => {
        if (event.target.matches?.(selector)) observeFrame(event.target);
    }, true);
    observeFrame(document.querySelector(selector));
})();

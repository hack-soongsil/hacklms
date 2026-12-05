const PLAYER_ASSET_PATTERN = /\/uniplayer\/(?:intro|preloader)\.mp4(?:[?#]|$)/i;
const MP4_PATTERN = /\.mp4(?:[?#]|$)/i;

export function isDownloadableMp4(url) {
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:'
            && MP4_PATTERN.test(parsed.href)
            && !PLAYER_ASSET_PATTERN.test(parsed.href);
    } catch {
        return false;
    }
}

function sanitizeDownloadFilename(name) {
    return (name || 'video.mp4')
        .replace(/[\\/:*?"<>|]/g, '_')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 204) || 'video.mp4';
}

export function downloadVideo(data, sendResponse) {
    const videoUrl = data?.videoUrl;
    const filename = sanitizeDownloadFilename(data?.filename);
    if (!isDownloadableMp4(videoUrl)) {
        sendResponse({ downloadId: null, errorMessage: '지원하지 않는 영상 URL입니다.' });
        return;
    }
    chrome.downloads.download({
        url: videoUrl,
        filename,
        saveAs: true,
        conflictAction: 'uniquify'
    }, (downloadId) => {
        const errorMessage = chrome.runtime.lastError?.message ?? null;
        sendResponse({ downloadId: downloadId ?? null, errorMessage });
    });
    return true;
}

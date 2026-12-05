import './referer-rules.js';
import { getCapturedMp4 } from './video-capture.js';
import { downloadVideo } from './video-download.js';
import { completeVideoProgress, reportVideoProgress } from './video-progress.js';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('background received message:', message);
    if (message.target !== 'background') return;

    switch (message.type) {
        case 'complete-video-progress': {
            completeVideoProgress(message.data);
            return;
        }
        case 'get-video-progress':
            reportVideoProgress(message.data);
            return;
        case 'get-captured-mp4': {
            const tabId = sender.tab?.id ?? message.data?.tabId;
            getCapturedMp4(tabId)
                .then(videoUrl => sendResponse({ videoUrl }))
                .catch(error => sendResponse({ videoUrl: null, errorMessage: error.message }));
            return true;
        }
        case 'download-video':
            return downloadVideo(message.data, sendResponse);
        default:
            console.warn('background received message with unknown type:', message);
            return;
    }
});

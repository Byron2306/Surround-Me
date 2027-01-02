import {publishedDemoUrl} from './world-art/published-demo.mjs?v=20270102-street-perspective-1';
const canonical=publishedDemoUrl(location.href);
if(canonical!==location.href)history.replaceState(null,'',canonical);
await import('./game.js?v=20270102-street-perspective-1');

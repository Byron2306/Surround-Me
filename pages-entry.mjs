import {publishedDemoUrl} from './world-art/published-demo.mjs';
const canonical=publishedDemoUrl(location.href);
if(canonical!==location.href)history.replaceState(null,'',canonical);
await import('./game.js?v=published-town-20270102-uncorrected-list-1');

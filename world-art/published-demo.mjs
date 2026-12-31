// Canonical public entry; local development URLs retain all review modes.
export function publishedDemoUrl(href){
 const url=new URL(href);
 if(url.hostname.toLowerCase()!=='byron2306.github.io'||!/^\/Surround-Me(?:\/|$)/.test(url.pathname))return href;
 url.searchParams.set('district','town');url.searchParams.set('first-walk','1');
 for(const key of ['suburb','fringe','house-variant','house-test','ground','fringeart','town-debug'])url.searchParams.delete(key);
 return url.href;
}

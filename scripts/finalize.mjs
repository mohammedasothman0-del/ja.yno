import fs from 'node:fs';import path from 'node:path';
import { ADMIN_PORTAL as portal } from '../netlify/lib/portal.mjs';
// The portal is packaged with this release; deployment does not depend on any admin environment variable.
const dir=path.join('dist',portal);fs.mkdirSync(dir,{recursive:true});fs.renameSync('dist/admin.html',path.join(dir,'index.html'));
fs.appendFileSync('dist/_headers',`\n/${portal}\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Cache-Control: no-store\n  Referrer-Policy: no-referrer\n/${portal}/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Cache-Control: no-store\n  Referrer-Policy: no-referrer\n`);
const url=process.env.SITE_URL||process.env.URL||'';let base='';try{const u=new URL(url);if(u.protocol==='https:'&&!u.username&&!u.password)base=u.origin;}catch{}
if(base){let html=fs.readFileSync('dist/index.html','utf8');html=html.replace('</head>',`<link rel="canonical" href="${base}/"><meta property="og:url" content="${base}/"></head>`).replace(/((?:property="og:image"|name="twitter:image") content=")\//g,'$1'+base+'/').replace(/("(?:image|hasMenu)": ")\//g,'$1'+base+'/');fs.writeFileSync('dist/index.html',html);fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}/</loc></url></urlset>\n`);}
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /.netlify/\n${base?`Sitemap: ${base}/sitemap.xml\n`:''}`);

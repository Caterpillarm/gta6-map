// 把 dist/ 同步到仓库根：index.html + assets/ + data/，GitHub Pages 从 main/root 服务。
import { cpSync, rmSync, existsSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
for (const name of ['index.html', 'assets', 'data']) {
  const dest = `${root}${name}`;
  if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
  cpSync(`${root}dist/${name}`, dest, { recursive: true });
}
console.log('synced dist -> repo root (index.html, assets/, data/)');

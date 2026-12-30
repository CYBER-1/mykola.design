# mykola.design

The portfolio of Mykola Mykhailian, product designer for AI and data tools.

The site is one login page. The portfolio itself is in `room.json`, encrypted with QuantumLock (built by Mykola Mykhailian): every page, its code, pictures, video and 3D, and the private visitor stats page. The Moon's close-up ground pictures are in `ground.wasm`, encrypted the same way, with its key inside `room.json`. The passphrase opens the portfolio in the visitor's browser and never leaves the device. Only the login page below is plain.

- `index.html`, `lock.css`, `lock.js`, `field.js`: the login page
- `sky.js`, `stars.js`: the night sky behind it, stars that turn slowly about the Moon
- `moon.js`, `moon-*.webp`: the Moon, a globe drawn in the browser from a surface map and an elevation map
- `sats.js`, `sat3d.js`: small spacecraft drawn in 3D in the browser, now and then passing
- `worker.js`, `wasm_exec.js`, `engine.json`: QuantumLock, compiled to WebAssembly
- `room.json`: the encrypted portfolio; `room.meta.json`: its size and version, so the page can show how much has arrived and never reads an old copy
- `ground.wasm`: the encrypted Moon ground pictures, opened only when someone looks closely at the Moon inside the portfolio
- `site.js`: shows the decrypted site from memory
- `track.js`: the visit log (IP address and its approximate location, pages, clicks and scrolling, and which shared link or app a visit came from; never the passphrase or anything typed)
- `404.html`: sends old links, and reloads inside the opened site, to the login page
- `og.jpg`, `og-2.jpg`, `og-3.jpg`: the picture shown when the address is shared (the tags name `og-3.jpg`, through the visit log, which notes which app fetched it; `og-2.jpg` stays for old links)
- `vault/`: a folder no person is sent to; `robots.txt` asks crawlers to stay out, and visits to it are logged

The previous site is commit 112e271 in this branch's history (the same files as 86b9db2, the old site's last commit). To go back, revert the commits made since then (`git revert --no-commit 112e271..master`, then commit). That needs no force push.

The photo of the Earth's horizon and the Moon's surface and elevation maps are NASA's and in the public domain. Everything else is not licensed for reuse or AI training.

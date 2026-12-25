# demo.heartbank.us

Still pictures of the heartbank.us page as it went live on December 23, 2026: on a phone and on a computer, in English and Khmer, by day and by night. A dated record. The live page at <https://heartbank.us/> is the source, and these are not redrawn when it changes. Nothing here can be bought or used.

**Front door:** <https://demo.heartbank.us/> · **The wall** (every screen at once): <https://demo.heartbank.us/wall.html>

## Rebuild

```sh
node freeze.mjs          # the six boards and canvas.json, from the bytes the live site served (page/live-*.html.gz)
node kit/shots.mjs       # covers, front pages, wall and link-preview card
python3 kit/check.py     # the template is the released one, untouched
```

`kit/` is a copy of `brand.333.eco/demo/`, never edited here. This site's words, colors and groups are in `demo.json`. Hidden from search by named crawler, with no `robots.txt`, so link previews work. The Khmer is our draft until a native reader approves it.

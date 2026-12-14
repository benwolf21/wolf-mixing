# Streaming menu regression check

Open both `index.html#work` and `fr.html#work` with browser zoom at 100%.
Wait for fonts to load. Use a responsive viewport 880 CSS pixels high.

| Width in CSS pixels | What to check |
| --- | --- |
| 320, 360 | The + control may wrap. The menu should start below the last row of controls. |
| 375, 390, 414 | Open + on each credit that has it. Every service must be readable without scrolling sideways. |
| 520, 521 | Resize with the menu open. It should stay below its trigger as the layout changes. |
| 1060, 1061, 1280 | Check both the stacked and desktop credit layouts. The menu should stay inside the viewport. |

At 375 px the previous layout placed the menu's right edge at 471 px.
To measure an open menu in the browser console, run

```js
const rect = document.querySelector('details.oth[open] .menu').getBoundingClientRect()
console.assert(rect.left >= 0 && rect.right <= innerWidth, rect)
```

Tab to + and press Enter, then Tab again. Focus should reach the first service.
Press Escape. The menu should close and focus should return to +.
Reopen it and click outside the menu to check pointer dismissal.
No external service needs to be opened.

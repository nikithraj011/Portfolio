import { useEffect, useState } from "react";

/** Types each word, pauses, deletes it, then moves to the next. */
export default function useTypewriter(words, { type = 70, erase = 35, hold = 1600 } = {}) {
  const [text, setText] = useState("");
  const key = words.join("|");
  useEffect(() => {
    if (!words.length) { setText(""); return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let i = 0;
      setText(words[0]);
      const id = words.length > 1 ? setInterval(() => setText(words[++i % words.length]), 2500) : null;
      return () => id && clearInterval(id);
    }
    let w = 0, c = 0, deleting = false, timer;
    const tick = () => {
      const word = words[w % words.length];
      c += deleting ? -1 : 1;
      setText(word.slice(0, c));
      let delay = deleting ? erase : type;
      if (!deleting && c === word.length) { deleting = true; delay = hold; }
      else if (deleting && c === 0) { deleting = false; w++; delay = 350; }
      timer = setTimeout(tick, delay);
    };
    tick();
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return text;
}

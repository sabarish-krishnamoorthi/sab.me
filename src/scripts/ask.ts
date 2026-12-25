// "Suggest a problem": keeps the link to X's composer in step with what the reader has typed.
// The words go from this page straight into that link; nothing is sent to this site.
const box = document.querySelector<HTMLTextAreaElement>('[data-ask-text]');
const link = document.querySelector<HTMLAnchorElement>('[data-ask-link]');

if (box && link) {
  const handle = link.dataset['handle'] ?? '';
  const update = () => {
    const words = box.value.trim().replace(/\s+/g, ' ');
    link.href = `https://x.com/intent/post?text=${encodeURIComponent(`${handle} ${words}`)}`;
  };
  box.addEventListener('input', update);
  update();
}

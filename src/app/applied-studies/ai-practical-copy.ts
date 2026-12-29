type AiLanguage = 'ru'|'uk'|'en';
const copyLabels = {
  ru: { copied:'Скопировано', selected:'Текст выделен', copy:'Копировать', failed:'Выделите и скопируйте текст' },
  uk: { copied:'Скопійовано', selected:'Текст виділено', copy:'Копіювати', failed:'Виділіть і скопіюйте текст' },
  en: { copied:'Copied', selected:'Text selected', copy:'Copy', failed:'Select and copy the text' }
} as const;
export abstract class AiPromptCopy {
  abstract readonly locale: AiLanguage;
  async copyPrompt(event: MouseEvent): Promise<void> {
    const button = (event.target as Element|null)?.closest<HTMLButtonElement>('button[data-ai-copy]');
    const pre = button?.closest('.ai-prompt')?.querySelector('pre');
    if (!button || !pre) return;
    const doc = pre.ownerDocument, win = doc.defaultView, labels = copyLabels[this.locale];
    event.preventDefault();
    try {
      if (!win?.navigator.clipboard) throw new Error('Clipboard unavailable');
      await win.navigator.clipboard.writeText(pre.textContent ?? '');
      button.textContent = labels.copied;
    } catch {
      try {
        const selection = win?.getSelection();
        if (!selection) throw new Error('Selection unavailable');
        const range = doc.createRange();range.selectNodeContents(pre);
        selection.removeAllRanges();selection.addRange(range);
        button.textContent = labels.selected;
      } catch { button.textContent = labels.failed; }
    }
    win?.setTimeout(() => { if(button.isConnected) button.textContent=labels.copy; }, 1500);
  }
}

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

export function WhatsAppButton() {
  if (!WHATSAPP_NUMBER) return null;

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Olá! Vi o site da Retalhos Arte e queria saber mais :)"
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:shadow-xl"
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden="true">
        <path d="M16.004 3C9.377 3 4 8.377 4 15.004c0 2.365.657 4.575 1.797 6.462L4 29l7.73-1.756a11.94 11.94 0 0 0 4.274.79h.005c6.627 0 12.004-5.377 12.004-12.004C28.013 8.377 22.636 3 16.004 3Zm0 21.807h-.004a9.77 9.77 0 0 1-4.976-1.362l-.357-.212-3.688.838.84-3.593-.233-.369a9.76 9.76 0 0 1-1.502-5.205c0-5.406 4.4-9.805 9.807-9.805 2.62 0 5.082 1.02 6.933 2.873a9.735 9.735 0 0 1 2.87 6.936c0 5.406-4.4 9.805-9.69 9.899Zm5.373-7.34c-.294-.147-1.74-.858-2.01-.956-.27-.098-.467-.147-.663.147-.196.294-.76.956-.932 1.152-.171.196-.343.22-.637.073-.294-.147-1.242-.457-2.366-1.458-.874-.78-1.464-1.744-1.636-2.038-.171-.294-.018-.453.129-.6.132-.132.294-.343.441-.514.147-.171.196-.294.294-.49.098-.196.049-.367-.024-.514-.073-.147-.663-1.598-.909-2.19-.24-.575-.483-.497-.663-.506l-.564-.01c-.196 0-.514.073-.783.367-.27.294-1.03 1.006-1.03 2.454s1.054 2.846 1.201 3.042c.147.196 2.075 3.168 5.028 4.44.703.303 1.251.484 1.678.62.705.224 1.347.192 1.854.117.566-.084 1.74-.712 1.986-1.4.245-.688.245-1.278.171-1.4-.073-.123-.27-.196-.564-.343Z" />
      </svg>
    </a>
  );
}

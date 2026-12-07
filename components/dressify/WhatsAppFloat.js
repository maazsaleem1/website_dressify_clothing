import { whatsAppUrl } from "../../helpers/whatsapp";

export default function WhatsAppFloat() {
  const href = whatsAppUrl(
    "Hi Dressify, I have a question about your menswear."
  );

  return (
    <a
      href={href}
      className="df-wa-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <svg
        viewBox="0 0 32 32"
        width="28"
        height="28"
        aria-hidden
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M19.11 17.4c-.3-.15-1.76-.87-2.03-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.74-1.64-2.03-.17-.3-.02-.46.13-.6.13-.13.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.5-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"
        />
        <path
          fill="currentColor"
          d="M16.04 3C9.4 3 4 8.37 4 14.97c0 2.1.55 4.15 1.6 5.96L4 29l8.27-2.16c1.74.95 3.7 1.45 5.7 1.45h.01c6.63 0 12.03-5.37 12.03-11.97C30.01 8.37 24.67 3 16.04 3zm0 21.8h-.01c-1.79 0-3.54-.48-5.07-1.39l-.36-.21-4.91 1.28 1.31-4.78-.24-.39A9.7 9.7 0 0 1 6.2 14.97c0-5.41 4.43-9.81 9.85-9.81 5.42 0 9.84 4.4 9.84 9.81 0 5.41-4.43 9.83-9.85 9.83z"
        />
      </svg>
      <span className="df-wa-float-label">WhatsApp</span>
    </a>
  );
}

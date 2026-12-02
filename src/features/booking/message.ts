import type { Cabin } from '@/data/cabins';
import type { Plan } from '@/data/plans';
import { formatCop } from '@/lib/pricing';
import type { BookingEstimate } from './estimate';
import type { BookingRequest } from './schema';

interface MessageContext {
  plan?: Plan;
  cabin?: Cabin;
  estimate: BookingEstimate | null;
}

/** The WhatsApp text the glamping receives for a booking request. */
export function buildBookingMessage(
  request: BookingRequest,
  { plan, cabin, estimate }: MessageContext
) {
  const lines = [
    'Hola! Me gustaría solicitar una reserva:',
    `*Nombre:* ${request.nombre} ${request.apellido}`,
    `*Cabaña:* ${cabin?.name ?? 'Por definir'}`,
    `*Plan:* ${plan?.title ?? request.plan}`,
    `*Personas:* ${request.personas}`,
    `*Llegada:* ${request.dateRange.from.toLocaleDateString()}`,
    `*Salida:* ${request.dateRange.to.toLocaleDateString()}`,
  ];
  if (estimate) {
    lines.push(`*Estimado:* ${formatCop(estimate.total)} (${estimate.nights} noche(s))`);
  }
  return lines.join('\n');
}

/**
 * Opens WhatsApp with the request. Phones navigate (no popup blocker, opens the app);
 * desktops try a new tab and fall back to this one when the popup is blocked.
 */
export function openWhatsApp(url: string) {
  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    window.location.href = url;
    return;
  }
  try {
    const opened = window.open(url, '_blank');
    if (!opened || opened.closed) {
      window.location.href = url;
      return;
    }
    // Cut the back-reference instead of passing 'noopener', which makes window.open return null.
    opened.opener = null;
  } catch {
    // Some in-app browsers throw on window.open.
    window.location.href = url;
  }
}

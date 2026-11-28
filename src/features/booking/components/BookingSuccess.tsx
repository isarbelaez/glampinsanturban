import { CheckCircle2 } from 'lucide-react';
import { primaryButtonClass } from './fieldStyles';

interface BookingSuccessProps {
  whatsappUrl: string;
  onBack: () => void;
}

export function BookingSuccess({ whatsappUrl, onBack }: BookingSuccessProps) {
  return (
    <section className="bg-background pt-32 pb-24 md:pt-40" id="reservar">
      <div className="container mx-auto px-5 md:px-8">
        <div className="bg-card border-border mx-auto max-w-xl rounded-lg border p-8 text-center md:p-12">
          <CheckCircle2 size={56} aria-hidden="true" className="text-success mx-auto mb-6" />
          <h1 className="font-display text-foreground text-3xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
            ¡Tu reserva ha sido enviada!
          </h1>
          <p role="status" className="text-muted-foreground mt-4 mb-8 text-base md:text-lg">
            En un momento nos contactaremos contigo. Serás redirigido a WhatsApp para finalizar los
            detalles. Si no eres redirigido automáticamente, haz clic en el botón de abajo:
          </p>
          <div className="flex flex-col items-center gap-3">
            <a href={whatsappUrl} className={primaryButtonClass}>
              Abrir WhatsApp
            </a>
            <button
              type="button"
              onClick={onBack}
              className="text-link focus-visible:ring-ring/40 min-h-11 rounded-md px-4 font-medium underline underline-offset-4 outline-none focus-visible:ring-3"
            >
              Volver al formulario
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

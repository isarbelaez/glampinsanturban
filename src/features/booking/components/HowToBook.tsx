const steps = [
  { title: 'Cuéntanos tu plan', text: 'Elige cabaña, plan, personas y las fechas que te sirven.' },
  { title: 'Confirma por WhatsApp', text: 'Te abrimos el chat con tu solicitud lista para enviar.' },
  { title: 'Reserva con el 50%', text: 'Pagas el anticipo y el resto 1 día antes de llegar.' },
];

export function HowToBook() {
  return (
    <section aria-labelledby="como-reservar" className="mt-12 md:mt-16">
      <h2
        id="como-reservar"
        className="font-display text-foreground mb-6 text-2xl font-semibold tracking-[-0.02em]"
      >
        Cómo reservar
      </h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="bg-card border-border rounded-lg border p-5">
            <span
              aria-hidden="true"
              className="bg-muted text-foreground font-display mb-3 flex size-8 items-center justify-center rounded-full text-sm font-semibold"
            >
              {i + 1}
            </span>
            <h3 className="font-display text-foreground text-lg font-semibold">{step.title}</h3>
            <p className="text-muted-foreground mt-1 text-base">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

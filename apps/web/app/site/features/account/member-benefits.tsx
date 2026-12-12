const benefits = [
  {
    title: 'Save it for later',
    text: 'Add a movie to your watchlist the moment you hear about it.',
  },
  {
    title: 'Remember it all',
    text: 'Mark what you have seen, so you never pick the same movie twice by accident.',
  },
  {
    title: 'Keep it to yourself',
    text: 'Your lists are private. Only you can see them.',
  },
];

export function MemberBenefits() {
  return (
    <section aria-labelledby="benefits" className="relative lg:self-end">
      <h2 id="benefits" className="mb-4 text-[17px] font-semibold text-accent">
        With a free account
      </h2>
      <ul className="grid gap-4">
        {benefits.map(({ title, text }) => (
          <li key={title}>
            <strong className="block title text-[clamp(30px,3vw,42px)] leading-none">
              {title}
            </strong>
            <span className="mt-1.5 block max-w-lg text-[17px]">{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

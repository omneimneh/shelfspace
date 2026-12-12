export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-title text-[clamp(17px,5.4vw,21px)] leading-none font-extrabold tracking-tight md:text-[23px]">
      <svg
        aria-hidden="true"
        viewBox="0 0 30 30"
        className="size-7 shrink-0 md:size-7.5"
      >
        <path className="fill-foreground" d="M4 5h6v18H4zM12 9h5v14h-5z" />
        <path
          className="fill-accent"
          d="m18.6 8.2 4.9-1.5 5 15.8-4.9 1.5zM1 24.5h28v3H1z"
        />
      </svg>
      Shelfspace
    </span>
  );
}

/** Five posters that curve away, as a still hint of the 3D reel. */
export function PosterFan({
  posters,
}: {
  posters: { src: string; width: number; height: number }[];
}) {
  const middle = (posters.length - 1) / 2;
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center perspective-[900px]"
    >
      {posters.map((poster, index) => (
        <img
          key={poster.src}
          {...poster}
          alt=""
          loading="lazy"
          decoding="async"
          style={{
            transform: `rotateY(${(middle - index) * 16}deg) translateZ(${-Math.abs(index - middle) * 50}px)`,
          }}
          className="-mx-[2.5%] h-auto w-[22%] shadow-[0_20px_50px_rgb(0_0_0/0.6)]"
        />
      ))}
    </div>
  );
}

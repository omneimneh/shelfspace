/** Helps people whose email is missing. It never says that we sent one. */
export function NoEmail() {
  return (
    <p className="mt-6">
      Did you not get it? Check your spam folder, and that the address is right.
      We send each address only a few emails an hour.
    </p>
  );
}

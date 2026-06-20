import { HiOutlineExclamationTriangle, HiOutlineInbox } from "react-icons/hi2";

export function DisplayState({
  title,
  description,
  variant,
}: {
  title: string;
  description: string;
  variant: "empty" | "warning" | "unavailable";
}) {
  const Icon = variant === "empty" ? HiOutlineInbox : HiOutlineExclamationTriangle;
  return (
    <section className="mt-8 rounded-2xl border border-dashed bg-card/50 px-6 py-14 text-center">
      <Icon aria-hidden="true" className="mx-auto size-8 text-muted-foreground" />
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </section>
  );
}

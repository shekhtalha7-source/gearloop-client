// One heading style for every home section (small label, big title, text).
export default function SectionTitle({
  label,
  title,
  text,
  light = false,
}: {
  label: string;
  title: string;
  text?: string;
  light?: boolean; // true on dark backgrounds
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-[#f28c28]">
        {label}
      </p>
      <h2
        className={`mt-2 text-3xl font-extrabold md:text-4xl ${
          light ? "text-white" : "text-[#111111]"
        }`}
      >
        {title}
      </h2>
      {text && (
        <p className={`mt-3 ${light ? "text-gray-300" : "text-gray-600"}`}>{text}</p>
      )}
    </div>
  );
}
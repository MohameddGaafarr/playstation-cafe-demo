export default function UiBadge({ label, tone = "info" }) {
  return <span className={`badge badge-${tone}`}>{label}</span>;
}

export default function UiCard({ children, className = "" }) {
  return <div className={`glass-card hover-lift ${className}`.trim()}>{children}</div>;
}

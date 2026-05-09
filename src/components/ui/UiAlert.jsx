export default function UiAlert({ message, type = "error" }) {
  if (!message) return null;
  return <div className={`ui-alert ${type}`}>{message}</div>;
}

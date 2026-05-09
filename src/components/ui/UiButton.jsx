export default function UiButton({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const variantClass =
    variant === "danger" ? "btn-danger" : variant === "secondary" ? "btn-secondary" : "btn-primary";

  return (
    <button className={`ui-button ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

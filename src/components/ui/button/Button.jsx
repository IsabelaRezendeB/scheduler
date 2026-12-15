import "./Button.css";

/**
 * Botão reutilizável.
 * Renderiza um <a> quando recebe `href` e um <button> caso contrário.
 *
 * variant: "primary" | "outline" | "text"
 * size:    "default" | "small"
 */
export function Button({
  variant = "primary",
  size = "default",
  href,
  className = "",
  children,
  ...rest
}) {
  const classes = [
    "button",
    `button--${variant}`,
    size === "small" ? "button--small" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <a className={classes} href={href} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} type="button" {...rest}>
      {children}
    </button>
  );
}

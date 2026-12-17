import { Link } from "react-router";
import "./Button.css";

/**
 * Renders a router <Link> with `to`, an <a> with `href`, or a <button> otherwise.
 *
 * variant: "primary" | "outline" | "text" | "danger"
 * size:    "small" (optional)
 */
export function Button({ variant = "primary", size, to, href, className = "", ...rest }) {
  const classes = ["button", `button--${variant}`, size && `button--${size}`, className]
    .filter(Boolean)
    .join(" ");

  if (to) return <Link className={classes} to={to} {...rest} />;
  if (href) return <a className={classes} href={href} {...rest} />;
  return <button className={classes} type="button" {...rest} />;
}

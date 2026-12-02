import { Link, type LinkProps } from "react-router";

type RouterLinkProps = Omit<LinkProps, "to"> & { href: string };

/** Lets Astryx links (which pass `href`) navigate with React Router's `Link` (`to`). */
export function RouterLink({ href, ...rest }: RouterLinkProps) {
  return <Link to={href} {...rest} />;
}

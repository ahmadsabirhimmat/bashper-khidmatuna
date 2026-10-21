import benawaLogo from "../../assets/benawa-logo.png";

// Height class map for small, medium, and large Benawa University logo sizes.
const SIZE = {
  sm: "h-14",
  md: "h-20",
  lg: "h-24",
};

// Renders the Benawa University logo image at a chosen size for branding in the admin UI.
const BenawaLogo = ({ size = "md", className = "" }) => (
  <img
    src={benawaLogo}
    alt="Benawa University"
    className={`w-auto object-contain ${SIZE[size] || SIZE.md} ${className}`.trim()}
  />
);

export default BenawaLogo;

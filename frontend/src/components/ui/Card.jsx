export default function Card({ children, className = "" }) {
  return (
    <div className={`rounded-xl bg-surface shadow-card p-6 ${className}`}>
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = "" }) {
  return (
    <div className={`mb-4 pb-3 border-b border-border ${className}`}>
      {children}
    </div>
  );
};

Card.Body = function CardBody({ children, className = "" }) {
  return <div className={className}>{children}</div>;
};

Card.Footer = function CardFooter({ children, className = "" }) {
  return (
    <div className={`mt-4 pt-3 border-t border-border ${className}`}>
      {children}
    </div>
  );
};

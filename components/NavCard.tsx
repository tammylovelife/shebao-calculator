import Link from 'next/link';

interface NavCardProps {
  title: string;
  description: string;
  href: string;
  icon?: string;
}

export default function NavCard({ title, description, href, icon }: NavCardProps) {
  return (
    <Link href={href} className="nav-card block">
      <div className="flex items-start gap-4">
        {icon && (
          <div className="text-4xl" role="img" aria-label="icon">
            {icon}
          </div>
        )}
        <div>
          <h3 className="nav-card-title">{title}</h3>
          <p className="nav-card-desc">{description}</p>
        </div>
      </div>
    </Link>
  );
}

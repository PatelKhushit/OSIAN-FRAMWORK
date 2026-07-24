import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-container flex-col gap-4 px-6 py-10 text-sm text-foreground-secondary sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>BlackVault — One Platform. Every OSINT Tool.</p>
        <div className="flex gap-6">
          <Link to="/tools" className="transition hover:text-foreground">
            Explore
          </Link>
          <Link to="/categories" className="transition hover:text-foreground">
            Categories
          </Link>
        </div>
      </div>
    </footer>
  );
}

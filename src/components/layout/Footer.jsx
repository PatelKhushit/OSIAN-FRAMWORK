import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-900/60 bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>BlackVault — One Platform. Every OSINT Tool.</p>
        <div className="flex gap-6">
          <Link to="/tools" className="hover:text-slate-300">
            Explore
          </Link>
          <Link to="/categories" className="hover:text-slate-300">
            Categories
          </Link>
        </div>
      </div>
    </footer>
  );
}

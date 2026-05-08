export const AppFooter = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-ace-border bg-white">
      <div className="mx-auto flex max-w-[96rem] flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-ace-muted md:flex-row md:px-6">
        <p className="font-semibold text-ace-accent">ACE HR Systems</p>
        <p>
          &copy; {currentYear} ACE HR Systems. Supporting growth through empathy.
        </p>
      </div>
    </footer>
  );
};

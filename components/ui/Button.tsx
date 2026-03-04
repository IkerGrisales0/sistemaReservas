export default function Button({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }) {
  return <button {...props} className={`bg-emerald-500 text-white px-4 py-2 rounded hover:bg-emerald-600 transition-colors ${className || ''}`}>{children}</button>;
}

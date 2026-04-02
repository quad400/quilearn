

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      
      <h1 className="font-serif text-2xl tracking-tight mb-8">QuiLearn</h1>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

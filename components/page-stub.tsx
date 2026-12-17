type PageStubProps = {
  kicker: string;
  title: string;
  description: string;
};

export function PageStub({ kicker, title, description }: PageStubProps) {
  return (
    <div className="mx-auto flex w-full max-w-page flex-col gap-4 px-page-mobile py-10 md:px-page md:py-16">
      <p className="text-label text-signal">{kicker}</p>
      <h1 className="max-w-3xl text-headline text-balance">{title}</h1>
      <p className="max-w-2xl text-body text-copy">{description}</p>
    </div>
  );
}

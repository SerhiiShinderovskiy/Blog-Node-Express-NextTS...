export default function Footer() {
  return (
    <footer className="flex flex-col gap-5 py-4 px-3 bg-primary rounded-t-xl">
      <div>
        <h2>
            About me
        </h2>
        <p className="text-white/50">A short introduction about the author, their interests and the purpose of this blog.</p>
      </div>
      <div>
        <h2>
            Stay curious.
        </h2>
        <p className="text-white/50">Thanks for stopping by. Explore the blog and discover something new.</p>
      </div>
    </footer>
  );
}
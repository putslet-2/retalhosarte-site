export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#e8d9c8] bg-[#fdf8f2]">
      <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-[#a08769] sm:px-6">
        <p>Retalhos &amp; Arte — cada peça feita à mão, com carinho, sob encomenda.</p>
        <p className="mt-1">
          © {new Date().getFullYear()} Retalhos &amp; Arte. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}

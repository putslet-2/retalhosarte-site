import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export default async function RedefinirSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="mx-auto mt-20 max-w-sm px-4">
      <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Criar nova senha</h1>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="mt-4 text-sm text-red-700">
          Link inválido. Peça um novo link em{" "}
          <a href="/conta/esqueci-senha" className="underline">
            esqueci minha senha
          </a>
          .
        </p>
      )}
    </div>
  );
}

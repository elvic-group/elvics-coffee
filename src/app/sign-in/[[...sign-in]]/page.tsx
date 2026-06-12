import { SignIn } from "@clerk/nextjs";
import { Coffee } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FEFCF9] px-4 py-12">
      <div className="mb-8 flex flex-col items-center">
        <span className="text-5xl">☕</span>
        <h1 className="mt-3 text-2xl font-bold text-[#3B2314]">
          Elvic's Coffee
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Welcome back! Sign in to order coffee.
        </p>
      </div>
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
        appearance={{
          elements: {
            rootBox: "w-full max-w-md",
            card: "rounded-2xl shadow-xl border-0",
            headerTitle: "text-xl font-bold text-[#3B2314]",
            headerSubtitle: "text-stone-500",
            socialButtonsBlockButton:
              "rounded-xl border-2 border-amber-200 hover:bg-amber-50 hover:border-amber-400 transition-all",
            socialButtonsIconButton:
              "rounded-xl border-2 border-amber-200 hover:bg-amber-50 hover:border-amber-400 transition-all",
            socialButtonsProviderIcon: "w-5 h-5",
            formFieldInput:
              "rounded-xl border-amber-200 focus:border-[#6F4E37] focus:ring-[#6F4E37]",
            formButtonPrimary:
              "bg-[#6F4E37] hover:bg-[#5A3D2C] rounded-xl py-3 font-semibold text-base",
            dividerLine: "bg-amber-200",
            dividerText: "text-stone-400 text-xs",
            footerAction:
              "text-[#6F4E37] hover:text-[#5A3D2C] font-medium",
            footerActionLink:
              "text-[#6F4E37] hover:text-[#5A3D2C] font-bold",
          },
        }}
      />
    </div>
  );
}
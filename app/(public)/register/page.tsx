import { getServerTranslation } from "@/lib/i18n/server";
import { RegistrationForm } from "@/components/RegistrationForm";

export default async function RegisterPage() {
  const { t } = await getServerTranslation();
  return (
    <div className="bg-[#FAFAFA]">
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen pt-32 sm:pt-20">
          {/* Left side - Registration Form */}
          <div className="flex flex-col justify-center w-full p-4 sm:p-6 lg:p-8 xl:p-12">
            <div className="w-full max-w-2xl mx-auto">
              {/* Header */}
              <div className="text-center mb-6">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3">{t("Create Your Account")}</h1>
                <p className="text-base lg:text-lg text-gray-600 max-w-xl mx-auto">{t("Join our community and discover premium hand-made furniture")}</p>
              </div>

              {/* Registration Form Component */}
              <RegistrationForm />
            </div>
          </div>

          {/* Right side - Hero Image */}
          <div className="relative hidden lg:block">
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: "url('/images/background_hero.png')",
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}

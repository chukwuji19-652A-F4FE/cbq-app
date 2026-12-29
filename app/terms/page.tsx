export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 font-sans text-slate-800">
      <h1 className="text-3xl font-bold mb-2">Terms of Service — CBQ</h1>
      <p className="text-sm text-slate-500 mb-6">Last updated: December 27, 2026</p>

      <section className="space-y-4 leading-relaxed">
        <p>
          Welcome to <strong>CBQ</strong> (Chapter Bible Quiz). By accessing or using
          CBQ through the Pi Browser or web, you agree to these Terms of Service.
        </p>

        <h2 className="text-xl font-semibold pt-2">1. Purpose of the App</h2>
        <p>
          CBQ is an educational Bible quiz application that helps users test their
          knowledge of Bible chapters with multiple-choice questions.
        </p>

        <h2 className="text-xl font-semibold pt-2">2. Pi Network Account</h2>
        <p>
          Sign-in is handled through the official Pi Network SDK. You are responsible
          for keeping your Pi account secure and following Pi Network&apos;s own terms
          and community guidelines.
        </p>

        <h2 className="text-xl font-semibold pt-2">3. Acceptable Use</h2>
        <p>
          You agree not to misuse the service, attempt to disrupt the app, or use
          automated tools to overload quiz generation endpoints.
        </p>

        <h2 className="text-xl font-semibold pt-2">4. Availability &amp; Changes</h2>
        <p>
          CBQ is provided &ldquo;as is&rdquo; without warranties of uninterrupted
          availability. We may update or improve features and these terms as the app
          evolves.
        </p>

        <h2 className="text-xl font-semibold pt-2">5. Contact</h2>
        <p>
          For questions or support regarding CBQ, please reach out through the
          developer contact listed in the Pi Developer Portal.
        </p>
      </section>
    </main>
  );
}

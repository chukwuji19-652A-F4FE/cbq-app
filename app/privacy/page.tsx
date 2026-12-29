export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 font-sans text-slate-800">
      <h1 className="text-3xl font-bold mb-2">Privacy Policy — CBQ</h1>
      <p className="text-sm text-slate-500 mb-6">Last updated: December 27, 2026</p>

      <section className="space-y-4 leading-relaxed">
        <p>
          This Privacy Policy explains how <strong>CBQ</strong> (Chapter Bible Quiz)
          handles information when you use the app.
        </p>

        <h2 className="text-xl font-semibold pt-2">1. Information We Access</h2>
        <p>
          When you sign in with Pi Network inside Pi Browser, CBQ receives basic Pi
          authentication details (such as your Pi username and unique identifier)
          solely to let you access and use the app. We do not ask for your wallet
          passphrase, password, or private keys.
        </p>

        <h2 className="text-xl font-semibold pt-2">2. How We Use Information</h2>
        <p>
          Information is used only to operate CBQ, authenticate your session, and
          generate Bible chapter quiz questions. We do not sell your personal data or
          use it for third-party advertising.
        </p>

        <h2 className="text-xl font-semibold pt-2">3. Quiz Generation</h2>
        <p>
          Selected Bible book and chapter names are sent to our backend route
          (<code>/api/chapter-quiz</code>) to fetch verses and generate multiple-choice
          questions. Personal account details are not included in quiz prompts.
        </p>

        <h2 className="text-xl font-semibold pt-2">4. Data Retention &amp; Security</h2>
        <p>
          All traffic to CBQ is served over HTTPS. We keep only the minimum data needed
          to provide the app during your session.
        </p>

        <h2 className="text-xl font-semibold pt-2">5. Updates &amp; Contact</h2>
        <p>
          We may update this Privacy Policy as CBQ grows. Questions can be sent via the
          developer contact shown on the CBQ app listing in the Pi Developer Portal.
        </p>
      </section>
    </main>
  );
}

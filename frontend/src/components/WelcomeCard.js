export default function WelcomeCard() {
  return (
    <div className="text-center space-y-4">
      <h1 className="text-4xl font-bold">
        Campus Knowledge AI
      </h1>

      <p className="text-slate-400 text-lg">
        Your intelligent college information assistant.
      </p>

      <button className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg transition">
        Get Started
      </button>
    </div>
  );
}
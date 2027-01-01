export default function FeatureCard(props) {
  return (
    <div className="bg-slate-800 p-6 rounded-xl">
      <h2 className="text-xl font-semibold text-white">
        {props.title}
      </h2>

      <p className="text-slate-400 mt-2">
        {props.description}
      </p>
    </div>
  );
}
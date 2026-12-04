import './fleet.css';

export default function FleetLegend({ thresholdMin }: { thresholdMin: number }) {
  return (
    <div className="fleet-legend">
      <span>
        <span className="fleet-legend__dot fleet-legend__dot--online" />
        En línea (reportó en los últimos {thresholdMin} min)
      </span>
      <span>
        <span className="fleet-legend__dot fleet-legend__dot--offline" />
        Sin señal
      </span>
    </div>
  );
}

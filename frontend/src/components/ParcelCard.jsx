const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
}
const trackingSteps = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  updatedAt,
  onCancel,
}) {
  const currentStep = trackingSteps.indexOf(status)

  return (
    <article className="parcel-card">
      <div className="parcel-heading">
        <h2>{trackingId}</h2>
        <span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      <dl className="parcel-details">
        <div><dt>Destination</dt><dd>{destinationCity}</dd></div>
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      <div className="tracking-timeline" aria-label="Parcel tracking progress">
        {trackingSteps.map((step, index) => (
          <span
            className={`tracking-step ${status !== 'cancelled' && index <= currentStep ? 'complete' : ''}`}
            key={step}
          >
            {step}
          </span>
        ))}
      </div>
      <p className="tracking-update">
        {status === 'cancelled' ? 'Parcel cancelled' : `Current update: ${status}`}
        {updatedAt && <> · Updated {new Date(updatedAt).toLocaleString()}</>}
      </p>
      {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      {status === 'booked' && (
        <button className="button button-muted" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  )
}

export default ParcelCard

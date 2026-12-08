const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
}

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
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

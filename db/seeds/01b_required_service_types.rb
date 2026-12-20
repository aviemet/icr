defaults = [
  { name: "Regular", system: true, billable: true, payable: true, assignable: true, allows_shift_notes: true, color: "#2F6FED" },
  { name: "On-Call", system: true, billable: true, payable: true, assignable: true, allows_shift_notes: true, color: "#0B7A75" },
  { name: "Overnight", billable: true, payable: true, assignable: true, allows_shift_notes: true, color: "#15803D" },
  { name: "Training", billable: false, payable: true, assignable: true, requires_notes: true, allows_shift_notes: true, color: "#7950F2" },
  { name: "Other", system: true, billable: true, payable: true, assignable: true, allows_shift_notes: true, color: "#0369A1" },
  { name: "Holiday", system: true, billable: false, payable: true, assignable: false, counts_toward_coverage: false, color: "#7C3AED" },
  { name: "Vacation", system: true, billable: false, payable: true, assignable: false, counts_toward_coverage: false, color: "#B45309" },
  { name: "Sick", system: true, billable: false, payable: true, assignable: false, counts_toward_coverage: false, color: "#BE123C" },
  { name: "Natural Support", billable: false, payable: false, assignable: false, color: "#FFFFFF" },
  { name: "No Service", system: true, billable: false, payable: false, assignable: false, active: false, counts_toward_coverage: false, color: "#6B7280" },
]

defaults.each_with_index do |attributes, index|
  service_type = ServiceType.find_or_initialize_by(name: attributes[:name])
  service_type.assign_attributes(
    system: attributes.fetch(:system, false),
    active: attributes.fetch(:active, true),
    assignable: attributes.fetch(:assignable, true),
    billable: attributes.fetch(:billable, true),
    counts_toward_coverage: attributes.fetch(:counts_toward_coverage, true),
    payable: attributes.fetch(:payable, true),
    requires_notes: attributes.fetch(:requires_notes, false),
    allows_shift_notes: attributes.fetch(:allows_shift_notes, false),
    tracks_mileage: attributes.fetch(:tracks_mileage, false),
    color: attributes.fetch(:color, "#2F6FED"),
    position: index,
  )
  service_type.save!
end

Rails.logger.info "[seeds] service types"

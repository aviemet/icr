# frozen_string_literal: true

class Dashboard::Stats::MyShiftSerializer < BaseSerializer
  attributes(
    shift_id: { type: :string },
    client_name: { type: :string },
    client_slug: { type: :string, optional: true },
    service_type_name: { type: :string },
    starts_at: { type: :string },
    ends_at: { type: :string },
    shift_notes_allowed: { type: :boolean },
    note_status: { type: :string },
    med_pass_client_slug: { type: :string, optional: true },
  )
end

require "rails_helper"

RSpec.describe Shifts::ReviewSerializer do
  it "includes client name and slug from the calendar event" do
    client = instance_double(Client, id: SecureRandom.uuid, full_name: "Ada Lovelace", slug: "ada-lovelace")
    event = instance_double(Calendar::Event, clients: [client], ends_at: 1.hour.from_now)
    shift = build_shift(calendar_event: event)

    payload = described_class.render(shift)

    expect(payload[:client_name]).to eq(client.full_name)
    expect(payload[:client_slug]).to eq(client.slug)
    expect(payload[:client_id]).to eq(client.id.to_s)
  end

  it "includes last_editor when set on the shift" do
    shift = build_shift
    editor = Payroll::ShiftLastEditors::Editor.new(
      id: SecureRandom.uuid,
      name: "Ada Lovelace",
      initials: "AL",
      edited_at: Time.current.iso8601,
    )
    shift.instance_variable_set(:@_last_editor, editor)

    payload = described_class.render(shift)

    expect(payload[:last_editor]).to eq(
      id: editor.id,
      name: editor.name,
      initials: editor.initials,
      edited_at: editor.edited_at,
    )
  end

  it "includes null last_editor when unset" do
    shift = build_shift

    payload = described_class.render(shift)

    expect(payload[:last_editor]).to be_nil
  end

  def build_shift(calendar_event: instance_double(Calendar::Event, clients: [], ends_at: 1.hour.from_now))
    instance_double(
      Shift,
      id: SecureRandom.uuid,
      new_record?: false,
      employee_id: nil,
      support_contact_id: nil,
      calendar_event_id: SecureRandom.uuid,
      service_type_id: SecureRandom.uuid,
      mileage: nil,
      service_type: nil,
      service_note_status: "missing",
      service_note_submitted_late?: false,
      service_note_required_missing?: false,
      facilitator_approved_at: nil,
      ihss: false,
      starts_at: Time.current,
      ends_at: 8.hours.from_now,
      calendar_event: calendar_event,
      employee: nil,
      created_at: Time.current,
      updated_at: Time.current,
    )
  end
end

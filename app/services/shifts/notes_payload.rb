# frozen_string_literal: true

class Shifts::NotesPayload
  def initialize(shift, user:)
    @shift = shift
    @user = user
  end

  def call
    attestation_required = Setting.service_note_attestation_required
    entries.map do |entry|
      {
        client_id: entry[:client]&.id,
        client_name: entry[:client]&.name,
        shift_note: ShiftNoteSerializer.render(entry[:note]),
        legacy_note: entry[:legacy_note] && ShiftNoteSerializer.render(entry[:legacy_note]),
        can_edit: Pundit.policy!(user, entry[:note]).update?,
        attestation_required: attestation_required,
      }
    end
  end

  def viewed_notes
    entries.flat_map { |entry| [entry[:note], entry[:legacy_note]] }.compact.select(&:persisted?).uniq
  end

  private

  attr_reader :shift, :user

  def entries
    @entries ||= begin
      clients = Array(shift.calendar_event&.clients)
      candidates = clients.empty? ? [entry_for(nil)] : clients.map { |client| entry_for(client) }
      candidates.select { |entry| Pundit.policy!(user, entry[:note]).show? }
    end
  end

  def persisted_notes
    @persisted_notes ||= shift.shift_notes.to_a.select(&:persisted?)
  end

  def entry_for(client)
    own = persisted_notes.find { |note| note.client_id == client&.id }
    legacy = client && own.nil? ? persisted_notes.find { |note| note.client_id.nil? } : nil
    { client: client, note: own || draft_note_for(client), legacy_note: legacy }
  end

  def draft_note_for(client)
    note = ShiftNote.new(shift_id: shift.id, client: client, status: "draft")
    note.association(:shift).target = shift
    note
  end
end

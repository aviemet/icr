require "rails_helper"

RSpec.describe Dashboard::Stats do
  describe "#payload my_shifts" do
    def shift_at(employee:, starts_at:, ends_at:, service_type: nil, client: nil)
      event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
      event.clients << client if client
      attributes = { employee: employee, calendar_event: event }
      attributes[:service_type] = service_type if service_type
      create(:shift, attributes)
    end

    it "lists past shifts still needing notes first, then current and upcoming shifts, skipping finished and leave shifts" do
      employee = create(:employee)
      user = create(:user, person: employee.person)
      notes_type = create(:service_type, :allows_shift_notes)
      leave_type = create(:service_type, allows_shift_notes: false)

      client = create(:client)
      past_missing = shift_at(employee: employee, starts_at: 2.days.ago, ends_at: 2.days.ago + 4.hours, service_type: notes_type, client: client)
      past_submitted = shift_at(employee: employee, starts_at: 3.days.ago, ends_at: 3.days.ago + 4.hours, service_type: notes_type)
      create(:shift_note, :submitted, shift: past_submitted)
      shift_at(employee: employee, starts_at: 1.day.ago, ends_at: 1.day.ago + 8.hours, service_type: leave_type)
      upcoming = shift_at(employee: employee, starts_at: 1.day.from_now, ends_at: 1.day.from_now + 4.hours, service_type: notes_type)

      rows = described_class.new(user).payload.my_shifts

      expect(rows.map(&:shift_id)).to eq([past_missing.id, upcoming.id])
      expect(rows.map(&:client_slug)).to eq([client.slug, nil])
      expect(rows.map(&:note_status)).to eq(%w[missing missing])
      expect(rows.map(&:shift_notes_allowed)).to eq([true, true])
    end

    it "keeps a shared shift in the needing-notes list until every covered client is noted" do
      employee = create(:employee)
      user = create(:user, person: employee.person)
      notes_type = create(:service_type, :allows_shift_notes)
      client = create(:client)
      other_client = create(:client)
      shared = shift_at(employee: employee, starts_at: 2.days.ago, ends_at: 2.days.ago + 4.hours, service_type: notes_type, client: client)
      shared.calendar_event.clients << other_client
      create(:shift_note, :submitted, shift: shared, client: client)

      rows = described_class.new(user).payload.my_shifts

      expect(rows.map(&:shift_id)).to eq([shared.id])
      expect(rows.map(&:note_status)).to eq([shared.reload.service_note_status])
      expect(rows.first.note_status).to eq("draft")
    end

    it "caps the list at six rows" do
      employee = create(:employee)
      user = create(:user, person: employee.person)
      8.times do |index|
        starts_at = (index + 1).days.from_now
        shift_at(employee: employee, starts_at: starts_at, ends_at: starts_at + 2.hours)
      end

      expect(described_class.new(user).payload.my_shifts.size).to eq(6)
    end

    it "offers Med Pass only for attended clients with an active prescription while MAR is on" do
      user, employee = mar_staff
      medicated = create(:client)
      unmedicated = create(:client)
      unattended = create(:client)
      [medicated, unmedicated].each { |client| attend!(employee, client) }
      [medicated, unattended].each { |client| create(:prescription, :active, client:) }
      shifts = [medicated, unmedicated, unattended].each_with_index.map do |client, index|
        starts_at = (index + 1).hours.from_now
        shift_at(employee: employee, starts_at: starts_at, ends_at: starts_at + 1.hour, client: client)
      end
      Flipper.enable(:medication_administration)

      rows = described_class.new(user).payload.my_shifts.index_by(&:shift_id)

      expect(rows.fetch(shifts[0].id).med_pass_client_slug).to eq(medicated.slug)
      expect(rows.fetch(shifts[1].id).med_pass_client_slug).to be_nil
      expect(rows.fetch(shifts[2].id).med_pass_client_slug).to be_nil

      Flipper.disable(:medication_administration)

      expect(described_class.new(user).payload.my_shifts.filter_map(&:med_pass_client_slug)).to be_empty
    end
  end
end

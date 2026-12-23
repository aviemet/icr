require "rails_helper"

RSpec.describe ShiftNotePolicy do
  let(:assigned_employee) { create(:employee) }
  let(:assigned_user) { create(:user, person: assigned_employee.person) }
  let(:other_employee) { create(:employee) }
  let(:other_user) { create(:user, person: other_employee.person) }
  let(:admin_user) { create(:user, :admin) }
  let(:pay_period) { create(:pay_period) }
  let(:timesheet) { create(:timesheet, employee: assigned_employee, pay_period: pay_period) }
  let(:shift) { create(:shift, employee: assigned_employee, timesheet: timesheet) }
  let(:shift_note) { build(:shift_note, shift: shift) }

  describe "#show?" do
    it "permits the assigned employee" do
      expect(described_class.new(assigned_user, shift_note).show?).to be(true)
    end

    it "permits an admin" do
      expect(described_class.new(admin_user, shift_note).show?).to be(true)
    end

    it "denies an unrelated employee" do
      expect(described_class.new(other_user, shift_note).show?).to be(false)
    end

    it "shows a client user only their own note on a shared shift, while denying edit" do
      client = create(:client)
      other_client = create(:client)
      shift.calendar_event.clients << [client, other_client]
      client_user = create(:user, person: client.person)
      own_note = build(:shift_note, shift: shift, client: client)
      other_note = build(:shift_note, shift: shift, client: other_client)

      expect(described_class.new(client_user, own_note).show?).to be(true)
      expect(described_class.new(client_user, own_note).update?).to be(false)
      expect(described_class.new(client_user, other_note).show?).to be(false)
    end

    it "denies a client user outside the shift" do
      client_user = create(:user, person: create(:client).person)

      expect(described_class.new(client_user, shift_note).show?).to be(false)
    end
  end

  describe "#update?" do
    it "permits the assigned employee on a draft" do
      expect(described_class.new(assigned_user, shift_note).update?).to be(true)
    end

    it "denies an unrelated employee" do
      expect(described_class.new(other_user, shift_note).update?).to be(false)
    end

    it "locks a submitted note for the attendant and leaves admin amendment open" do
      submitted = create(:shift_note, :submitted, shift: shift)

      expect(described_class.new(assigned_user, submitted).update?).to be(false)
      expect(described_class.new(admin_user, submitted).update?).to be(true)
    end

    it "allows the attendant to finish a draft after the pay period is finalized" do
      shift.reload.timesheet.pay_period.update!(status: "finalized", finalized_at: Time.current)

      expect(described_class.new(assigned_user, shift_note).update?).to be(true)
    end

    it "denies writing a note when the service type does not allow shift notes" do
      shift.update!(service_type: create(:service_type, allows_shift_notes: false))

      expect(described_class.new(assigned_user, shift_note).update?).to be(false)
      expect(described_class.new(admin_user, shift_note).create?).to be(false)
    end
  end

  describe "#show? on a shift type without notes" do
    it "still lets the assigned employee view an existing note" do
      shift.update!(service_type: create(:service_type, allows_shift_notes: false))
      existing = create(:shift_note, shift: shift)

      expect(described_class.new(assigned_user, existing).show?).to be(true)
    end
  end
end

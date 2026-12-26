require "rails_helper"

# == Schema Information
#
# Table name: clock_entries
#
#  id                        :uuid             not null, primary key
#  clock_in_accuracy_m       :decimal(10, 2)
#  clock_in_distance_m       :decimal(10, 2)
#  clock_in_geofence_status  :string           default("unavailable"), not null
#  clock_in_lat              :decimal(10, 7)
#  clock_in_lng              :decimal(10, 7)
#  clock_in_recorded_at      :datetime
#  clock_in_source           :string           default("gps"), not null
#  clock_out_accuracy_m      :decimal(10, 2)
#  clock_out_distance_m      :decimal(10, 2)
#  clock_out_geofence_status :string
#  clock_out_lat             :decimal(10, 7)
#  clock_out_lng             :decimal(10, 7)
#  clock_out_recorded_at     :datetime
#  clock_out_source          :string
#  clocked_in_at             :datetime
#  clocked_out_at            :datetime
#  employee_note             :text
#  reconciled_ends_at        :datetime
#  reconciled_starts_at      :datetime
#  revision_reason_code      :string
#  status                    :string           default("clocked_in"), not null
#  variance_minutes          :integer
#  verified_at               :datetime
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  employee_id               :uuid             not null
#  shift_id                  :uuid             not null
#
# Indexes
#
#  index_clock_entries_on_employee_id                    (employee_id)
#  index_clock_entries_on_employee_id_and_clocked_in_at  (employee_id,clocked_in_at)
#  index_clock_entries_on_open_employee_id               (employee_id) UNIQUE WHERE ((status)::text = 'clocked_in'::text)
#  index_clock_entries_on_shift_id                       (shift_id) UNIQUE
#  index_clock_entries_on_status                         (status)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (shift_id => shifts.id)
#
RSpec.describe ClockEntry do
  let(:employee) { create(:employee, :employed) }
  let(:client) { create(:client) }
  let(:day) { 3.days.ago.beginning_of_day }
  let!(:shift) { create_shift_event(employee: employee, client: client, starts_at: day + 8.hours, ends_at: day + 12.hours).shift }
  let!(:entry) do
    described_class.create!(shift: shift, employee: employee, clocked_in_at: day + 8.hours, clocked_out_at: day + 12.hours, status: "verified")
  end

  it "keeps its shift with the same employee" do
    other = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: other)

    expect(shift.reload.update(employee: other)).to be(false)
    expect(shift.errors[:base]).to include(I18n.t("shifts.errors.clocked_reassign"))
  end

  it "blocks deletion of its calendar event" do
    event = shift.calendar_event.reload

    expect(event.destroy).to be(false)
    expect(event.errors[:base]).to include(I18n.t("shifts.errors.clocked_delete"))
    expect(described_class.exists?(entry.id)).to be(true)
  end

  it "keeps its shift out of combine offers" do
    later = create_shift_event(employee: employee, client: client, starts_at: day + 12.hours, ends_at: day + 14.hours).shift

    expect(Shifts::Combine.call(earlier: shift.reload, later: later)).to be(false)
    expect(Shifts::CombineOffers.for_shift(later)).to be_empty
  end
end

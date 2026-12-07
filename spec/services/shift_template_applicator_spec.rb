require "rails_helper"

RSpec.describe ShiftTemplateApplicator do
  let(:client) { create(:client) }
  let(:employee) { create(:employee, :employed) }
  let(:other_employee) { create(:employee, :employed) }
  let(:template) { create(:shift_template, client: client) }
  let(:monday) { Date.new(2030, 1, 7) }

  before do
    ServiceType.find_by(slug: "regular") || create(:service_type, :system)
    Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
    create(:clients_attendant, client: client, attendant: employee)
    create(:clients_attendant, client: client, attendant: other_employee)
  end

  around do |example|
    gap_alerts_enabled = Setting.schedule_gap_alerts_enabled
    overtime_alerts_enabled = Setting.schedule_overtime_alerts_enabled
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_overtime_alerts_enabled = false
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = gap_alerts_enabled
    Setting.schedule_overtime_alerts_enabled = overtime_alerts_enabled
  end

  describe ".apply" do
    it "creates one assigned shift per entry on the matching weekday of each selected week" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "08:00:00", ends_at: "16:30:00")
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 3, starts_at: "09:15:00", ends_at: "12:00:00")

      expect(described_class.apply(template, week_starts: [monday, monday + 7.days])).to be(true)

      shifts = Shift.where(employee: employee).includes(:calendar_event).sort_by { |shift| shift.calendar_event.starts_at }
      expect(shifts.size).to eq(4)

      first_week = shifts.first(2).map { |shift| shift.calendar_event.starts_at.to_date }
      expect(first_week).to eq([Date.new(2030, 1, 8), Date.new(2030, 1, 10)])

      second_week = shifts.last(2).map { |shift| shift.calendar_event.starts_at.to_date }
      expect(second_week).to eq([Date.new(2030, 1, 15), Date.new(2030, 1, 17)])
      expect(shifts.first.calendar_event.clients).to eq([client])
    end

    it "creates nothing when entries overlap on the same day" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "08:00:00", ends_at: "12:00:00")
      create(:shift_template_entry, shift_template: template, employee: other_employee, day_of_week: 1, starts_at: "11:00:00", ends_at: "14:00:00")

      expect { expect(described_class.apply(template, week_starts: [monday])).to be(false) }.not_to change(Shift, :count)
    end

    it "rolls back every shift when one entry cannot be saved" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "08:00:00", ends_at: "10:00:00")
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "10:00:00", ends_at: "12:00:00")
      create(:shift, employee: employee, calendar_event: create(:calendar_event, starts_at: monday.in_time_zone.change(hour: 10, min: 30), ends_at: monday.in_time_zone.change(hour: 11, min: 30)))

      expect { expect(described_class.apply(template, week_starts: [monday])).to be(false) }.not_to change(Shift, :count)
      expect(Calendar::Event.where(starts_at: monday.in_time_zone.change(hour: 8))).to be_empty
    end

    it "returns false without a template or week starts" do
      expect(described_class.apply(nil, week_starts: [monday])).to be(false)
      expect(described_class.apply(template, week_starts: [])).to be(false)
      expect(described_class.apply(template, week_starts: nil)).to be(false)
    end
  end
end

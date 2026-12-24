require "rails_helper"

RSpec.describe ShiftTemplateApplicator do
  let(:client) { create(:client) }
  let(:employee) { create(:employee, :employed) }
  let(:other_employee) { create(:employee, :employed) }
  let(:template) { create(:shift_template, client: client) }
  let(:sunday) { Date.new(2030, 1, 6) }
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
    first_day_of_week = Setting.first_day_of_week
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_overtime_alerts_enabled = false
    Setting.first_day_of_week = 0
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = gap_alerts_enabled
    Setting.schedule_overtime_alerts_enabled = overtime_alerts_enabled
    Setting.first_day_of_week = first_day_of_week
  end

  describe ".apply" do
    it "creates one assigned shift per entry on the matching weekday of each selected week" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 2, starts_at: "08:00:00", ends_at: "16:30:00")
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 4, starts_at: "09:15:00", ends_at: "12:00:00")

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
      create(:shift, employee: employee, calendar_event: create(:calendar_event, starts_at: sunday.in_time_zone.change(hour: 10, min: 30), ends_at: sunday.in_time_zone.change(hour: 11, min: 30)))

      expect { expect(described_class.apply(template, week_starts: [monday])).to be(false) }.not_to change(Shift, :count)
      expect(Calendar::Event.where(starts_at: sunday.in_time_zone.change(hour: 8))).to be_empty
    end

    it "creates nothing when the selected week already has a client shift" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "08:00:00", ends_at: "10:00:00")
      existing_event = create(
        :calendar_event,
        starts_at: (monday + 2.days).in_time_zone.change(hour: 13),
        ends_at: (monday + 2.days).in_time_zone.change(hour: 15),
      )
      create(:shift, employee: employee, calendar_event: existing_event)
      create(:event_participant, calendar_event: existing_event, participant: client)

      expect(described_class.week_has_shifts?(client, monday)).to be(true)
      expect { expect(described_class.apply(template, week_starts: [monday])).to be(false) }.not_to change(Shift, :count)
    end

    it "applies when the selected week only has a non-shift event" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "08:00:00", ends_at: "10:00:00")
      appointment = create(
        :calendar_event,
        starts_at: (monday + 2.days).in_time_zone.change(hour: 13),
        ends_at: (monday + 2.days).in_time_zone.change(hour: 15),
      )
      create(:event_participant, calendar_event: appointment, participant: client)

      expect(described_class.week_has_shifts?(client, monday)).to be(false)
      expect(described_class.apply(template, week_starts: [monday])).to be(true)
    end

    it "returns false without a template or week starts" do
      expect(described_class.apply(nil, week_starts: [monday])).to be(false)
      expect(described_class.apply(template, week_starts: [])).to be(false)
      expect(described_class.apply(template, week_starts: nil)).to be(false)
    end

    it "runs the overtime engine once per employee and period when previewing gaps" do
      Setting.schedule_gap_alerts_enabled = true
      Setting.schedule_overtime_alerts_enabled = true
      (1..3).each do |day|
        create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: day, starts_at: "08:00:00", ends_at: "10:00:00")
      end
      allow(Payroll::Hours::Engine).to receive(:analyze).and_call_original
      period_count = (monday..(monday + 2.days)).map { |date| Payroll::Period.period_dates(date) }.uniq.size

      described_class.preview(template, week_starts: [monday])

      expect(Payroll::Hours::Engine).to have_received(:analyze).exactly(period_count * 2).times
    end

    it "applies a gap-alert week without an explanation" do
      Setting.schedule_gap_alerts_enabled = true
      Setting.schedule_gap_alert_minutes = 120
      other_client = create(:client)
      create(:clients_attendant, client: other_client, attendant: employee)
      neighbor = create(
        :calendar_event,
        starts_at: monday.in_time_zone.change(hour: 17),
        ends_at: monday.in_time_zone.change(hour: 21),
      )
      create(:shift, employee: employee, calendar_event: neighbor)
      create(:event_participant, calendar_event: neighbor, participant: other_client)
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "21:15:00", ends_at: "23:00:00")

      preview = described_class.preview(template, week_starts: [monday])
      expect(preview.requires_explanation).to be(false)
      expect(preview.alerts.pluck(:kind)).to include("gap")
      expect(described_class.apply(template, week_starts: [monday])).to be(true)
    ensure
      Setting.schedule_gap_alerts_enabled = false
    end

    it "requires an explanation when applying the template increases overtime" do
      Setting.schedule_overtime_alerts_enabled = true
      Setting.overtime_daily_hours = 8
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "08:00:00", ends_at: "18:00:00")

      preview = described_class.preview(template, week_starts: [monday])
      expect(preview.requires_explanation).to be(true)
      overtime = preview.alerts.find { |alert| alert[:kind] == "overtime" }
      expect(preview.alerts.pluck(:kind)).to include("overtime")
      expect(overtime[:employee_name]).to eq(employee.name)
      expect(overtime[:overtime_hours]).to eq(2.0)

      expect { expect(described_class.apply(template, week_starts: [monday])).to be(false) }.not_to change(Shift, :count)
      expect(described_class.apply(
        template,
        week_starts: [monday],
        scheduling_explanation: "Covering a hospital stay",
        created_by: create(:user),
      )).to be(true)
      expect(ShiftSchedulingNotice.count).to eq(1)
    ensure
      Setting.schedule_overtime_alerts_enabled = false
    end

    it "reports hours-engine overtime for a 38-hour weekly pattern" do
      Setting.schedule_overtime_alerts_enabled = true
      Setting.overtime_daily_hours = 8
      Setting.overtime_weekly_hours = 40
      [1, 2, 3, 4, 5].each do |day_of_week|
        create(
          :shift_template_entry,
          shift_template: template,
          employee: employee,
          day_of_week: day_of_week,
          starts_at: "09:00:00",
          ends_at: "15:00:00",
        )
      end
      [1, 3].each do |day_of_week|
        create(
          :shift_template_entry,
          shift_template: template,
          employee: employee,
          day_of_week: day_of_week,
          starts_at: "18:00:00",
          ends_at: "22:00:00",
        )
      end

      preview = described_class.preview(template, week_starts: [monday])
      overtime = preview.alerts.find { |alert| alert[:kind] == "overtime" }
      drafts = template.shift_template_entries.map do |entry|
        week_start = monday.beginning_of_week(Setting.calendar_week_start_day)
        shift_date = (week_start + ((entry.day_of_week - week_start.wday) % 7).days).in_time_zone
        starts_at = shift_date.change(hour: entry.starts_at.hour, min: entry.starts_at.min)
        ends_at = shift_date.change(hour: entry.ends_at.hour, min: entry.ends_at.min)
        ends_at += 1.day if entry.overnight?
        {
          employee_id: employee.id,
          starts_at: starts_at,
          ends_at: ends_at,
          service_type_id: entry.service_type_id,
          client_ids: [client.id],
        }
      end
      warning = Shifts::OvertimeImpact.warnings_for_drafts(drafts).first

      expect(preview.requires_explanation).to be(true)
      expect(overtime[:overtime_hours]).to eq(4.0)
      expect(overtime[:explanation][:period_hours_after]).to eq(38.0)
      expect(overtime[:overtime_hours]).to eq(warning.overtime_hours)
    ensure
      Setting.schedule_overtime_alerts_enabled = false
    end

    it "creates an overnight shift that ends on the next calendar day" do
      create(
        :shift_template_entry,
        shift_template: template,
        employee: employee,
        day_of_week: 6,
        starts_at: "16:00:00",
        ends_at: "00:00:00",
      )

      expect(described_class.apply(template, week_starts: [monday])).to be(true)

      event = Shift.find_by!(employee: employee).calendar_event
      expect(event.starts_at).to eq(Time.zone.local(2030, 1, 12, 16, 0, 0))
      expect(event.ends_at).to eq(Time.zone.local(2030, 1, 13, 0, 0, 0))
    end

    it "applies the following company week after a wrapped overnight without duplicating the morning tail" do
      create(
        :shift_template_entry,
        shift_template: template,
        employee: employee,
        day_of_week: 6,
        starts_at: "22:00:00",
        ends_at: "06:00:00",
      )
      create(
        :shift_template_entry,
        shift_template: template,
        employee: other_employee,
        day_of_week: 0,
        starts_at: "06:00:00",
        ends_at: "14:00:00",
      )

      expect(described_class.apply(template, week_starts: [monday])).to be(true)
      overnight = Shift.joins(:calendar_event).find_by!(employee: employee)
      expect(overnight.calendar_event.starts_at).to eq(Time.zone.local(2030, 1, 12, 22, 0, 0))
      expect(overnight.calendar_event.ends_at).to eq(Time.zone.local(2030, 1, 13, 6, 0, 0))
      expect(described_class.week_has_shifts?(client, monday + 7.days)).to be(true)
      expect(described_class.week_blocked?(template, monday + 7.days)).to be(false)
      expect(described_class.apply(template, week_starts: [monday + 7.days])).to be(true)
      expect(Shift.count).to eq(4)
      sunday_morning = Shift.joins(:calendar_event).where(calendar_events: {
        starts_at: Time.zone.local(2030, 1, 13, 0, 0, 0)..Time.zone.local(2030, 1, 13, 6, 0, 0),
      })
      expect(sunday_morning.count).to eq(1)
    end

    it "creates one household shift whose clients match the entry members" do
      household = create(:household)
      first_member = create(:client)
      second_member = create(:client)
      create(:households_client, household: household, client: first_member)
      create(:households_client, household: household, client: second_member)
      create(:clients_attendant, client: first_member, attendant: employee)
      create(:clients_attendant, client: second_member, attendant: employee)
      household_template = create(:shift_template, :household, household: household)
      entry = create(
        :shift_template_entry,
        shift_template: household_template,
        employee: employee,
        day_of_week: 1,
        starts_at: "08:00:00",
        ends_at: "16:00:00",
      )
      entry.update!(client_ids: [first_member.id, second_member.id])

      expect(described_class.apply(household_template, week_starts: [monday])).to be(true)
      shift = Shift.find_by!(employee: employee)
      expect(shift.calendar_event.clients.map(&:id)).to contain_exactly(first_member.id, second_member.id)
    end

    it "applies the following company week after a Saturday shift that ends at midnight" do
      create(
        :shift_template_entry,
        shift_template: template,
        employee: employee,
        day_of_week: 6,
        starts_at: "16:00:00",
        ends_at: "00:00:00",
      )
      create(
        :shift_template_entry,
        shift_template: template,
        employee: other_employee,
        day_of_week: 0,
        starts_at: "00:00:00",
        ends_at: "08:00:00",
      )

      expect(described_class.apply(template, week_starts: [monday])).to be(true)
      expect(described_class.week_has_shifts?(client, monday + 7.days)).to be(false)
      expect(described_class.apply(template, week_starts: [monday + 7.days])).to be(true)
      expect(Shift.count).to eq(4)
    end

    it "places weekday entries on the company week that contains the selected date" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "10:00:00", ends_at: "18:00:00")
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "09:00:00", ends_at: "15:00:00")

      expect(described_class.apply(template, week_starts: [monday])).to be(true)
      sunday_week_dates = Shift.where(employee: employee).includes(:calendar_event).map { |shift| shift.calendar_event.starts_at.to_date }.sort
      expect(sunday_week_dates).to eq([sunday, monday])

      Shift.where(employee: employee).find_each { |shift| shift.calendar_event.destroy! }

      Setting.first_day_of_week = 1
      expect(described_class.apply(template, week_starts: [monday])).to be(true)
      monday_week_dates = Shift.where(employee: employee).includes(:calendar_event).map { |shift| shift.calendar_event.starts_at.to_date }.sort
      expect(monday_week_dates).to eq([monday, Date.new(2030, 1, 13)])
    end
  end
end

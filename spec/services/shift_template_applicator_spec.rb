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

  describe ".apply" do
    it "creates one assigned shift per entry on the matching weekday of the given week" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "08:00:00", ends_at: "16:30:00")
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 3, starts_at: "09:15:00", ends_at: "12:00:00")

      expect(described_class.apply(template, monday + 2.days)).to be(true)

      shifts = Shift.where(employee: employee).includes(:calendar_event).sort_by { |shift| shift.calendar_event.starts_at }
      expect(shifts.size).to eq(2)

      tuesday_event, thursday_event = shifts.map(&:calendar_event)
      expect(tuesday_event.starts_at.to_date).to eq(Date.new(2030, 1, 8))
      expect(tuesday_event.starts_at.strftime("%H:%M")).to eq("08:00")
      expect(tuesday_event.ends_at.strftime("%H:%M")).to eq("16:30")
      expect(thursday_event.starts_at.to_date).to eq(Date.new(2030, 1, 10))
      expect(thursday_event.starts_at.strftime("%H:%M")).to eq("09:15")
      expect(tuesday_event.clients).to eq([client])
    end

    it "creates nothing when entries overlap on the same day" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1, starts_at: "08:00:00", ends_at: "12:00:00")
      create(:shift_template_entry, shift_template: template, employee: other_employee, day_of_week: 1, starts_at: "11:00:00", ends_at: "14:00:00")

      expect { expect(described_class.apply(template, monday)).to be(false) }.not_to change(Shift, :count)
    end

    it "rolls back every shift when one entry cannot be saved" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "08:00:00", ends_at: "10:00:00")
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "10:00:00", ends_at: "12:00:00")
      create(:shift, employee: employee, calendar_event: create(:calendar_event, starts_at: monday.in_time_zone.change(hour: 10, min: 30), ends_at: monday.in_time_zone.change(hour: 11, min: 30)))

      expect { expect(described_class.apply(template, monday)).to be(false) }.not_to change(Shift, :count)
      expect(Calendar::Event.where(starts_at: monday.in_time_zone.change(hour: 8))).to be_empty
    end

    it "returns false without a template or start date" do
      expect(described_class.apply(nil, monday)).to be(false)
      expect(described_class.apply(template, nil)).to be(false)
    end
  end

  describe ".apply_recurring" do
    it "applies the template every frequency step through the end date" do
      recurring = create(:shift_template, :recurring, client: client, frequency: :weekly, start_date: monday, end_date: monday + 14.days)
      create(:shift_template_entry, shift_template: recurring, employee: employee, day_of_week: 1)

      expect(described_class.apply_recurring(recurring)).to be(true)

      starts = Shift.where(employee: employee).includes(:calendar_event).map { |shift| shift.calendar_event.starts_at.to_date }.sort
      expect(starts).to eq([Date.new(2030, 1, 8), Date.new(2030, 1, 15), Date.new(2030, 1, 22)])
    end

    it "steps two weeks at a time for biweekly templates" do
      recurring = create(:shift_template, :recurring, client: client, frequency: :biweekly, start_date: monday, end_date: monday + 15.days)
      create(:shift_template_entry, shift_template: recurring, employee: employee, day_of_week: 1)

      described_class.apply_recurring(recurring)

      expect(Shift.where(employee: employee).count).to eq(2)
    end

    it "does nothing for inactive or non-recurring templates" do
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)

      expect(described_class.apply_recurring(template)).to be(false)
      expect(described_class.apply_recurring(create(:shift_template, :recurring, :inactive, client: client))).to be(false)
      expect(Shift.count).to eq(0)
    end
  end
end

require "rails_helper"

RSpec.describe OnCall::Schedule do
  let(:job_title) { create(:job_title) }

  describe "#enabled?" do
    it "is false when on-call is switched off" do
      enable_on_call!(job_title: job_title)
      Setting.on_call_enabled = false

      expect(described_class.new.enabled?).to be(false)
    end

    it "is false when the rotation start date is missing" do
      enable_on_call!(job_title: job_title)
      Setting.on_call_rotation_starts_on = nil

      expect(described_class.new.enabled?).to be(false)
    end
  end

  describe "#cycle_index_at" do
    before { enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7) }

    it "keeps the first cycle through the last moment before the first handoff" do
      expect(described_class.new.cycle_index_at(pacific_time(2026, 12, 6, 23, 59))).to eq(0)
    end

    it "advances exactly at local midnight on the handoff day" do
      expect(described_class.new.cycle_index_at(pacific_time(2026, 12, 7, 0, 0))).to eq(1)
    end

    it "returns negative indexes before the anchor" do
      expect(described_class.new.cycle_index_at(pacific_time(2026, 11, 29, 12, 0))).to eq(-1)
    end

    it "advances at the configured handoff clock, not midnight" do
      enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7, handoff_time: "17:00")

      expect(described_class.new.cycle_index_at(pacific_time(2026, 12, 7, 16, 59))).to eq(0)
      expect(described_class.new.cycle_index_at(pacific_time(2026, 12, 7, 17, 0))).to eq(1)
    end
  end

  describe "#cycle_bounds" do
    it "keeps handoffs at local midnight across a daylight saving change" do
      enable_on_call!(job_title: job_title, starts_on: "2026-03-01", duration: 7)

      bounds = described_class.new.cycle_bounds(1)

      expect(bounds.starts_at).to eq(pacific_time(2026, 3, 8, 0, 0))
      expect(bounds.ends_at).to eq(pacific_time(2026, 3, 15, 0, 0))
    end

    it "keeps the configured handoff clock across a daylight saving change" do
      enable_on_call!(job_title: job_title, starts_on: "2026-03-01", duration: 7, handoff_time: "17:00")

      bounds = described_class.new.cycle_bounds(1)

      expect(bounds.starts_at).to eq(pacific_time(2026, 3, 8, 17, 0))
      expect(bounds.ends_at).to eq(pacific_time(2026, 3, 15, 17, 0))
    end
  end

  describe "#holder_for" do
    before { enable_on_call!(job_title: job_title) }

    it "wraps around the ordered rotation" do
      first = create_on_call_employee(last_name: "Alpha", job_title: job_title)
      second = create_on_call_employee(last_name: "Bravo", job_title: job_title)
      third = create_on_call_employee(last_name: "Charlie", job_title: job_title)
      set_rotation_members!([first, second, third])

      schedule = described_class.new

      expect(schedule.holder_for(0)).to eq(first)
      expect(schedule.holder_for(2)).to eq(third)
      expect(schedule.holder_for(3)).to eq(first)
      expect(schedule.holder_for(-1)).to eq(third)
    end

    it "rotates through listed members only" do
      listed = create_on_call_employee(last_name: "Zulu", job_title: job_title)
      create_on_call_employee(last_name: "Alpha", job_title: job_title)
      set_rotation_members!([listed])

      expect(described_class.new.rotation_employees).to eq([listed])
    end

    it "drops members whose job title no longer matches" do
      other_title = create(:job_title)
      kept = create_on_call_employee(last_name: "Alpha", job_title: job_title)
      moved = create_on_call_employee(last_name: "Bravo", job_title: other_title)
      set_rotation_members!([moved, kept])

      expect(described_class.new.rotation_employees).to eq([kept])
    end
  end

  describe "#eligible_employees" do
    it "includes employees from every chosen job title" do
      director_title = create(:job_title)
      enable_on_call!(job_titles: [job_title, director_title])
      facilitator = create_on_call_employee(last_name: "Alpha", job_title: job_title)
      director = create_on_call_employee(last_name: "Bravo", job_title: director_title)

      expect(described_class.new.eligible_employees.to_a).to contain_exactly(facilitator, director)
    end
  end

  describe "#phone_for" do
    it "uses the resolved primary phone without persisting a new primary id" do
      enable_on_call!(job_title: job_title, phone_mode: "employee")
      employee = create_on_call_employee(last_name: "Alpha", job_title: job_title)
      contact = employee.person.contact
      contact.update!(primary_phone: nil)
      phone = create(:phone, contact: contact, number: "555-111-2222", extension: "9")

      expect {
        expect(described_class.new.phone_for(employee)).to eq("555-111-2222 x9")
      }.not_to(change { contact.reload.primary_phone_id })
      expect(phone.reload.contact_id).to eq(contact.id)
    end
  end
end

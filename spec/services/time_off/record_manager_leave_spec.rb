# frozen_string_literal: true

require "rails_helper"

RSpec.describe TimeOff::RecordManagerLeave do
  include_context "with leave service types"

  let(:employee) { create(:employee, :employed) }
  let(:manager_user) { create(:user) }
  let(:starts_at) { Time.zone.local(2026, 11, 20, 9, 0, 0) }

  def record(kind: "pto", hours: 8, start: starts_at)
    described_class.call(employee: employee, kind: kind, starts_at: start, ends_at: nil, hours: hours, user: manager_user)
  end

  it "records an already-approved request with a vacation shift for PTO" do
    request = record

    expect(request).to be_approved
    expect(request.review_note).to eq("Recorded by manager")
    expect(request.ends_at).to eq(starts_at + 8.hours)
    expect(request.shift.service_type.slug).to eq("vacation")
    expect(request.shift.employee_id).to eq(employee.id)
    expect(request.shift.calendar_event.starts_at).to eq(starts_at)
  end

  it "uses the sick service type for sick leave" do
    expect(record(kind: "sick", hours: 4).shift.service_type.slug).to eq("sick")
  end

  it "parses a string start time" do
    request = record(start: "2026-11-20 13:00")

    expect(request.starts_at).to eq(Time.zone.local(2026, 11, 20, 13, 0, 0))
  end

  it "rejects an unknown kind without creating anything" do
    expect { record(kind: "jury") }.to raise_error(described_class::Error, /invalid kind/)
    expect(TimeOff::Request.count).to eq(0)
  end

  it "rejects non-positive hours" do
    expect { record(hours: 0) }.to raise_error(described_class::Error, /hours must be positive/)
  end

  it "rejects an unparseable start time" do
    expect { record(start: "") }.to raise_error(described_class::Error, /invalid starts_at/)
  end

  it "creates neither request nor shift when the shift cannot be built" do
    ServiceType.where(slug: "vacation").delete_all

    expect { record }.to raise_error(ActiveRecord::RecordNotFound)
    expect(TimeOff::Request.count).to eq(0)
    expect(Shift.where(employee: employee).count).to eq(0)
  end
end

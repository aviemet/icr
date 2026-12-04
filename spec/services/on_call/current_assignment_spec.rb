require "rails_helper"

RSpec.describe OnCall::CurrentAssignment do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
  end

  it "returns nil when on-call is disabled" do
    Setting.on_call_enabled = false

    expect(described_class.call).to be_nil
  end

  it "returns the rotation holder with the shared phone" do
    assignment = described_class.call

    expect(assignment.employee).to eq(alpha)
    expect(assignment.phone).to eq("555-010-0199")
    expect(assignment.overridden).to be(false)
    expect(assignment.rotation_employee).to eq(alpha)
  end

  it "uses the holder's own phone in employee phone mode" do
    Setting.on_call_phone_mode = "employee"
    create(:phone, contact: alpha.person.contact, number: "555-010-2222", extension: "14")

    expect(described_class.call.phone).to eq("555-010-2222 x14")
  end

  it "reflects a holder's phone change without a rotation edit" do
    Setting.on_call_phone_mode = "employee"
    phone = create(:phone, contact: alpha.person.contact, number: "555-010-2222", extension: nil)

    phone.update!(number: "555-010-3333")

    expect(described_class.call.phone).to eq("555-010-3333")
  end

  describe "manual shifts" do
    before do
      OnCall::Periods::EnsureThrough.call(now: Time.current)
      OnCall::Shifts::Assign.call(
        employee_id: bravo.id,
        starts_at: pacific_time(2026, 12, 2, 12, 0),
        ends_at: pacific_time(2026, 12, 3, 12, 0),
        reason: "Covering a shift swap",
      )
    end

    it "replaces the rotation holder during the shift and reports who the rotation scheduled" do
      assignment = described_class.call(time: pacific_time(2026, 12, 2, 13, 0))

      expect(assignment.employee).to eq(bravo)
      expect(assignment.overridden).to be(true)
      expect(assignment.rotation_employee).to eq(alpha)
    end

    it "returns to the rotation holder once the shift ends" do
      assignment = described_class.call(time: pacific_time(2026, 12, 3, 13, 0))

      expect(assignment.employee).to eq(alpha)
      expect(assignment.overridden).to be(false)
    end

    it "returns nil inside a gap" do
      OnCall::Shifts::Update.call(
        period: OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30)),
        attributes: { ends_at: pacific_time(2026, 12, 2, 11, 0) },
      )

      expect(OnCall::Period.holder_at(pacific_time(2026, 12, 2, 11, 30))).to be_nil
    end
  end
end

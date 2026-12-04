require "rails_helper"

RSpec.describe OnCall::Periods::ApplyEdit do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
  end

  def holder_on(time)
    OnCall::Period.holder_at(time)&.employee
  end

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  describe ".call" do
    it "ends the in-progress holder at now and hands the rest of the cycle to the new order" do
      OnCall::Periods::EnsureThrough.call(now: Time.current)
      set_rotation_members!([bravo, alpha])

      described_class.call(effective_at: Time.current)

      previous_row = OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30))
      expect(previous_row.ends_at).to eq(Time.current)
      expect(previous_row.employee).to eq(alpha)
      expect(holder_on(pacific_time(2026, 12, 2, 10, 30))).to eq(bravo)
      expect(holder_on(pacific_time(2026, 12, 7, 1, 0))).to eq(alpha)
    end

    it "leaves every row that ended before now untouched" do
      travel_to(pacific_time(2026, 12, 9, 10, 0))
      OnCall::Periods::EnsureThrough.call(now: Time.current)
      before_rows = OnCall::Period.rotation_source.where(starts_at: ...pacific_time(2026, 12, 7))
        .pluck(:id, :employee_id, :ends_at)

      set_rotation_members!([bravo, alpha])
      described_class.call(effective_at: Time.current)

      after_rows = OnCall::Period.rotation_source.where(starts_at: ...pacific_time(2026, 12, 7))
        .pluck(:id, :employee_id, :ends_at)
      expect(after_rows).to match_array(before_rows)
    end

    it "regenerates future rotation shifts only into time no manual shift occupies" do
      OnCall::Periods::EnsureThrough.call(now: Time.current)
      OnCall::Shifts::Assign.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 8, 0, 0), ends_at: pacific_time(2026, 12, 10, 0, 0))

      described_class.call(effective_at: Time.current)

      expect(holder_on(pacific_time(2026, 12, 9, 0, 0))).to eq(bravo)
      expect(OnCall::Period.order(:starts_at).to_a.each_cons(2).any? { |earlier, later| earlier.ends_at > later.starts_at }).to be(false)
      expect(holder_on(pacific_time(2026, 12, 11, 0, 0))).to eq(bravo)
    end
  end
end

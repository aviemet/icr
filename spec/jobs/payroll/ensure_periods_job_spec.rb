# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::EnsurePeriodsJob do
  it "delegates to Payroll::EnsurePeriods" do
    allow(Payroll::EnsurePeriods).to receive(:call)

    described_class.perform_now

    expect(Payroll::EnsurePeriods).to have_received(:call)
  end
end

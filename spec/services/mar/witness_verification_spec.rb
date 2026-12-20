require "rails_helper"

RSpec.describe Mar::WitnessVerification do
  let(:actor) { mar_staff.last }
  let(:witness) { mar_staff(title: "Facilitator") }

  def verify(password:, witness_id: witness.last.id, actor_employee: actor)
    described_class.call(witness_id:, password:, actor: actor_employee, request: nil)
  end

  it "accepts the witness's own password" do
    expect(verify(password: MarSpecHelpers::MAR_PASSWORD).witness).to eq(witness.last)
  end

  it "rejects the actor as their own witness" do
    expect(verify(password: MarSpecHelpers::MAR_PASSWORD, actor_employee: witness.last).error_key).to eq(:witness_same_as_actor)
  end

  it "locks the witness out after repeated failures and logs each one" do
    described_class::MAX_FAILURES.times { verify(password: "wrong") }

    expect(AuthenticationEvent.where(user: witness.first, event: "witness_failure").count).to eq(described_class::MAX_FAILURES)
    expect(verify(password: MarSpecHelpers::MAR_PASSWORD).error_key).to eq(:witness_locked)
  end
end
